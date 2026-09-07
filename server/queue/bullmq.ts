import { Queue, Worker, Job } from 'bullmq';
import { db } from '../db';
import { openAIEmbeddingService } from '../services/openaiEmbeddingService';
import { computeUserVectorFromInteractions } from '../algorithms/contentBased';
import { redisCache } from '../cache/redis';
import { BatchJob } from '../types';

const QUEUE_NAME = 'veyrivo-recommendation-pipeline';

function getRedisConnection() {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return null;
  try {
    const url = new URL(redisUrl);
    return {
      host: url.hostname || 'localhost',
      port: parseInt(url.port || '6379', 10),
      maxRetriesPerRequest: null,
      connectTimeout: 2000,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    };
  } catch {
    return null;
  }
}

export class BackgroundQueueService {
  private queue: Queue | null = null;
  private worker: Worker | null = null;
  private isBullAvailable = false;

  constructor() {
    this.initQueue();
  }

  private initQueue() {
    const conn = getRedisConnection();
    if (!conn) {
      this.isBullAvailable = false;
      return;
    }

    try {
      this.queue = new Queue(QUEUE_NAME, {
        connection: conn,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      });

      this.queue.on('error', (err) => {
        this.isBullAvailable = false;
        if (!err.message?.includes('ECONNREFUSED')) {
          console.warn('[BullMQ Queue] Connection notification:', err.message);
        }
      });

      this.worker = new Worker(
        QUEUE_NAME,
        async (job: Job) => {
          await this.processJob(job.name, job.data);
        },
        { connection: conn }
      );

      this.worker.on('error', (err) => {
        this.isBullAvailable = false;
        if (!err.message?.includes('ECONNREFUSED')) {
          console.warn('[BullMQ Worker] Connection notification:', err.message);
        }
      });

      this.worker.on('completed', (job) => {
        console.log(`[BullMQ Worker] Job ${job.id} (${job.name}) completed.`);
      });

      this.worker.on('failed', (job, err) => {
        console.warn(`[BullMQ Worker] Job ${job?.id} failed:`, err.message);
      });

      this.isBullAvailable = true;
    } catch {
      this.isBullAvailable = false;
    }
  }

  /**
   * Dispatches a background job into BullMQ or fallback async worker without duplicate execution
   */
  async dispatchJob(
    organizationId: string,
    jobType: 'generate-item-embeddings' | 'generate-user-embeddings' | 'daily-recommendations' | 'popularity-update',
    payload: any = {}
  ): Promise<BatchJob> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const orgItems = Array.from(db.items.values()).filter(i => i.organizationId === organizationId);
    const orgUsers = Array.from(db.users.values()).filter(u => u.organizationId === organizationId);

    const total = (jobType === 'generate-user-embeddings' || jobType === 'daily-recommendations')
      ? orgUsers.length
      : orgItems.length;

    const jobRecord: BatchJob = {
      id: jobId,
      type: jobType,
      organizationId,
      status: 'RUNNING',
      progress: 0,
      total,
      processed: 0,
      failedCount: 0,
      logs: [`[${new Date().toLocaleTimeString()}] Queued background task ${jobType} for tenant ${organizationId}`],
      startedAt: new Date().toISOString(),
    };

    db.batchJobs.unshift(jobRecord);

    let enqueuedToBull = false;
    if (this.isBullAvailable && this.queue) {
      try {
        await this.queue.add(jobType, {
          jobId,
          organizationId,
          ...payload,
        });
        enqueuedToBull = true;
        jobRecord.logs.push(`[${new Date().toLocaleTimeString()}] Dispatched to BullMQ distributed queue.`);
      } catch (err: any) {
        enqueuedToBull = false;
        jobRecord.logs.push(`[${new Date().toLocaleTimeString()}] BullMQ dispatch skipped (${err?.message || 'Offline'}). Running via asynchronous background worker.`);
      }
    }

    // ONLY execute directly if not successfully dispatched to BullMQ worker to avoid double execution
    if (!enqueuedToBull) {
      setTimeout(() => {
        this.executeJobDirectly(jobRecord, organizationId, jobType, orgItems, orgUsers);
      }, 50);
    }

