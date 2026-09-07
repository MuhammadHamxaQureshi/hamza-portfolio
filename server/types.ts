export enum OrganizationStatus {
  ACTIVE = 'ACTIVE',
  TRIAL = 'TRIAL',
  SUSPENDED = 'SUSPENDED'
}

export enum ModelStatus {
  TRAINING = 'TRAINING',
  EVALUATING = 'EVALUATING',
  EVALUATED = 'EVALUATED',
  DEPLOYED = 'DEPLOYED',
  ARCHIVED = 'ARCHIVED',
  ROLLED_BACK = 'ROLLED_BACK',
  FAILED = 'FAILED'
}

export enum ExperimentStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED'
}

export enum InteractionType {
  VIEW = 'view',
  CLICK = 'click',
  ADD_TO_CART = 'add_to_cart',
  PURCHASE = 'purchase',
  WISHLIST = 'wishlist',
  RATING = 'rating',
  SEARCH = 'search',
  BOOKMARK = 'bookmark',
  SHARE = 'share'
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  domain: string;
  industry: 'ecommerce' | 'recruitment' | 'education' | 'content' | 'automotive' | 'services';
  status: OrganizationStatus;
  config: {
    cfWeight: number;
    cbWeight: number;
    popularityBoost: number;
    timeDecayHalfLifeDays: number;
    minInteractionThreshold: number;
    cacheTtlSeconds: number;
    activeExperimentId?: string;
  };
  createdAt: string;
}

export interface ItemType {
  id: string;
  organizationId: string;
  name: string; // 'product', 'job', 'course', 'article', 'vehicle', 'service'
  label: string;
  attributeSchema: Record<string, string>;
}

