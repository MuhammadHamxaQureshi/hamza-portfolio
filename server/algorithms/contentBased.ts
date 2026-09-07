import { Item, UserProfile, UserItemInteraction, InteractionType } from '../types';
import { cosineSimilarity, computeWeightedVectorCentroid } from './vector';
import { INTERACTION_WEIGHTS, calculateTimeDecay } from './collaborative';

/**
 * Calculates Content-Based item score against user's semantic interaction profile
 */
export function calculateContentBasedScore(
  userEmbedding: number[] | undefined,
  userProfile: UserProfile | undefined,
  candidateItem: Item
): number {
  if (!candidateItem.embedding) return 0;

  // 1. Vector Cosine Similarity
  let vectorSim = 0;
  if (userEmbedding && userEmbedding.length > 0) {
    vectorSim = cosineSimilarity(userEmbedding, candidateItem.embedding);
  }

  // 2. Category Affinity Match
  let categoryAffinity = 0;
  if (userProfile?.affinities && candidateItem.category) {
    categoryAffinity = userProfile.affinities[candidateItem.category] || 0;
  }

  // 3. User explicit preference match (tags & favorite categories)
  let prefMatch = 0;
  if (userProfile?.preferences) {
    if (userProfile.preferences.favoriteCategories?.includes(candidateItem.category)) {
      prefMatch += 0.4;
    }
    if (candidateItem.tags && userProfile.preferences.preferredTags) {
      const matchCount = candidateItem.tags.filter(t => 
        userProfile.preferences.preferredTags.includes(t)
      ).length;
      if (matchCount > 0) {
        prefMatch += Math.min(0.4, matchCount * 0.15);
      }
    }
    // Check disliked categories
    if (userProfile.preferences.dislikedCategories?.includes(candidateItem.category)) {
      prefMatch -= 0.6;
    }
  }

  // Weighted combination for content-based score (0.0 to 1.0)
  const combined = (vectorSim * 0.6) + (categoryAffinity * 0.25) + (Math.max(0, prefMatch) * 0.15);
  return Math.max(0, Math.min(1, combined));
}

/**
 * Computes User Vector Embedding from their last 20 interactions with 30-day time decay
 */
export function computeUserVectorFromInteractions(
  userInteractions: UserItemInteraction[],
  itemMap: Map<string, Item>,
  halfLifeDays: number = 30,
  maxInteractions: number = 20
): number[] {
  // Take most recent interactions
  const recent = [...userInteractions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, maxInteractions);

  const vectorItems: { vector: number[]; weight: number; daysAgo: number }[] = [];
  const now = new Date();

  for (const inter of recent) {
    const item = itemMap.get(inter.itemId);
    if (item && item.embedding) {
      const baseWeight = INTERACTION_WEIGHTS[inter.interactionType] || 0.3;
      const daysAgo = Math.max(0, (now.getTime() - new Date(inter.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      vectorItems.push({
        vector: item.embedding,
        weight: baseWeight * (inter.value || 1),
        daysAgo
      });
    }
  }

  return computeWeightedVectorCentroid(vectorItems, halfLifeDays);
}

/**
 * Finds similar items for a given item using vector similarity and attribute overlap
 */
export function findSimilarItems(
  targetItem: Item,
  candidateItems: Item[],
  limit: number = 10
): { item: Item; score: number; reasons: string[] }[] {
  if (!targetItem.embedding) return [];

  const results: { item: Item; score: number; reasons: string[] }[] = [];

  for (const candidate of candidateItems) {
    if (candidate.id === targetItem.id || candidate.deletedAt) continue;
    if (candidate.itemTypeId !== targetItem.itemTypeId) continue;

    const reasons: string[] = [];
    let score = 0;

    // Vector similarity (weight: 0.65)
    if (candidate.embedding) {
      const vecSim = cosineSimilarity(targetItem.embedding, candidate.embedding);
      score += vecSim * 0.65;
      if (vecSim > 0.7) reasons.push('Semantic vector match');
    }

    // Category match (weight: 0.2)
    if (candidate.category === targetItem.category) {
      score += 0.2;
      reasons.push(`Same category: ${candidate.category}`);
    }

    // Tag overlap (weight: 0.15)
    if (targetItem.tags && candidate.tags) {
      const sharedTags = candidate.tags.filter(t => targetItem.tags.includes(t));
      if (sharedTags.length > 0) {
        const jaccard = sharedTags.length / Math.max(1, new Set([...targetItem.tags, ...candidate.tags]).size);
        score += jaccard * 0.15;
        reasons.push(`Shared tags: ${sharedTags.slice(0, 3).join(', ')}`);
      }
    }

    results.push({ item: candidate, score, reasons });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
