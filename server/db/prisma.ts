// Safe Prisma client loader with fallback for environments without generated client
let PrismaClientClass: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const prismaPkg = require('@prisma/client');
  PrismaClientClass = prismaPkg.PrismaClient;
} catch (e) {
  // Prisma client not yet generated
}

import { db } from '../db';
import { cosineSimilarity } from '../algorithms/vector';
import { Item, User, UserProfile, UserItemInteraction, Event } from '../types';

let prismaInstance: any = null;

export function getPrismaClient(): any {
  if (!prismaInstance && process.env.DATABASE_URL && PrismaClientClass) {
    try {
      prismaInstance = new PrismaClientClass({
        log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
      });
      // Test connectivity in background
      prismaInstance.$connect().catch((err: any) => {
        console.warn('[Prisma] Database connection notification:', err.message);
      });
    } catch (e) {
      console.warn('[Prisma] Failed to initialize PrismaClient:', e);
      prismaInstance = null;
    }
  }
  return prismaInstance;
}

/**
 * Persistence Bridge that supports both PostgreSQL (Prisma + pgvector) and local memory storage
 */
export class DatabaseRepository {
  /**
   * Vector Nearest Neighbor Query using pgvector cosine distance `<=>`
   */
  async searchSimilarItemVectors(
    organizationId: string,
    queryVector: number[],
    limit: number = 10,
    itemTypeId?: string
  ): Promise<{ itemId: string; similarity: number }[]> {
    const prisma = getPrismaClient();

    if (prisma) {
      try {
        const vectorStr = `[${queryVector.join(',')}]`;
        // Execute pgvector cosine similarity search
        const rawResults: any = await prisma.$queryRawUnsafe(`
          SELECT 
            i.id as "itemId",
            1 - (ie.vector <=> '${vectorStr}'::vector) as similarity
          FROM items i
          JOIN item_embeddings ie ON i.id = ie."itemId"
          WHERE i."organizationId" = $1
            AND i."deletedAt" IS NULL
            ${itemTypeId ? `AND i."itemTypeId" = $2` : ''}
          ORDER BY ie.vector <=> '${vectorStr}'::vector ASC
          LIMIT $3
        `, organizationId, ...(itemTypeId ? [itemTypeId, limit] : [limit]));

        if (rawResults && rawResults.length > 0) {
          return rawResults.map((r: any) => ({
            itemId: r.itemId,
            similarity: Number(r.similarity) || 0,
          }));
        }
      } catch (err: any) {
        // Fall back to memory vector search
      }
    }

    // High performance in-memory cosine vector ranking
    const orgItems = Array.from(db.items.values()).filter(i => {
      if (i.organizationId !== organizationId || (i as any).deletedAt) return false;
      if (itemTypeId && i.itemTypeId !== itemTypeId) return false;
      return !!i.embedding;
    });

    const scored = orgItems.map(item => ({
      itemId: item.id,
      similarity: cosineSimilarity(queryVector, item.embedding || []),
    }));

    scored.sort((a, b) => b.similarity - a.similarity);
    return scored.slice(0, limit);
  }

  /**
   * Synchronize Item creation / update into PostgreSQL
   */
  async saveItem(item: Item): Promise<void> {
    db.items.set(item.id, item);
    const prisma = getPrismaClient();
    if (prisma) {
      try {
        await prisma.item.upsert({
          where: { id: item.id },
          update: {
            title: item.title,
            description: item.description,
            category: item.category,
            subcategory: item.subcategory,
            tags: item.tags,
            price: item.price,
            currency: item.currency,
            imageUrl: item.imageUrl,
            attributes: item.attributes || {},
            popularityScore: item.popularityScore,
            viewCount: item.viewCount,
            clickCount: item.clickCount,
            purchaseCount: item.purchaseCount,
            ratingCount: item.ratingCount,
            averageRating: item.averageRating,
            updatedAt: new Date(item.updatedAt || Date.now())
          },
          create: {
            id: item.id,
            organizationId: item.organizationId,
            itemTypeId: item.itemTypeId || 'type_product',
            title: item.title,
            description: item.description || '',
            category: item.category || 'General',
            subcategory: item.subcategory,
            tags: item.tags || [],
            price: item.price || 0,
            currency: item.currency || 'USD',
            imageUrl: item.imageUrl,
            attributes: item.attributes || {},
            popularityScore: item.popularityScore || 10,
            viewCount: item.viewCount || 1,
            clickCount: item.clickCount || 0,
            purchaseCount: item.purchaseCount || 0,
            ratingCount: item.ratingCount || 1,
            averageRating: item.averageRating || 5.0,
            status: (item as any).status || 'ACTIVE',
            createdAt: new Date(item.createdAt || Date.now()),
            updatedAt: new Date(item.updatedAt || Date.now())
          }
        });

        if (item.embedding && Array.isArray(item.embedding) && item.embedding.length > 0) {
          await prisma.itemEmbedding.upsert({
            where: { itemId: item.id },
            update: {
              vector: item.embedding,
              dimensions: item.embedding.length,
              updatedAt: new Date()
            },
            create: {
              id: `emb_${item.id}`,
              itemId: item.id,
              dimensions: item.embedding.length,
              vector: item.embedding,
              model: 'text-embedding-3-small',
              createdAt: new Date(),
              updatedAt: new Date()
            }
          });
        }
      } catch (err: any) {
        // quiet fallback
      }
    }
  }

