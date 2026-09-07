import { InteractionType, User, UserProfile, Item, UserItemInteraction } from '../types';
import { cosineSimilarity } from './vector';

/**
 * Standard interaction weights defined in specification:
 * purchase=1.0, rating=0.8, add_to_cart=0.6, view=0.3, click=0.2
 */
export const INTERACTION_WEIGHTS: Record<InteractionType, number> = {
  [InteractionType.PURCHASE]: 1.0,
  [InteractionType.RATING]: 0.8,
  [InteractionType.ADD_TO_CART]: 0.6,
  [InteractionType.WISHLIST]: 0.5,
  [InteractionType.BOOKMARK]: 0.4,
  [InteractionType.SHARE]: 0.5,
  [InteractionType.VIEW]: 0.3,
  [InteractionType.CLICK]: 0.2,
  [InteractionType.SEARCH]: 0.1
};

/**
 * Calculates exponential time decay factor
 * Half-life default is ~7 days (1 week) for user-user CF
 */
export function calculateTimeDecay(
  timestamp: string | Date,
  halfLifeDays: number = 7,
  referenceDate: Date = new Date()
): number {
  const itemDate = new Date(timestamp);
  const diffTime = Math.max(0, referenceDate.getTime() - itemDate.getTime());
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return Math.pow(0.5, diffDays / halfLifeDays);
}

export interface CFScoredItem {
  itemId: string;
  cfScore: number;
  contributingUsers: number;
  topContributingUserIds: string[];
}

/**
 * User-Based Collaborative Filtering
 * 1. Find top-K (e.g. 50) nearest neighbor users via cosine similarity on user embeddings/interaction profiles.
 * 2. Aggregate items those users interacted with, weighted by (userSimilarity * interactionWeight * timeDecay).
 */
export function calculateUserCollaborativeFiltering(
  targetUserId: string,
  targetProfile: UserProfile | undefined,
  allProfiles: UserProfile[],
  allInteractions: UserItemInteraction[],
  alreadyInteractedItemIds: Set<string>,
  halfLifeDays: number = 7,
  topKNeighbors: number = 50
): Map<string, { score: number; contributingUsers: number; topContributingUserIds: string[] }> {
  const result = new Map<string, { score: number; contributingUsers: number; topContributingUserIds: string[] }>();
  if (!targetProfile || !targetProfile.embeddings) return result;

  // Step 1: Calculate similarity with all other users
  const neighborSimilarities: { userId: string; similarity: number }[] = [];

  for (const profile of allProfiles) {
    if (profile.userId === targetUserId || !profile.embeddings) continue;
    
    const sim = cosineSimilarity(targetProfile.embeddings, profile.embeddings);
    if (sim > 0.05) {
      neighborSimilarities.push({ userId: profile.userId, similarity: sim });
    }
  }

  // Sort neighbors by highest similarity and take top-K
  neighborSimilarities.sort((a, b) => b.similarity - a.similarity);
  const selectedNeighbors = neighborSimilarities.slice(0, topKNeighbors);
  const neighborSimMap = new Map(selectedNeighbors.map(n => [n.userId, n.similarity]));

  if (selectedNeighbors.length === 0) return result;

  // Step 2: Aggregate neighbor item interactions
  const itemScores = new Map<string, { totalWeight: number; users: Set<string> }>();

  for (const interaction of allInteractions) {
    const sim = neighborSimMap.get(interaction.userId);
    if (sim === undefined) continue;

    // Ignore items target user already bought/interacted strongly with
    if (alreadyInteractedItemIds.has(interaction.itemId)) continue;

    const baseWeight = INTERACTION_WEIGHTS[interaction.interactionType] || 0.2;
    const timeDecay = calculateTimeDecay(interaction.createdAt, halfLifeDays);
    const scoreDelta = sim * baseWeight * timeDecay * (interaction.value || 1);

    const existing = itemScores.get(interaction.itemId) || { totalWeight: 0, users: new Set<string>() };
    existing.totalWeight += scoreDelta;
    existing.users.add(interaction.userId);
    itemScores.set(interaction.itemId, existing);
  }

  // Normalize scores to [0, 1] range
  let maxWeight = 0;
  for (const [, data] of itemScores) {
    if (data.totalWeight > maxWeight) maxWeight = data.totalWeight;
  }

  for (const [itemId, data] of itemScores) {
    const normalizedScore = maxWeight > 0 ? data.totalWeight / maxWeight : 0;
    result.set(itemId, {
      score: normalizedScore,
      contributingUsers: data.users.size,
      topContributingUserIds: Array.from(data.users).slice(0, 5)
    });
  }

  return result;
}

/**
 * Item-Item Collaborative Filtering (Co-occurrence Matrix)
 * When users who liked Item A also liked Item B.
 */
export function calculateItemCollaborativeFiltering(
  targetItemId: string,
  allInteractions: UserItemInteraction[],
  limit: number = 10
): { itemId: string; score: number }[] {
  // Find all users who interacted with targetItemId
  const targetUsers = new Set<string>();
  for (const inter of allInteractions) {
    if (inter.itemId === targetItemId) {
      targetUsers.add(inter.userId);
    }
  }

  if (targetUsers.size === 0) return [];

  // Count co-interactions with other items
  const coCounts = new Map<string, { weightedSum: number; userCount: number }>();

  for (const inter of allInteractions) {
    if (inter.itemId === targetItemId) continue;
    if (targetUsers.has(inter.userId)) {
      const weight = INTERACTION_WEIGHTS[inter.interactionType] || 0.2;
      const cur = coCounts.get(inter.itemId) || { weightedSum: 0, userCount: 0 };
      cur.weightedSum += weight;
      cur.userCount += 1;
      coCounts.set(inter.itemId, cur);
    }
  }

  const results: { itemId: string; score: number }[] = [];
  for (const [itemId, data] of coCounts) {
    // Jaccard-like co-occurrence normalized score
    const score = Math.min(1.0, data.weightedSum / targetUsers.size);
    results.push({ itemId, score });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
