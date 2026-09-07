import { cosineSimilarity } from './vector';
import { Item } from '../types';

/**
 * Precision at Rank K: proportion of recommended items in top K that are relevant
 */
export function calculatePrecisionAtK(recommendedItemIds: string[], relevantItemIds: Set<string>, k: number = 10): number {
  if (k <= 0 || !recommendedItemIds || recommendedItemIds.length === 0 || !relevantItemIds || relevantItemIds.size === 0) return 0;
  const topK = recommendedItemIds.slice(0, k);
  const relevantCount = topK.filter(id => relevantItemIds.has(id)).length;
  return Number((relevantCount / topK.length).toFixed(4));
}

/**
 * Recall at Rank K: proportion of relevant items that are captured in top K
 */
export function calculateRecallAtK(recommendedItemIds: string[], relevantItemIds: Set<string>, k: number = 10): number {
  if (k <= 0 || !recommendedItemIds || !relevantItemIds || relevantItemIds.size === 0) return 0;
  const topK = recommendedItemIds.slice(0, k);
  const relevantCount = topK.filter(id => relevantItemIds.has(id)).length;
  return Number((relevantCount / relevantItemIds.size).toFixed(4));
}

/**
 * Average Precision (AP) for a single user recommendation list
 */
export function calculateAveragePrecision(recommendedItemIds: string[], relevantItemIds: Set<string>, k: number = 10): number {
  if (!recommendedItemIds || recommendedItemIds.length === 0 || !relevantItemIds || relevantItemIds.size === 0) return 0;
  const topK = recommendedItemIds.slice(0, k);
  let hits = 0;
  let sumPrecision = 0;

  for (let i = 0; i < topK.length; i++) {
    if (relevantItemIds.has(topK[i])) {
      hits++;
      sumPrecision += hits / (i + 1);
    }
  }

  const denominator = Math.min(relevantItemIds.size, k);
  return denominator > 0 ? Number((sumPrecision / denominator).toFixed(4)) : 0;
}

/**
 * Mean Average Precision (MAP) across multiple evaluation users or single user
 */
export function calculateMAP(
  input: { recommended: string[]; relevant: Set<string> }[] | string[],
  groundTruthOrK?: Set<string> | number,
  k: number = 10
): number {
  if (!input) return 0;

  // Single user call: calculateMAP(recommended, relevant, k)
  if (Array.isArray(input) && typeof input[0] === 'string' && groundTruthOrK instanceof Set) {
    return calculateAveragePrecision(input as string[], groundTruthOrK as Set<string>, typeof k === 'number' ? k : 10);
  }

  // Multi-user evaluations list
  const userEvaluations = input as { recommended: string[]; relevant: Set<string> }[];
  if (!Array.isArray(userEvaluations) || userEvaluations.length === 0) return 0;

  let totalAP = 0;
  let count = 0;
  const effectiveK = typeof groundTruthOrK === 'number' ? groundTruthOrK : k;

  for (const evaluation of userEvaluations) {
    if (evaluation && evaluation.relevant && evaluation.relevant.size > 0) {
      totalAP += calculateAveragePrecision(evaluation.recommended, evaluation.relevant, effectiveK);
      count++;
    }
  }

  return count > 0 ? Number((totalAP / count).toFixed(4)) : 0;
}

/**
 * Normalized Discounted Cumulative Gain at Rank K (NDCG@K)
 */