    return jobRecord;
  }

  private async processJob(type: string, data: any) {
    const { organizationId, jobId } = data;
    const orgItems = Array.from(db.items.values()).filter(i => i.organizationId === organizationId);
    const orgUsers = Array.from(db.users.values()).filter(u => u.organizationId === organizationId);

    let jobRecord = db.batchJobs.find(j => j.id === jobId);
    if (!jobRecord) {
      jobRecord = {
        id: jobId,
        type: type as any,
        organizationId,
        status: 'RUNNING',
        progress: 0,
        total: orgItems.length,
        processed: 0,
        failedCount: 0,
        logs: [],
        startedAt: new Date().toISOString(),
      };
      db.batchJobs.unshift(jobRecord);
    }

    await this.executeJobDirectly(jobRecord, organizationId, type, orgItems, orgUsers);
  }

  private async executeJobDirectly(
    job: BatchJob,
    orgId: string,
    type: string,
    items: any[],
    users: any[]
  ) {
    try {
      if (type === 'generate-item-embeddings') {
        job.logs.push(`[${new Date().toLocaleTimeString()}] Processing 1536-dim vector embeddings for ${items.length} items...`);
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const embeddingResult = await openAIEmbeddingService.generateItemEmbeddingWithProvider(item);
          item.embedding = embeddingResult.embedding;
          item.updatedAt = new Date().toISOString();
          db.items.set(item.id, item);

          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / Math.max(1, items.length)) * 100);
          if (i % 2 === 0 || i === items.length - 1) {
            job.logs.push(`[${new Date().toLocaleTimeString()}] Vectorized [${item.id}] "${item.title.substring(0, 24)}..." via ${embeddingResult.provider}`);
          }
        }
        await redisCache.invalidateOrganization(orgId);
      } else if (type === 'generate-user-embeddings') {
        job.logs.push(`[${new Date().toLocaleTimeString()}] Calculating user preference centroid embeddings for ${users.length} profiles...`);
        for (let i = 0; i < users.length; i++) {
          const user = users[i];
          const userInters = db.interactions.filter(inter => inter.userId === user.id);
          const centroid = computeUserVectorFromInteractions(userInters, db.items, 30);
          const profile = db.userProfiles.get(user.id);
          if (profile) {
            profile.embeddings = centroid;
            profile.updatedAt = new Date().toISOString();
            db.userProfiles.set(user.id, profile);
          }

          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / Math.max(1, users.length)) * 100);
          job.logs.push(`[${new Date().toLocaleTimeString()}] Updated centroid for: ${user.name} (${userInters.length} interactions)`);
        }
      } else if (type === 'daily-recommendations') {
        job.logs.push(`[${new Date().toLocaleTimeString()}] Pre-computing and warming daily recommendations for ${users.length} users...`);
        // Import dynamically to prevent circular dependencies
        const { recommendationService } = await import('../services/recommendationService');
        for (let i = 0; i < users.length; i++) {
          const user = users[i];
          const recs = await recommendationService.getPersonalized(orgId, user.id, 10);
          // Store warmed recommendations in cache
          const cacheKey = redisCache.buildKey(orgId, 'PERSONALIZED', user.id, '10');
          await redisCache.set(cacheKey, recs, 86400);

          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / Math.max(1, users.length)) * 100);
          job.logs.push(`[${new Date().toLocaleTimeString()}] Pre-computed & warmed cache with ${recs.recommendations.length} items for ${user.name}`);
        }
      } else if (type === 'popularity-update') {
        job.logs.push(`[${new Date().toLocaleTimeString()}] Computing 24h interaction velocity and popularity scores...`);
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const rawScore = (item.purchaseCount * 3.5) + (item.clickCount * 0.7) + (item.viewCount * 0.15);
          item.popularityScore = Number(Math.min(0.99, Math.max(0.1, rawScore / 350)).toFixed(2));
          item.updatedAt = new Date().toISOString();
          db.items.set(item.id, item);

          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / Math.max(1, items.length)) * 100);
        }
        job.logs.push(`[${new Date().toLocaleTimeString()}] Updated popularity scores for all items in tenant ${orgId}.`);
      }

      job.status = 'COMPLETED';
      job.progress = 100;
      job.completedAt = new Date().toISOString();
      job.logs.push(`[${new Date().toLocaleTimeString()}] Batch job completed successfully.`);
    } catch (err: any) {
      job.status = 'FAILED';
      job.error = err.message || 'Execution error';
      job.logs.push(`[${new Date().toLocaleTimeString()}] ERROR: ${job.error}`);
    }
  }

  getJobs(organizationId?: string): BatchJob[] {
    if (organizationId) {
      return db.batchJobs.filter(j => j.organizationId === organizationId);
    }
    return db.batchJobs;
  }
}

export const backgroundQueueService = new BackgroundQueueService();