  /**
   * Soft/Hard delete an Item
   */
  async deleteItem(id: string): Promise<void> {
    db.items.delete(id);
    const prisma = getPrismaClient();
    if (prisma) {
      try {
        await prisma.item.delete({
          where: { id }
        });
      } catch {
        // fallback
      }
    }
  }

  /**
   * Save User & UserProfile to PostgreSQL
   */
  async saveUser(user: User, profile?: UserProfile): Promise<void> {
    db.users.set(user.id, user);
    if (profile) {
      db.userProfiles.set(user.id, profile);
    }
    const prisma = getPrismaClient();
    if (prisma) {
      try {
        await prisma.user.upsert({
          where: { id: user.id },
          update: {
            name: user.name,
            email: user.email,
            passwordHash: (user as any).passwordHash,
            role: user.attributes?.role || 'Customer',
            avatarUrl: user.avatarUrl,
            attributes: user.attributes || {},
            updatedAt: new Date()
          },
          create: {
            id: user.id,
            organizationId: user.organizationId,
            externalId: user.externalId,
            name: user.name,
            email: user.email,
            passwordHash: (user as any).passwordHash,
            role: user.attributes?.role || 'Customer',
            avatarUrl: user.avatarUrl,
            attributes: user.attributes || {},
            createdAt: new Date(user.createdAt || Date.now()),
            updatedAt: new Date()
          }
        });

        if (profile) {
          await prisma.userProfile.upsert({
            where: { userId: user.id },
            update: {
              preferences: profile.preferences || {},
              affinities: profile.affinities || {},
              interactionCount: profile.interactionCount || 0,
              lastInteractionAt: profile.lastInteractionAt ? new Date(profile.lastInteractionAt) : new Date(),
              updatedAt: new Date()
            },
            create: {
              id: profile.id || `prof_${user.id}`,
              userId: user.id,
              organizationId: user.organizationId,
              preferences: profile.preferences || {},
              affinities: profile.affinities || {},
              interactionCount: profile.interactionCount || 0,
              lastInteractionAt: profile.lastInteractionAt ? new Date(profile.lastInteractionAt) : new Date(),
              createdAt: new Date(),
              updatedAt: new Date()
            }
          });
        }
      } catch {
        // fallback
      }
    }
  }

  /**
   * Record User Interaction in PostgreSQL & memory
   */
  async recordInteraction(interaction: UserItemInteraction): Promise<void> {
    db.interactions.push(interaction);
    const prisma = getPrismaClient();
    if (prisma) {
      try {
        await prisma.userItemInteraction.create({
          data: {
            id: interaction.id,
            organizationId: interaction.organizationId,
            userId: interaction.userId,
            itemId: interaction.itemId,
            interactionType: interaction.interactionType,
            value: interaction.value || 1.0,
            weight: (interaction as any).weight || 1.0,
            sessionId: (interaction as any).sessionId,
            metadata: (interaction as any).metadata || {},
            createdAt: new Date(interaction.createdAt || Date.now())
          }
        });
      } catch {
        // fallback
      }
    }
  }

  /**
   * Record Event in PostgreSQL & memory
   */
  async recordEvent(event: Event): Promise<void> {
    db.events.push(event);
    const prisma = getPrismaClient();
    if (prisma) {
      try {
        await prisma.event.create({
          data: {
            id: event.id,
            organizationId: event.organizationId,
            userId: event.userId,
            itemId: event.itemId,
            eventType: event.eventType,
            sessionId: event.sessionId,
            metadata: event.metadata || {},
            createdAt: new Date(event.timestamp || Date.now())
          }
        });
      } catch {
        // fallback
      }
    }
  }

  /**
   * Persists an audit log entry
   */
  async logAudit(
    organizationId: string,
    action: string,
    entityType: string,
    entityId?: string,
    userId?: string,
    metadata?: any
  ): Promise<void> {
    const prisma = getPrismaClient();
    const logId = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;

    if (prisma) {
      try {
        await prisma.auditLog.create({
          data: {
            id: logId,
            organizationId,
            action,
            entityType,
            entityId,
            userId,
            metadata: metadata || {},
          },
        });
      } catch {
        // quiet fallback
      }
    }
  }
}

export const dbRepository = new DatabaseRepository();