export function calculateNDCGAtK(
  recommendedItemIds: string[],
  groundTruth: Map<string, number> | Set<string>,
  k: number = 10
): number {
  if (k <= 0 || !recommendedItemIds || recommendedItemIds.length === 0 || !groundTruth || groundTruth.size === 0) return 0;
  const topK = recommendedItemIds.slice(0, k);

  // Convert Set to Map with relevance 1 if necessary
  const relevanceMap: Map<string, number> = groundTruth instanceof Map
    ? groundTruth
    : new Map(Array.from(groundTruth).map(id => [id, 1]));

  // Calculate DCG
  let dcg = 0;
  for (let i = 0; i < topK.length; i++) {
    const rel = relevanceMap.get(topK[i]) || 0;
    if (rel > 0) {
      dcg += (Math.pow(2, rel) - 1) / Math.log2(i + 2);
    }
  }

  // Calculate Ideal DCG (IDCG)
  const idealRelevances = Array.from(relevanceMap.values()).sort((a, b) => b - a).slice(0, k);
  let idcg = 0;
  for (let i = 0; i < idealRelevances.length; i++) {
    const rel = idealRelevances[i];
    if (rel > 0) {
      idcg += (Math.pow(2, rel) - 1) / Math.log2(i + 2);
    }
  }

  if (idcg === 0) return 0;
  return Number((dcg / idcg).toFixed(4));
}

/**
 * Intra-List Diversity (ILD): Average pairwise cosine distance between recommended items
 * Diversity = 1 - average cosine similarity
 */
export function calculateIntraListDiversity(
  itemsOrIds: (Item | { embedding?: number[] } | string)[],
  catalogItems?: Item[] | Map<string, Item>
): number {
  if (!itemsOrIds || itemsOrIds.length <= 1) return 1.0;

  // Resolve vectors
  const vectors: number[][] = [];
  const catalogMap: Map<string, Item> = catalogItems instanceof Map
    ? catalogItems
    : Array.isArray(catalogItems)
      ? new Map(catalogItems.map(i => [i.id, i]))
      : new Map();

  for (const entry of itemsOrIds) {
    if (typeof entry === 'string') {
      const item = catalogMap.get(entry);
      if (item && Array.isArray(item.embedding) && item.embedding.length > 0) {
        vectors.push(item.embedding);
      }
    } else if (entry && typeof entry === 'object' && Array.isArray((entry as any).embedding)) {
      vectors.push((entry as any).embedding);
    }
  }

  if (vectors.length <= 1) return 0.85;

  let totalDistance = 0;
  let pairs = 0;

  for (let i = 0; i < vectors.length; i++) {
    for (let j = i + 1; j < vectors.length; j++) {
      const sim = cosineSimilarity(vectors[i], vectors[j]);
      totalDistance += (1 - sim);
      pairs++;
    }
  }

  return pairs > 0 ? Number((totalDistance / pairs).toFixed(4)) : 0.85;
}

/**
 * Catalog Coverage: Percentage of total catalog items recommended at least once
 */
export function calculateCatalogCoverage(recommendedUniqueItemIds: Set<string>, totalCatalogCount: number): number {
  if (totalCatalogCount <= 0 || !recommendedUniqueItemIds) return 0;
  return Number((recommendedUniqueItemIds.size / totalCatalogCount).toFixed(4));
}

/**
 * Recommendation Novelty (Self-Information): -log2(p(item)) where p(item) is interaction popularity
 * Items with lower popularity give higher novelty (serendipity).
 */
export function calculateNovelty(
  recommendedItemIds: string[],
  itemPopularitiesOrCatalog: Map<string, number> | Item[]
): number {
  if (!recommendedItemIds || recommendedItemIds.length === 0) return 0;
  
  const popularityMap: Map<string, number> = itemPopularitiesOrCatalog instanceof Map
    ? itemPopularitiesOrCatalog
    : Array.isArray(itemPopularitiesOrCatalog)
      ? new Map(itemPopularitiesOrCatalog.map(i => [i.id, i.popularityScore || 0.5]))
      : new Map();

  let totalNovelty = 0;

  for (const id of recommendedItemIds) {
    const pop = Math.max(0.001, Math.min(0.999, popularityMap.get(id) || 0.1));
    const bits = -Math.log2(pop);
    const normalized = Math.min(1.0, bits / 10.0);
    totalNovelty += normalized;
  }

  return Number((totalNovelty / recommendedItemIds.length).toFixed(4));
}
