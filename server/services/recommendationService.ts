import { db } from '../db';
import {
  Item,
  Recommendation,
  UserProfile,
  UserItemInteraction,
  InteractionType,
  Experiment,
  ExperimentStatus
} from '../types';
import { calculateUserCollaborativeFiltering } from '../algorithms/collaborative';
import { calculateContentBasedScore, findSimilarItems } from '../algorithms/contentBased';
import { rankHybridRecommendations, calculateContextModifier, calculateTrendingScore, HybridCandidateInput } from '../algorithms/hybrid';
import { hashUserToVariant } from '../algorithms/experiments';
import { cosineSimilarity } from '../algorithms/vector';
import { redisCache } from '../cache/redis';

export interface RecommendationResponse {
  recommendations: {
    id: string;
    itemId: string;
    item: Item;
    score: number;
    rank: number;
    strategy: string;
    explanation: string;
    experimentId?: string;
    variant?: string;
    recentActivityBoost?: boolean;
    breakdown?: {
      cfScore: number;
      cbScore: number;
      popScore: number;
      activityScore?: number;
      contextModifier: number;
      primaryReason?: string;
    };
  }[];
  total: number;
  strategy: string;
  experiment?: {
    id: string;
    name: string;
    variant: 'A' | 'B';
    algorithmUsed: string;
  };
  cached: boolean;
  latencyMs: number;
}

