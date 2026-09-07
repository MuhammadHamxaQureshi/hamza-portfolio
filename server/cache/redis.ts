import Redis from 'ioredis';

export interface CacheStats {
  hits: number;
  misses: number;
  hitRatio: number;
  totalKeys: number;
  isRedisConnected: boolean;
}

class RedisCacheService {
  private redis: Redis | null = null;
  private isConnected = false;
  private memoryCache: Map<string, { data: any; expiresAt: number }> = new Map();
  private stats = {
    hits: 0,
    misses: 0,
  };

  constructor() {
    this.init();
  }

  private init() {
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
      // In standalone/local mode without an external Redis instance, use high-speed in-memory cache directly
      this.isConnected = false;
      this.redis = null;
      return;
    }

    try {
      this.redis = new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        connectTimeout: 2000,
        enableOfflineQueue: false,
        retryStrategy: () => null, // Don't spam retries if Redis is offline
      });

      this.redis.on('connect', () => {
        this.isConnected = true;
        console.log('[Redis] Connected to Redis cache at', redisUrl);
      });

      this.redis.on('error', (err) => {
        this.isConnected = false;
        // Suppress noisy ECONNREFUSED
        if (!err.message?.includes('ECONNREFUSED')) {
          console.warn('[Redis] Cache notification:', err.message);
        }
      });

      // Attempt non-blocking connection
      this.redis.connect().catch(() => {
        this.isConnected = false;
      });
    } catch {
      this.isConnected = false;
      this.redis = null;
    }
  }

  /**
   * Builds namespaced key for recommendation caching
   */
  buildKey(organizationId: string, strategy: string, identifier: string, extra = ''): string {
    return `veyrivo:rec:${organizationId}:${strategy}:${identifier}${extra ? `:${extra}` : ''}`;
  }

  /**
   * Retrieves item from Redis or memory fallback
   */
  async get<T>(key: string): Promise<T | null> {
    // 1. Try Redis if connected
    if (this.isConnected && this.redis) {
      try {
        const raw = await this.redis.get(key);
        if (raw) {
          this.stats.hits++;
          return JSON.parse(raw) as T;
        }
      } catch {
        // Fall back to memory
      }
    }

    // 2. Memory cache check
    const mem = this.memoryCache.get(key);
    if (mem) {
      if (Date.now() < mem.expiresAt) {
        this.stats.hits++;
        return mem.data as T;
      }
      this.memoryCache.delete(key);
    }

    this.stats.misses++;
    return null;
  }

  /**
   * Sets cached value with TTL in seconds
   */
  async set<T>(key: string, data: T, ttlSeconds = 300): Promise<void> {
    const serialized = JSON.stringify(data);

    // Set in Redis if connected
    if (this.isConnected && this.redis) {
      try {
        await this.redis.set(key, serialized, 'EX', ttlSeconds);
      } catch {
        // Ignore redis write error
      }
    }

    // Always keep memory fallback
    this.memoryCache.set(key, {
      data,
      expiresAt: Date.now() + (ttlSeconds * 1000)
    });
  }

  /**
   * Invalidate specific key
   */
  async delete(key: string): Promise<void> {
    if (this.isConnected && this.redis) {
      try {
        await this.redis.del(key);
      } catch {
        // ignore
      }
    }
    this.memoryCache.delete(key);
  }

  /**
   * Invalidate all recommendation cache for an organization
   */
  async invalidateOrganization(organizationId: string): Promise<void> {
    const prefix = `veyrivo:rec:${organizationId}:`;

    // Memory cache purge
    for (const key of this.memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryCache.delete(key);
      }
    }

    // Redis prefix scan and delete
    if (this.isConnected && this.redis) {
      try {
        const keys = await this.redis.keys(`${prefix}*`);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } catch {
        // ignore
      }
    }
  }

  /**
   * Invalidate recommendations for a specific user
   */
  async invalidateUser(organizationId: string, userId: string): Promise<void> {
    const pattern = `veyrivo:rec:${organizationId}:PERSONALIZED:${userId}`;
    for (const key of this.memoryCache.keys()) {
      if (key.includes(userId)) {
        this.memoryCache.delete(key);
      }
    }

    if (this.isConnected && this.redis) {
      try {
        const keys = await this.redis.keys(`*${userId}*`);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } catch {
        // ignore
      }
    }
  }

  /**
   * Invalidate by wildcard pattern
   */
  async invalidateByPattern(pattern: string): Promise<void> {
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    for (const key of this.memoryCache.keys()) {
      if (regex.test(key) || key.includes(pattern.replace(/\*/g, ''))) {
        this.memoryCache.delete(key);
      }
    }

    if (this.isConnected && this.redis) {
      try {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } catch {
        // ignore
      }
    }
  }

  /**
   * Flushes entire cache
   */
  async flush(): Promise<void> {
    this.memoryCache.clear();
    if (this.isConnected && this.redis) {
      try {
        await this.redis.flushdb();
      } catch {
        // ignore
      }
    }
  }

  /**
   * Returns cache hit/miss analytics
   */
  getStats(): CacheStats {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRatio = totalRequests > 0 ? Number((this.stats.hits / totalRequests).toFixed(4)) : 0;
    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRatio,
      totalKeys: this.memoryCache.size,
      isRedisConnected: this.isConnected
    };
  }
}

export const redisCache = new RedisCacheService();
