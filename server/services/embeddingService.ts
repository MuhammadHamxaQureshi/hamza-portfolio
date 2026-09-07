import { GoogleGenAI } from '@google/genai';
import { generateDeterministicEmbedding, VECTOR_DIMENSION, vectorNorm } from '../algorithms/vector';
import { db } from '../db';
import { Item, UserProfile } from '../types';

let genAI: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    try {
      genAI = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch {
      // Graceful fallback if client initialization fails
      genAI = null;
    }
  }
  return genAI;
}

export class EmbeddingService {
  /**
   * Generates a 1536-dim embedding vector for an item
   * Concatenates title, description, category, tags, attributes
   */
  async generateItemEmbedding(item: Item): Promise<number[]> {
    const textToEmbed = [
      item.title,
      item.description,
      item.category,
      item.subcategory || '',
      ...(item.tags || []),
      Object.entries(item.attributes || {}).map(([k, v]) => `${k}: ${v}`).join(', ')
    ].join(' ').trim();

    const ai = getGenAI();
    if (ai) {
      try {
        // Use modern Gemini embedding model
        const response: any = await ai.models.embedContent({
          model: 'gemini-embedding-2-preview',
          contents: textToEmbed,
        });

        const values = response?.embedding?.values || response?.embeddings?.[0]?.values;
        if (values && values.length > 0) {
          // Scale / map to 1536-dim vector space
          const padded: number[] = new Array(VECTOR_DIMENSION).fill(0);
          for (let i = 0; i < VECTOR_DIMENSION; i++) {
            padded[i] = values[i % values.length] || 0;
          }
          const norm = vectorNorm(padded);
          return padded.map(v => (norm > 0 ? v / norm : v));
        }
      } catch {
        // Quiet fallback to deterministic semantic vector generator
      }
    }

    // High performance semantic vector synthesis (1536-dim)
    return generateDeterministicEmbedding(textToEmbed, item.tags || []);
  }

  /**
   * Generates or updates user profile embedding based on their interaction history
   */
  async updateUserEmbedding(userId: string): Promise<number[]> {
    const userInters = db.interactions.filter(i => i.userId === userId);
    const profile = db.userProfiles.get(userId);

    // Filter to last 20 interactions within 30-day window
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 86400000);
    const recent = userInters
      .filter(i => new Date(i.createdAt).getTime() >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20);

    const vectorList: { vector: number[]; weight: number; daysAgo: number }[] = [];

    for (const inter of recent) {
      const item = db.items.get(inter.itemId);
      if (item && item.embedding) {
        const daysAgo = Math.max(0, (now - new Date(inter.createdAt).getTime()) / 86400000);
        let baseWeight = 0.3;
        if (inter.interactionType === 'purchase') baseWeight = 1.0;
        else if (inter.interactionType === 'rating') baseWeight = 0.8;
        else if (inter.interactionType === 'add_to_cart') baseWeight = 0.6;
        else if (inter.interactionType === 'click') baseWeight = 0.2;

        vectorList.push({
          vector: item.embedding,
          weight: baseWeight * (inter.value || 1),
          daysAgo
        });
      }
    }

    // Centroid calculation with 30-day half life
    const centroid: number[] = new Array(VECTOR_DIMENSION).fill(0);
    let totalWeight = 0;

    for (const vItem of vectorList) {
      const decay = Math.pow(0.5, vItem.daysAgo / 30);
      const effWeight = vItem.weight * decay;
      for (let i = 0; i < VECTOR_DIMENSION; i++) {
        centroid[i] += (vItem.vector[i] || 0) * effWeight;
      }
      totalWeight += effWeight;
    }

    if (totalWeight > 0) {
      for (let i = 0; i < VECTOR_DIMENSION; i++) {
        centroid[i] /= totalWeight;
      }
    }

    const norm = vectorNorm(centroid);
    if (norm > 0) {
      for (let i = 0; i < VECTOR_DIMENSION; i++) {
        centroid[i] /= norm;
      }
    }

    if (profile) {
      profile.embeddings = centroid;
      profile.updatedAt = new Date().toISOString();
      db.userProfiles.set(userId, profile);
    }

    return centroid;
  }
}

export const embeddingService = new EmbeddingService();
