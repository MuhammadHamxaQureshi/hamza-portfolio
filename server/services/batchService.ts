import { db } from '../db';
import { BatchJob } from '../types';
import { embeddingService } from './embeddingService';
import { recommendationService } from './recommendationService';

export class BatchService {
  /**
   * Triggers a batch job and runs simulation with progress reporting
   */
  async runJob(
    organizationId: string,
    type: 'generate-item-embeddings' | 'generate-user-embeddings' | 'daily-recommendations' | 'popularity-update'
  ): Promise<BatchJob> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    
    // Count items or users
    const orgItems = Array.from(db.items.values()).filter(i => i.organizationId === organizationId);
    const orgUsers = Array.from(db.users.values()).filter(u => u.organizationId === organizationId);

    let total = orgItems.length;
    if (type === 'generate-user-embeddings' || type === 'daily-recommendations') {
      total = orgUsers.length;
    }

    const job: BatchJob = {
      id: jobId,
      type,
      organizationId,
      status: 'RUNNING',
      progress: 0,
      total,
      processed: 0,
      failedCount: 0,
      logs: [`[${new Date().toLocaleTimeString()}] Initialized job ${type} for tenant ${organizationId}`],
      startedAt: new Date().toISOString()
    };

    db.batchJobs.unshift(job);

    // Execute asynchronously
    this.executeJob(job, organizationId, type, orgItems, orgUsers);

    return job;
  }

  private async executeJob(
    job: BatchJob,
    orgId: string,
    type: string,
    items: any[],
    users: any[]
  ) {
    try {
      if (type === 'generate-item-embeddings') {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const embedding = await embeddingService.generateItemEmbedding(item);
          item.embedding = embedding;
          item.updatedAt = new Date().toISOString();
          db.items.set(item.id, item);

          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / items.length) * 100);
          job.logs.push(`[${new Date().toLocaleTimeString()}] Generated 1536-dim vector for item: ${item.title.substring(0, 30)}...`);
        }
      } else if (type === 'generate-user-embeddings') {
        for (let i = 0; i < users.length; i++) {
          const user = users[i];
          await embeddingService.updateUserEmbedding(user.id);
          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / users.length) * 100);
          job.logs.push(`[${new Date().toLocaleTimeString()}] Updated user preference centroid for: ${user.name}`);
        }
      } else if (type === 'daily-recommendations') {
        for (let i = 0; i < users.length; i++) {
          const user = users[i];
          await recommendationService.getPersonalized(orgId, user.id, 10);
          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / users.length) * 100);
          job.logs.push(`[${new Date().toLocaleTimeString()}] Pre-computed & cached top 10 recs for: ${user.name}`);
        }
      } else if (type === 'popularity-update') {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const newPop = Math.min(0.99, ((item.purchaseCount * 3) + (item.clickCount * 0.5) + (item.viewCount * 0.2)) / 500);
          item.popularityScore = Number(Math.max(0.2, newPop).toFixed(2));
          db.items.set(item.id, item);

          job.processed = i + 1;
          job.progress = Math.round(((i + 1) / items.length) * 100);
          job.logs.push(`[${new Date().toLocaleTimeString()}] Re-indexed popularity score to ${item.popularityScore} for: ${item.title.substring(0, 30)}...`);
        }
      }

      job.status = 'COMPLETED';
      job.progress = 100;
      job.completedAt = new Date().toISOString();
      job.logs.push(`[${new Date().toLocaleTimeString()}] Job completed successfully. ${job.processed} records processed.`);
    } catch (err: any) {
      job.status = 'FAILED';
      job.error = err.message || 'Unknown execution failure';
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

export const batchService = new BatchService();
