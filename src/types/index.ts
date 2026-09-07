export type Industry = 'ecommerce' | 'recruitment' | 'education' | 'content' | 'automotive' | 'services';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  domain: string;
  industry: Industry;
  status: 'ACTIVE' | 'TRIAL' | 'SUSPENDED';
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
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  item: Item;
  quantity: number;
  selectedOption?: string;
  addedAt: string;
}

export interface Order {
  id: string;
  organizationId: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  shipping: number;
  total: number;
  customer: {
    name: string;
    email: string;
    address: string;
    city: string;
    state?: string;
    zip: string;
    country: string;
  };
  paymentMethod: 'card' | 'apple_pay' | 'google_pay' | 'crypto';
  paymentDetails?: {
    last4: string;
    brand: string;
    transactionHash?: string;
  };
  status: 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  trackingNumber: string;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  scopes: string[];
  rpmLimit: number;
  status: 'ACTIVE' | 'REVOKED';
  createdAt: string;
  lastUsedAt?: string;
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
  affinities: Record<string, number>;
  embeddings?: number[];
  interactionCount: number;
  lastInteractionAt: string;
  updatedAt: string;
}

export interface RecommendationItem {
  id: string;
  item: Item;
  score: number;
  rank: number;
  strategy: string;
  experimentId?: string;
  variant?: string;
  recentActivityBoost?: boolean;
  breakdown?: {
    cfScore: number;
    cbScore: number;
    popScore: number;
    contextModifier: number;
    recentActivityScore?: number;
    cfWeighted?: number;
    cbWeighted?: number;
    popWeighted?: number;
    activityWeighted?: number;
  };
}

export interface RecommendationResponse {
  recommendations: RecommendationItem[];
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

export interface Experiment {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  algorithmA: string;
  algorithmB: string;
  trafficSplit: number;
  metrics: string[];
  stats?: {
    variantA: { impressions: number; clicks: number; conversions: number; ctr: number; cvr: number; revenue: number };
    variantB: { impressions: number; clicks: number; conversions: number; ctr: number; cvr: number; revenue: number };
  };
  createdAt: string;
  updatedAt: string;
}

export interface BatchJob {
  id: string;
  type: 'generate-item-embeddings' | 'generate-user-embeddings' | 'daily-recommendations' | 'popularity-update';
  organizationId: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  progress: number;
  total: number;
  processed: number;
  failedCount: number;
  logs: string[];
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface Review {
  id: string;
  itemId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  verifiedBuyer: boolean;
  sentiment: 'positive' | 'neutral' | 'constructive';
  helpfulCount: number;
  createdAt: string;
}

export interface FilterOptions {
  category: string;
  searchQuery: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  selectedTags: string[];
  sortBy: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'popularity';
}

export interface AuthSession {
  user: User;
  profile?: UserProfile;
  token: string;
  role: 'Admin' | 'Customer';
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

export interface PricingPlan {
  tier: SubscriptionTier;
  name: string;
  price: number;
  billingPeriod: string;
  description: string;
  features: string[];
  highlight?: boolean;
  popular?: boolean;
  quotaLimit: number;
  websiteLimit: number;
  allowVectorANN: boolean;
  allowABTesting: boolean;
  allowCustomPipelines: boolean;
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



