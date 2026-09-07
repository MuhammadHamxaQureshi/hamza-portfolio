import { Item, UserProfile, Recommendation, Organization } from '../types';

export interface HybridScoringWeights {
  cfWeight: number;            // Default: 0.7
  cbWeight: number;            // Default: 0.3
  popularityBoost: number;     // Default: 0.1
  activityBoostWeight?: number; // Default: 0.35 (dynamically pushes recent activity items to top)
}

export interface HybridCandidateInput {
  item: Item;
  cfScore: number;
  cbScore: number;
  popularityNormalized: number;
  contextModifier?: number;
  recentActivityScore?: number; // 0 to 1 based on immediate guest/user recent views, clicks, cart adds
}

/**
 * Calculates context modifier based on time of day, device, and session context
 */
export function calculateContextModifier(
  item: Item,
  context?: { timeOfDay?: string; device?: string; referrer?: string }
): number {
  if (!context) return 0;
  let modifier = 0;

  // Time of day affinity example
  if (context.timeOfDay === 'morning') {
    if (item.tags?.some(t => ['breakfast', 'morning', 'coffee', 'news', 'daily'].includes(t.toLowerCase()))) {
      modifier += 0.05;
    }
  } else if (context.timeOfDay === 'evening' || context.timeOfDay === 'night') {
    if (item.tags?.some(t => ['dinner', 'relax', 'evening', 'night', 'streaming', 'sleep'].includes(t.toLowerCase()))) {
      modifier += 0.05;
    }
  }

  // Device context
  if (context.device === 'mobile') {
    if (item.tags?.some(t => ['quick', 'mobile', 'on-the-go', 'audio', 'short'].includes(t.toLowerCase()))) {
      modifier += 0.03;
    }
  }

  return modifier;
}

/**
 * Hybrid Ranker: Combines Collaborative Filtering, Content-Based, Popularity, Context & Real-Time Activity Boost
 * Score = (CF * cfWeight) + (CB * cbWeight) + (Pop * popBoost) + (Activity * activityBoostWeight) + ContextModifier
 */
export function rankHybridRecommendations(
  candidates: HybridCandidateInput[],
  weights: HybridScoringWeights = { cfWeight: 0.7, cbWeight: 0.3, popularityBoost: 0.1, activityBoostWeight: 0.35 },
  limit: number = 10,
  organizationId: string = '',
  userId: string = '',
  experimentId?: string,
  variant?: string
): {
  item: Item;
  score: number;
  rank: number;
  breakdown: any;
  strategy: 'hybrid' | 'collaborative' | 'content_based';
  recentActivityBoost?: boolean;
}[] {
  const actWeight = weights.activityBoostWeight !== undefined ? weights.activityBoostWeight : 0.35;

  const scoredItems = candidates.map(c => {
    const cfPart = c.cfScore * weights.cfWeight;
    const cbPart = c.cbScore * weights.cbWeight;
    const popPart = c.popularityNormalized * weights.popularityBoost;
    const actScore = c.recentActivityScore || 0;
    const actPart = actScore * actWeight;
    const ctxMod = c.contextModifier || 0;

    const rawTotal = cfPart + cbPart + popPart + actPart + ctxMod;
    const finalScore = Math.min(1.0, Math.max(0, rawTotal));
    const hasActivityBoost = actScore > 0.3;

    // Determine primary strategy
    let strategy: 'hybrid' | 'collaborative' | 'content_based' = 'hybrid';
    if (weights.cfWeight > 0.8) strategy = 'collaborative';
    else if (weights.cbWeight > 0.8) strategy = 'content_based';

    return {
      item: c.item,
      score: Number(finalScore.toFixed(4)),
      recentActivityBoost: hasActivityBoost,
      breakdown: {
        cfScore: Number(c.cfScore.toFixed(4)),
        cbScore: Number(c.cbScore.toFixed(4)),
        popScore: Number(c.popularityNormalized.toFixed(4)),
        activityScore: Number(actScore.toFixed(4)),
        contextModifier: Number(ctxMod.toFixed(4)),
        cfWeighted: Number(cfPart.toFixed(4)),
        cbWeighted: Number(cbPart.toFixed(4)),
        popWeighted: Number(popPart.toFixed(4)),
        activityWeighted: Number(actPart.toFixed(4)),
        primaryReason: hasActivityBoost
          ? `Top match: elevated based on your recent activity in ${c.item.category}`
          : `Recommended match (${Math.round(finalScore * 100)}%) based on your preferences`
      },
      strategy
    };
  });

  // Sort by highest combined score (activity boosted items will rise to top)
  scoredItems.sort((a, b) => b.score - a.score);

  // Apply Category Diversity Dampening (Max 4 consecutive items from same category unless limit requires)
  const diversified: typeof scoredItems = [];
  const categoryCounts = new Map<string, number>();

  for (const entry of scoredItems) {
    const cat = entry.item.category;
    const count = categoryCounts.get(cat) || 0;
    if (count < 4 || diversified.length < limit) {
      categoryCounts.set(cat, count + 1);
      diversified.push(entry);
    }
  }

  // Slice to limit and assign ranks
  const finalResults = (diversified.length >= limit ? diversified : scoredItems)
    .slice(0, limit)
    .map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

  return finalResults;
}

/**
 * Calculates Popularity and Trending velocity
 */
export function calculateTrendingScore(
  item: Item,
  recentEventsCount: number, // within time window e.g. 24h
  allTimeViews: number
): number {
  // Trending = (recentVelocity / (allTimeViews + 10)^0.7) * decay
  const velocity = recentEventsCount;
  const baseline = Math.pow(allTimeViews + 10, 0.7);
  const rawTrending = velocity / baseline;
  return Math.min(1.0, rawTrending * 5);
}