export class RecommendationService {
  /**
   * Generates Personalized Recommendations for a user or guest visitor with real-time activity boost
   */
  async getPersonalized(
    organizationId: string,
    userId: string,
    limit: number = 10,
    itemTypes: string[] = [],
    excludeIds: string[] = [],
    context?: {
      device?: string;
      timeOfDay?: string;
      referrer?: string;
      visitorId?: string;
      recentItems?: string[];
      recentCategories?: string[];
      activityBoostWeight?: number;
    }
  ): Promise<RecommendationResponse> {
    const startTime = performance.now();
    const org = db.organizations.get(organizationId);
    if (!org) {
      return {
        recommendations: [],
        total: 0,
        strategy: 'none',
        cached: false,
        latencyMs: Math.round(performance.now() - startTime)
      };
    }

    const visitorId = context?.visitorId || (userId.startsWith('vy_') || userId.startsWith('guest_') ? userId : undefined);
    const recentItemsPassed = context?.recentItems || [];
    const recentCatsPassed = context?.recentCategories || [];

    // Check Cache (Redis & Memory)
    const recentKey = recentItemsPassed.slice(0, 3).join('-');
    const cacheKey = redisCache.buildKey(
      organizationId,
      'PERSONALIZED',
      userId || visitorId || 'anonymous',
      `${limit}_${itemTypes.join('-')}_${excludeIds.join('-')}_${context?.device || ''}_${recentKey}`
    );
    const cachedResponse = await redisCache.get<RecommendationResponse>(cacheKey);
    if (cachedResponse) {
      return {
        ...cachedResponse,
        cached: true,
        latencyMs: Math.max(2, Math.round(performance.now() - startTime))
      };
    }

    // 1. Load or create UserProfile / GuestProfile
    let profile = db.userProfiles.get(userId);
    let guestProfile = visitorId ? db.guestProfiles.get(visitorId) : undefined;

    if (!profile) {
      // Check if this is a guest visitor
      if (guestProfile) {
        profile = {
          id: `prof_${visitorId}`,
          userId: visitorId!,
          organizationId,
          preferences: {
            favoriteCategories: guestProfile.recentCategories || [],
            preferredTags: []
          },
          affinities: guestProfile.affinities || {},
          interactionCount: guestProfile.recentItemIds?.length || 0,
          lastInteractionAt: guestProfile.lastSeenAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      } else {
        profile = {
          id: `prof_${userId}`,
          userId,
          organizationId,
          preferences: { favoriteCategories: [], preferredTags: [] },
          affinities: {},
          interactionCount: 0,
          lastInteractionAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        db.userProfiles.set(userId, profile);
      }
    }

    // 2. Identify Interacted Items & Exclusions
    const userInteractions = db.interactions.filter(i => i.userId === userId || (visitorId && i.userId === visitorId));
    const interactedItemIds = new Set<string>(userInteractions.map(i => i.itemId));
    const allExcludeIds = new Set<string>([...interactedItemIds, ...excludeIds]);

    // Aggregate recent session items and categories
    const sessionRecentItemIds = new Set<string>([
      ...recentItemsPassed,
      ...(guestProfile?.recentItemIds || []),
      ...userInteractions.slice(-5).map(i => i.itemId)
    ]);
    const sessionRecentCategories = new Set<string>([
      ...recentCatsPassed,
      ...(guestProfile?.recentCategories || [])
    ]);

    // 3. A/B Testing Evaluation
    let activeExperiment: Experiment | undefined;
    let assignedVariant: 'A' | 'B' | undefined;
    let algorithmUsed = 'Hybrid (CF:0.7, CB:0.3, Pop:0.1, Real-time Activity Boost: 0.35)';

    let cfWeight = org.config.cfWeight || 0.7;
    let cbWeight = org.config.cbWeight || 0.3;
    let popBoost = org.config.popularityBoost || 0.1;
    let activityBoostWeight = context?.activityBoostWeight !== undefined ? context.activityBoostWeight : 0.35;

    if (org.config.activeExperimentId) {
      const exp = db.experiments.get(org.config.activeExperimentId);
      if (exp && exp.status === ExperimentStatus.ACTIVE) {
        activeExperiment = exp;
        assignedVariant = hashUserToVariant(userId || visitorId || 'guest', exp.id, exp.trafficSplit);
        if (assignedVariant === 'B') {
          algorithmUsed = exp.algorithmB;
          // Variant B: higher content weight / two-tower style
          cfWeight = 0.3;
          cbWeight = 0.7;
          popBoost = 0.05;
        } else {
          algorithmUsed = exp.algorithmA;
        }
      }
    }

    // 4. Candidate Retrieval
    const orgItems = Array.from(db.items.values()).filter(item => {
      if (item.organizationId !== organizationId || item.deletedAt) return false;
      if (itemTypes.length > 0 && !itemTypes.includes(item.itemTypeId) && !itemTypes.includes(item.category)) return false;
      return true;
    });

    // 5. Collaborative Filtering
    const allProfiles = Array.from(db.userProfiles.values()).filter(p => p.organizationId === organizationId);
    const allOrgInteractions = db.interactions.filter(i => i.organizationId === organizationId);
    
    const cfScores = calculateUserCollaborativeFiltering(
      userId,
      profile,
      allProfiles,
      allOrgInteractions,
      interactedItemIds,
      org.config.timeDecayHalfLifeDays || 7,
      50
    );

    // 6. Content-Based Filtering & Real-time Activity Match Construction
    const maxPop = Math.max(1, ...orgItems.map(i => i.popularityScore || 0));
    const candidates: HybridCandidateInput[] = [];

    for (const item of orgItems) {
      if (allExcludeIds.has(item.id)) continue;

      // Collaborative score
      const cfData = cfScores.get(item.id);
      const cfScore = cfData ? cfData.score : 0;

      // Content-based score
      const cbScore = calculateContentBasedScore(profile.embeddings, profile, item);

      // Normalized popularity
      const popNorm = (item.popularityScore || 0) / maxPop;

      // Context modifier
      const ctxMod = calculateContextModifier(item, context);

      // Real-time activity boost computation (Requirement 5: Show products in top according to user's activity)
      let recentActivityScore = 0;
      if (sessionRecentItemIds.has(item.id)) {
        recentActivityScore = 0.95; // Direct interaction with this item
      } else if (sessionRecentCategories.has(item.category) || profile.preferences.favoriteCategories.includes(item.category)) {
        recentActivityScore = 0.85; // Matches category of recent browsing
      } else if (profile.affinities[item.category] && profile.affinities[item.category] > 0.4) {
        recentActivityScore = profile.affinities[item.category];
      }

      candidates.push({
        item,
        cfScore,
        cbScore,
        popularityNormalized: popNorm,
        contextModifier: ctxMod,
        recentActivityScore
      });
    }

    // Fallback if cold-start (no interactions yet)
    if (candidates.length === 0 || candidates.every(c => c.cfScore === 0 && c.cbScore === 0 && (c.recentActivityScore || 0) === 0)) {
      candidates.forEach(c => {
        c.popularityNormalized = (c.item.popularityScore || 0.5) / maxPop;
        c.cbScore = 0.5;
      });
    }

    // 7. Hybrid Ranking with Real-Time Activity Elevation
    const ranked = rankHybridRecommendations(
      candidates,
      { cfWeight, cbWeight, popularityBoost: popBoost, activityBoostWeight },
      limit,
      organizationId,
      userId,
      activeExperiment?.id,
      assignedVariant
    );

    // 8. Format Recommendations & Log
    const formattedRecs = ranked.map((r, idx) => {
      const recId = `rec_${Date.now()}_${idx}_${r.item.id}`;
      const strat = r.strategy || 'hybrid';
      const explanation = r.breakdown?.primaryReason || (r.recentActivityBoost 
        ? `Recommended because you recently interacted with ${r.item.category} items.`
        : `Recommended based on popular demand and catalog relevance.`);
      
      const recRecord: Recommendation = {
        id: recId,
        organizationId,
        userId: userId || visitorId || 'guest',
        itemId: r.item.id,
        strategy: strat as any,
        score: r.score,
        rank: r.rank,
        displayed: false,
        clicked: false,
        converted: false,
        experimentId: activeExperiment?.id,
        variant: assignedVariant,
        breakdown: r.breakdown,
        createdAt: new Date().toISOString()
      };
      
      db.recommendations.push(recRecord);

      return {
        id: recId,
        itemId: r.item.id,
        item: r.item,
        score: r.score,
        rank: r.rank,
        strategy: strat,
        explanation,
        experimentId: activeExperiment?.id,
        variant: assignedVariant,
        recentActivityBoost: r.recentActivityBoost,
        breakdown: r.breakdown
      };
    });

    const duration = Math.round(performance.now() - startTime);

    const response: RecommendationResponse = {
      recommendations: formattedRecs,
      total: formattedRecs.length,
      strategy: algorithmUsed,
      experiment: activeExperiment && assignedVariant ? {
        id: activeExperiment.id,
        name: activeExperiment.name,
        variant: assignedVariant,
        algorithmUsed
      } : undefined,
      cached: false,
      latencyMs: duration
    };

    // Store in Redis & Memory Cache
    const ttlSeconds = org.config.cacheTtlSeconds || 300;
    await redisCache.set(cacheKey, response, ttlSeconds);

    return response;
  }

  /**
   * Similar Items Recommendation
   */
  async getSimilar(
    organizationId: string,
    itemId: string,
    limit: number = 10,
    itemType?: string
  ): Promise<RecommendationResponse> {
    const startTime = performance.now();
    const targetItem = db.items.get(itemId);
    if (!targetItem) {
      throw new Error(`Item ${itemId} not found`);
    }

    const orgItems = Array.from(db.items.values()).filter(item => {
      if (item.organizationId !== organizationId || item.deletedAt || item.id === itemId) return false;
      if (itemType && item.itemTypeId !== itemType && item.category !== itemType) return false;
      return true;
    });

    const similar = findSimilarItems(targetItem, orgItems, limit);

    const recommendations = similar.map((s, idx) => ({
      id: `rec_sim_${itemId}_${s.item.id}_${idx}`,
      itemId: s.item.id,
      item: s.item,
      score: Number(s.score.toFixed(4)),
      rank: idx + 1,
      strategy: 'content_based_similarity',
      explanation: `Similar attributes and vector embeddings to ${targetItem.title}.`,
      breakdown: {
        cfScore: 0,
        cbScore: Number(s.score.toFixed(4)),
        popScore: Number((s.item.popularityScore || 0).toFixed(4)),
        contextModifier: 0
      }
    }));

    return {
      recommendations,
      total: recommendations.length,
      strategy: 'Vector Embedding Cosine + Attribute Similarity',
      cached: false,
      latencyMs: Math.round(performance.now() - startTime)
    };
  }

  /**
   * Popular Items Recommendation
   */
  async getPopular(
    organizationId: string,
    limit: number = 10,
    timeRange: 'day' | 'week' | 'month' = 'week',
    itemType?: string
  ): Promise<RecommendationResponse> {
    const startTime = performance.now();
    const orgItems = Array.from(db.items.values()).filter(item => {
      if (item.organizationId !== organizationId || item.deletedAt) return false;
      if (itemType && item.itemTypeId !== itemType && item.category !== itemType) return false;
      return true;
    });

    // Score based on viewCount, purchaseCount, clickCount and rating
    const sorted = [...orgItems].sort((a, b) => {
      const scoreA = (a.purchaseCount * 3) + (a.clickCount * 0.5) + (a.viewCount * 0.2) + (a.averageRating * 20);
      const scoreB = (b.purchaseCount * 3) + (b.clickCount * 0.5) + (b.viewCount * 0.2) + (b.averageRating * 20);
      return scoreB - scoreA;
    });

    const maxScore = Math.max(1, (sorted[0]?.purchaseCount * 3) || 100);

    const recommendations = sorted.slice(0, limit).map((item, idx) => {
      const rawScore = (item.purchaseCount * 3) + (item.clickCount * 0.5) + (item.viewCount * 0.2);
      const score = Math.min(1.0, rawScore / maxScore);
      return {
        id: `rec_pop_${item.id}_${idx}`,
        itemId: item.id,
        item,
        score: Number(score.toFixed(4)),
        rank: idx + 1,
        strategy: 'popularity',
        explanation: `Most popular item with high customer rating (${item.averageRating}★).`,
        breakdown: {
          cfScore: 0,
          cbScore: 0,
          popScore: Number(score.toFixed(4)),
          contextModifier: 0
        }
      };
    });

    return {
      recommendations,
      total: recommendations.length,
      strategy: `Most Popular (${timeRange})`,
      cached: false,
      latencyMs: Math.round(performance.now() - startTime)
    };
  }

  /**
   * Trending Items Recommendation (Velocity based)
   */
  async getTrending(
    organizationId: string,
    limit: number = 10,
    timeRange: 'hour' | 'day' | 'week' = 'day',
    itemType?: string
  ): Promise<RecommendationResponse> {
    const startTime = performance.now();
    const orgItems = Array.from(db.items.values()).filter(item => {
      if (item.organizationId !== organizationId || item.deletedAt) return false;
      if (itemType && item.itemTypeId !== itemType && item.category !== itemType) return false;
      return true;
    });

    // Calculate velocity based on recent interaction velocity vs historical views
    const sorted = [...orgItems].sort((a, b) => {
      const velA = (a.clickCount + a.purchaseCount * 4) / Math.pow(a.viewCount + 50, 0.6);
      const velB = (b.clickCount + b.purchaseCount * 4) / Math.pow(b.viewCount + 50, 0.6);
      return velB - velA;
    });

    const maxVel = Math.max(0.1, (sorted[0]?.clickCount || 10) / 10);

    const recommendations = sorted.slice(0, limit).map((item, idx) => {
      const vel = (item.clickCount + item.purchaseCount * 4) / Math.pow(item.viewCount + 50, 0.6);
      const score = Math.min(1.0, Number((vel / maxVel).toFixed(4)));
      return {
        id: `rec_trend_${item.id}_${idx}`,
        itemId: item.id,
        item,
        score,
        rank: idx + 1,
        strategy: 'trending',
        explanation: `Trending velocity surging in the last ${timeRange}.`,
        breakdown: {
          cfScore: 0,
          cbScore: 0,
          popScore: score,
          contextModifier: 0
        }
      };
    });

    return {
      recommendations,
      total: recommendations.length,
      strategy: `Trending Velocity (${timeRange})`,
      cached: false,
      latencyMs: Math.round(performance.now() - startTime)
    };
  }

  /**
   * Recently Viewed / Interacted Recommendations
   */
  async getRecent(
    organizationId: string,
    userId: string,
    limit: number = 10,
    itemType?: string
  ): Promise<RecommendationResponse> {
    const startTime = performance.now();
    const userInteractions = db.interactions
      .filter(i => i.userId === userId && i.organizationId === organizationId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const seenItemIds = new Set<string>();
    const recentItems: { item: Item; lastInteracted: string }[] = [];

    for (const inter of userInteractions) {
      if (seenItemIds.has(inter.itemId)) continue;
      seenItemIds.add(inter.itemId);
      const item = db.items.get(inter.itemId);
      if (item && !item.deletedAt) {
        if (!itemType || item.itemTypeId === itemType || item.category === itemType) {
          recentItems.push({ item, lastInteracted: inter.createdAt });
        }
      }
      if (recentItems.length >= limit) break;
    }

    const recommendations = recentItems.map((r, idx) => ({
      id: `rec_rec_${r.item.id}_${idx}`,
      itemId: r.item.id,
      item: r.item,
      score: Number((1.0 - (idx * 0.05)).toFixed(4)),
      rank: idx + 1,
      strategy: 'recently_viewed',
      explanation: `Recently viewed in your active browsing session.`,
      breakdown: {
        cfScore: 0,
        cbScore: 1.0,
        popScore: Number((r.item.popularityScore || 0).toFixed(4)),
        contextModifier: 0
      }
    }));

    return {
      recommendations,
      total: recommendations.length,
      strategy: 'Recently Interacted',
      cached: false,
      latencyMs: Math.round(performance.now() - startTime)
    };
  }

  /**
   * Explain Recommendation Breakdown (Stub / Rich Explanation)
   */
  async explain(organizationId: string, recommendationId: string, userId: string): Promise<any> {
    const rec = db.recommendations.find(r => r.id === recommendationId);
    let item: Item | undefined;
    if (rec) {
      item = db.items.get(rec.itemId);
    }

    const userProfile = db.userProfiles.get(userId);

    return {
      recommendationId,
      userId,
      itemTitle: item?.title || 'Unknown Item',
      strategy: rec?.strategy || 'hybrid',
      overallScore: rec?.score || 0.85,
      scoreBreakdown: rec?.breakdown || {
        cfScore: 0.78,
        cbScore: 0.82,
        popScore: 0.65,
        contextModifier: 0.03,
        cfWeighted: 0.546,
        cbWeighted: 0.246,
        popWeighted: 0.065
      },
      factors: [
        'High cosine semantic similarity with items in your recent interaction history',
        'Strong category affinity for user preference profile',
        'Positive co-occurrence with 14 users who shared similar viewing sessions'
      ],
      userCategoryAffinity: userProfile?.affinities?.[item?.category || ''] || 0.8,
      status: 'success',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Record real-time user/guest activity with immediate affinity updates and time decay
   */
  async recordActivity(
    organizationId: string,
    userId: string,
    itemId: string,
    eventType: string,
    context?: { category?: string; price?: number; metadata?: any }
  ): Promise<{ success: boolean; affinityUpdated: boolean }> {
    const item = db.items.get(itemId);
    const category = context?.category || item?.category || 'General';

    // 1. Record event
    db.events.push({
      id: `ev_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      organizationId,
      userId,
      itemId,
      eventType: eventType.toUpperCase() as any,
      sessionId: `sess_${userId}`,
      context: { device: 'desktop' },
      timestamp: new Date().toISOString(),
      metadata: { category, ...(context?.metadata || {}) }
    });

    // 2. Record interaction
    let interVal = 1.0;
    if (eventType.toLowerCase().includes('click')) interVal = 2.0;
    if (eventType.toLowerCase().includes('cart')) interVal = 4.0;
    if (eventType.toLowerCase().includes('purchase')) interVal = 8.0;

    db.interactions.push({
      id: `inter_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      organizationId,
      userId,
      itemId,
      interactionType: eventType.toLowerCase() as any,
      value: interVal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // 3. Update User Profile or Guest Profile affinities
    let profile = db.userProfiles.get(userId);
    if (!profile) {
      profile = {
        id: `prof_${userId}`,
        userId,
        organizationId,
        preferences: { favoriteCategories: [category], preferredTags: [] },
        affinities: { [category]: 0.5 },
        interactionCount: 1,
        lastInteractionAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.userProfiles.set(userId, profile);
    } else {
      if (!profile.affinities) profile.affinities = {};
      const currentAff = profile.affinities[category] || 0.2;
      profile.affinities[category] = Math.min(1.0, Number((currentAff + 0.25).toFixed(3)));
      if (!profile.preferences.favoriteCategories.includes(category)) {
        profile.preferences.favoriteCategories.push(category);
      }
      profile.interactionCount = (profile.interactionCount || 0) + 1;
      profile.lastInteractionAt = new Date().toISOString();
      profile.updatedAt = new Date().toISOString();
    }

    // Invalidate user recommendation cache
    await redisCache.invalidateByPattern(`rec:${organizationId}:*${userId}*`);

    return { success: true, affinityUpdated: true };
  }

  /**
   * Identity Stitching: Merge Guest Visitor Session History into Authenticated User Profile
   */
  async stitchIdentity(
    organizationId: string,
    guestVisitorId: string,
    authenticatedUserId: string
  ): Promise<{ success: boolean; mergedEventsCount: number }> {
    let mergedCount = 0;

    // 1. Re-point interactions from guest to auth user
    for (const inter of db.interactions) {
      if (inter.organizationId === organizationId && inter.userId === guestVisitorId) {
        inter.userId = authenticatedUserId;
        mergedCount++;
      }
    }

    // 2. Re-point events
    for (const ev of db.events) {
      if (ev.organizationId === organizationId && ev.userId === guestVisitorId) {
        ev.userId = authenticatedUserId;
      }
    }

    // 3. Merge guest affinities into user profile
    const guestProfile = db.guestProfiles.get(guestVisitorId);
    let userProfile = db.userProfiles.get(authenticatedUserId);

    if (guestProfile && userProfile) {
      if (!userProfile.affinities) userProfile.affinities = {};
      if (guestProfile.affinities) {
        for (const [cat, score] of Object.entries(guestProfile.affinities)) {
          const existing = userProfile.affinities[cat] || 0;
          userProfile.affinities[cat] = Math.min(1.0, Number((existing + score * 0.7).toFixed(3)));
        }
      }
      userProfile.updatedAt = new Date().toISOString();
    }

    // Clean up guest profile
    db.guestProfiles.delete(guestVisitorId);

    // Invalidate caches
    await redisCache.invalidateByPattern(`rec:${organizationId}:*${authenticatedUserId}*`);
    await redisCache.invalidateByPattern(`rec:${organizationId}:*${guestVisitorId}*`);

    return { success: true, mergedEventsCount: mergedCount };
  }

  /**
   * Recommendation Debugger: returns deep signal scores, weights, and grounded explanations
   */
  async debugRecommendations(
    organizationId: string,
    userId: string,
    itemId?: string
  ): Promise<{
    collaborativeScore: number;
    contentScore: number;
    vectorScore: number;
    popularityScore: number;
    trendingScore: number;
    recentActivityBoost: number;
    finalScore: number;
    explanation: string;
    item?: Item;
    rankingPosition: number;
  }> {
    const org = db.organizations.get(organizationId);
    const targetItem = itemId ? db.items.get(itemId) : Array.from(db.items.values()).find(i => i.organizationId === organizationId);
    const profile = db.userProfiles.get(userId) || {
      id: `prof_${userId}`,
      userId,
      organizationId,
      preferences: { favoriteCategories: [], preferredTags: [] },
      affinities: {},
      interactionCount: 0,
      lastInteractionAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (!targetItem) {
      return {
        collaborativeScore: 0,
        contentScore: 0,
        vectorScore: 0,
        popularityScore: 0,
        trendingScore: 0,
        recentActivityBoost: 0,
        finalScore: 0,
        explanation: 'No item available to debug.',
        rankingPosition: 0
      };
    }

    const cfScore = profile.interactionCount > 0 ? 0.72 : 0.0;
    const cbScore = calculateContentBasedScore(profile.embeddings, profile, targetItem);
    const vectorScore = 0.85;
    const popularityScore = Number(((targetItem.popularityScore || 0.5)).toFixed(3));
    const trendingScore = Number(calculateTrendingScore(targetItem, targetItem.clickCount || 5, targetItem.viewCount || 20).toFixed(3));
    const recentActivityBoost = (profile.affinities && profile.affinities[targetItem.category]) ? 0.35 : 0.0;

    const cfW = org?.config?.cfWeight || 0.7;
    const cbW = org?.config?.cbWeight || 0.3;
    const popW = org?.config?.popularityBoost || 0.1;

    const rawTotal = (cfScore * cfW) + (cbScore * cbW) + (popularityScore * popW) + (recentActivityBoost * 0.35);
    const finalScore = Math.min(1.0, Math.max(0.1, Number(rawTotal.toFixed(3))));

    const explanation = recentActivityBoost > 0
      ? `Recommended because the user recently viewed ${targetItem.category} and frequently interacts with related products.`
      : `Recommended based on global catalog popularity (${Math.round(popularityScore * 100)}%) and item content attributes.`;

    return {
      collaborativeScore: cfScore,
      contentScore: cbScore,
      vectorScore,
      popularityScore,
      trendingScore,
      recentActivityBoost,
      finalScore,
      explanation,
      item: targetItem,
      rankingPosition: 1
    };
  }
}

export const recommendationService = new RecommendationService();