export interface Item {
  id: string;
  organizationId: string;
  itemTypeId: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  tags: string[];
  price?: number;
  currency?: string;
  imageUrl?: string;
  attributes: Record<string, any>;
  embedding?: number[];
  popularityScore: number;
  viewCount: number;
  clickCount: number;
  purchaseCount: number;
  ratingCount: number;
  averageRating: number;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ItemEmbedding {
  id: string;
  itemId: string;
  version: number;
  embedding: number[];
  modelName: string;
  createdAt: string;
}

export interface User {
  id: string;
  organizationId: string;
  externalId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  attributes: Record<string, any>;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  organizationId: string;
  preferences: {
    favoriteCategories: string[];
    preferredPriceRange?: { min: number; max: number };
    preferredTags: string[];
    dislikedCategories?: string[];
  };
  affinities: Record<string, number>; // category -> affinity weight
  embeddings?: number[];
  interactionCount: number;
  lastInteractionAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  organizationId: string;
  userId: string;
  itemId?: string;
  eventType: InteractionType;
  sessionId: string;
  context: {
    device?: string;
    location?: string;
    timeOfDay?: string;
    referrer?: string;
    searchQuery?: string;
  };
  metadata: Record<string, any>;
  timestamp: string;
}

export interface UserItemInteraction {
  id: string;
  organizationId: string;
  userId: string;
  itemId: string;
  interactionType: InteractionType;
  value: number; // e.g. rating (1-5), quantity (1+), or binary 1
  createdAt: string;
  updatedAt: string;
}

export interface Recommendation {
  id: string;
  organizationId: string;
  userId: string;
  itemId: string;
  strategy: 'collaborative' | 'content_based' | 'hybrid' | 'popular' | 'trending' | 'recent';
  score: number;
  rank: number;
  displayed: boolean;
  clicked: boolean;
  converted: boolean;
  experimentId?: string;
  variant?: string;
  breakdown?: {
    cfScore: number;
    cbScore: number;
    popScore: number;
    contextModifier: number;
  };
  createdAt: string;
}

export interface RecommendationModel {
  id: string;
  organizationId: string;
  algorithm: string;
  version: string;
  status: ModelStatus;
  trainingStats: {
    userCount: number;
    itemCount: number;
    interactionCount: number;
    trainingDurationMs: number;
    loss?: number;
    ndcgScore?: number;
    precisionAt10?: number;
  };
  performanceMetrics: {
    avgLatencyMs: number;
    p95LatencyMs: number;
    cacheHitRatio: number;
    ctr: number;
  };
  createdAt: string;
  deployedAt?: string;
}

export interface Experiment {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: ExperimentStatus;
  algorithmA: string;
  algorithmB: string;
  trafficSplit: number; // e.g. 0.5 (50% A, 50% B)
  metrics: string[]; // ['ctr', 'conversion_rate', 'aov', 'ndcg']
  stats?: {
    variantA: { impressions: number; clicks: number; conversions: number; ctr: number; cvr: number; revenue: number };
    variantB: { impressions: number; clicks: number; conversions: number; ctr: number; cvr: number; revenue: number };
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExperimentAssignment {
  id: string;
  experimentId: string;
  userId: string;
  variant: 'A' | 'B';
  assignedAt: string;
}

export interface RecommendationCache {
  id: string;
  organizationId: string;
  contextHash: string;
  result: any;
  expiresAt: string;
  createdAt: string;
}

export interface RecommendationAnalytics {
  id: string;
  organizationId: string;
  date: string;
  totalRequests: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  conversionRate: number;
  revenue: number;
  aov: number;
  engagementScore: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  cacheHitRatio: number;
  diversityScore: number;
  noveltyScore: number;
  algorithmMetrics: Record<string, { ctr: number; conversions: number; avgLatency: number }>;
  categoryAffinities: Record<string, number>;
}

export interface BatchJob {
  id: string;
  type: 'generate-item-embeddings' | 'generate-user-embeddings' | 'daily-recommendations' | 'popularity-update';
  organizationId: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  progress: number; // 0 - 100
  total: number;
  processed: number;
  failedCount: number;
  logs: string[];
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface Website {
  id: string; // e.g. 'site_abc123'
  organizationId: string;
  name: string;
  domain: string;
  platform: 'shopify' | 'woocommerce' | 'wordpress' | 'custom' | 'webflow' | 'magento' | 'bigcommerce';
  apiKey: string;
  status: 'CONNECTED' | 'PENDING' | 'INACTIVE';
  lastPingAt?: string;
  totalEventsReceived: number;
  config: {
    autoTrackPageViews: boolean;
    autoTrackClicks: boolean;
    autoTrackAddToCart: boolean;
    autoTrackPurchases: boolean;
    widgetEnabled: boolean;
    widgetTheme: 'modern' | 'minimal' | 'dark' | 'cards' | 'carousel';
    targetSelector: string;
    defaultLimit: number;
    primaryColor: string;
    showPrice: boolean;
    showRating: boolean;
    showExplanationBadge: boolean;
    customCss?: string;
  };
  createdAt: string;
}

export interface GuestProfile {
  visitorId: string;
  organizationId: string;
  siteId?: string;
  sessionIds: string[];
  recentItemIds: string[];
  recentCategories: string[];
  affinities: Record<string, number>;
  lastSeenAt: string;
  createdAt: string;
}

export type SubscriptionTier = 'FREE' | 'BASIC' | 'STANDARD' | 'PREMIUM';
export type SubscriptionStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'TRIAL' | 'EXPIRED' | 'CANCELLED';

export interface Subscription {
  id: string;
  organizationId: string;
  userId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  monthlyQuota: number;
  usedQuota: number;
  maxWebsites: number;
  pricePerMonth: number;
  currency: string;
  startedAt: string;
  expiresAt: string;
  updatedAt: string;
  lastPaymentId?: string;
}

export type PaymentMethodType = 'BANK_TRANSFER' | 'EASYPAISA' | 'JAZZCASH' | 'CRYPTO_USDT' | 'INVOICE';
export type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ManualPayment {
  id: string;
  organizationId: string;
  userId: string;
  userEmail: string;
  userName: string;
  tier: SubscriptionTier;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethodType;
  transactionReference: string;
  senderAccountName?: string;
  senderAccountNumber?: string;
  receiptUrl?: string;
  receiptNotes?: string;
  status: PaymentStatus;
  adminReviewNotes?: string;
  reviewedByAdminId?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VisitorSession {
  id: string;
  visitorId: string;
  userId?: string;
  userType: 'CUSTOMER' | 'GUEST';
  customerName?: string;
  customerEmail?: string;
  device: 'desktop' | 'mobile' | 'tablet';
  browser: string;
  location: string;
  source: 'Direct' | 'Google Search' | 'Instagram' | 'Email' | 'Referral';
  pagesViewed: number;
  itemsViewedCount: number;
  itemsViewed: string[];
  addedToCartCount: number;
  purchasedCount: number;
  spentAmount: number;
  dwellTimeSeconds: number;
  startedAt: string;
  lastActiveAt: string;
  isLive: boolean;
}

export interface ProductWatchAnalytics {
  itemId: string;
  title: string;
  category: string;
  imageUrl: string;
  price: number;
  totalViews: number;
  uniqueWatchers: number;
  cartAdditions: number;
  purchases: number;
  viewToCartRate: number;
  viewToPurchaseRate: number;
  avgDwellTimeSeconds: number;
  activeLiveWatchers: number;
  inCartCount: number;
  trendingRank: number;
  momentumPercentage: number;
  lastViewedAt: string;
}

export interface ShopTrafficAnalytics {
  organizationId: string;
  totalVisits: number;
  uniqueVisitors: number;
  registeredCustomerVisits: number;
  guestVisits: number;
  activeLiveVisitors: number;
  totalProductViews: number;
  avgDwellTimePerProduct: number;
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  trafficSources: {
    source: string;
    visitors: number;
    percentage: number;
  }[];
  timeline: {
    timestamp: string;
    visits: number;
    uniqueVisitors: number;
    productViews: number;
    cartAdditions: number;
  }[];
  recentSessions: VisitorSession[];
  topWatchedProducts: ProductWatchAnalytics[];
  allProductEngagement: ProductWatchAnalytics[];
}

