import {
  Organization,
  User,
  UserProfile,
  Item,
  RecommendationResponse,
  Experiment,
  BatchJob,
  Website,
  PricingPlan
} from '../types';

export const FALLBACK_ORGANIZATIONS: Organization[] = [
  {
    id: 'org_ecommerce',
    name: 'Aura Lifestyle & Tech',
    slug: 'aura-ecommerce',
    domain: 'store.auralifestyle.io',
    industry: 'ecommerce',
    status: 'ACTIVE' as any,
    config: {
      cfWeight: 0.7,
      cbWeight: 0.3,
      popularityBoost: 0.1,
      timeDecayHalfLifeDays: 7,
      minInteractionThreshold: 3,
      cacheTtlSeconds: 300,
      activeExperimentId: 'exp_hybrid_vs_deep_cf'
    },
    createdAt: '2026-01-10T00:00:00.000Z'
  },
  {
    id: 'org_recruitment',
    name: 'TalentGrid Global',
    slug: 'talentgrid',
    domain: 'jobs.talentgrid.ai',
    industry: 'recruitment',
    status: 'ACTIVE' as any,
    config: {
      cfWeight: 0.5,
      cbWeight: 0.5,
      popularityBoost: 0.05,
      timeDecayHalfLifeDays: 14,
      minInteractionThreshold: 2,
      cacheTtlSeconds: 600
    },
    createdAt: '2026-01-15T00:00:00.000Z'
  },
  {
    id: 'org_education',
    name: 'LearnSphere Academy',
    slug: 'learnsphere',
    domain: 'learnsphere.io',
    industry: 'education',
    status: 'ACTIVE' as any,
    config: {
      cfWeight: 0.6,
      cbWeight: 0.4,
      popularityBoost: 0.15,
      timeDecayHalfLifeDays: 30,
      minInteractionThreshold: 1,
      cacheTtlSeconds: 300
    },
    createdAt: '2026-02-01T00:00:00.000Z'
  }
];

export const FALLBACK_USERS: User[] = [
  {
    id: 'user_alex_dev',
    organizationId: 'org_ecommerce',
    externalId: 'ext_alex_992',
    name: 'Alex Vance',
    email: 'alex.vance@techcorp.io',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    attributes: {
      segment: 'developer',
      country: 'US',
      devicePreference: 'desktop',
      status: 'ACTIVE'
    },
    createdAt: '2026-01-12T00:00:00.000Z'
  },
  {
    id: 'user_sarah_design',
    organizationId: 'org_ecommerce',
    externalId: 'ext_sarah_412',
    name: 'Sarah Jenkins',
    email: 'sarah.j@designstudio.co',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    attributes: {
      segment: 'creator',
      country: 'UK',
      devicePreference: 'desktop',
      status: 'ACTIVE'
    },
    createdAt: '2026-01-14T00:00:00.000Z'
  },
  {
    id: 'user_marcus_cto',
    organizationId: 'org_ecommerce',
    externalId: 'ext_marcus_883',
    name: 'Marcus Brody',
    email: 'marcus.brody@enterprise.com',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    attributes: {
      segment: 'executive',
      country: 'DE',
      devicePreference: 'mobile',
      status: 'ACTIVE'
    },
    createdAt: '2026-01-20T00:00:00.000Z'
  }
];

export const FALLBACK_ITEMS: Item[] = [
  {
    id: 'prod_sony_xm5',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry leading noise canceling with Auto NC Optimizer, 30hr battery life, crystal clear hands-free calling, multipoint connection.',
    category: 'Tech & Gadgets',
    subcategory: 'Audio',
    tags: ['headphones', 'noise-canceling', 'wireless', 'bluetooth', 'sony', 'premium-audio', 'commute'],
    price: 349.99,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Sony', originalPrice: 399.99, inStock: true, color: 'Black', batteryHours: 30 },
    popularityScore: 0.98,
    viewCount: 2450,
    clickCount: 1120,
    purchaseCount: 310,
    ratingCount: 1254,
    averageRating: 4.9,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_canon_r7',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Canon EOS R7 Mirrorless Camera',
    description: '32.5 MP APS-C CMOS sensor, Dual Pixel CMOS AF II, up to 30 fps continuous shooting, 4K60p video, 5-axis in-body image stabilization.',
    category: 'Cameras & Photography',
    subcategory: 'Cameras',
    tags: ['camera', 'canon', 'mirrorless', 'photography', '4k', 'video', 'professional'],
    price: 1499.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Canon', sensor: '32.5MP APS-C', lensMount: 'RF', inStock: true },
    popularityScore: 0.95,
    viewCount: 1890,
    clickCount: 840,
    purchaseCount: 120,
    ratingCount: 2154,
    averageRating: 4.9,
    createdAt: '2026-01-05T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_apple_watch9',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Apple Watch Series 9 GPS 45mm',
    description: 'Powerful S9 SiP chip, magical Double Tap gesture, brighter display, on-device Siri, and comprehensive health monitoring.',
    category: 'Wearables',
    subcategory: 'Smartwatches',
    tags: ['smartwatch', 'apple', 'watch-series-9', 'fitness', 'health', 'heart-rate', 'wearables'],
    price: 429.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Apple', originalPrice: 469.00, size: '45mm', connectivity: 'GPS', inStock: true },
    popularityScore: 0.96,
    viewCount: 3100,
    clickCount: 1450,
    purchaseCount: 430,
    ratingCount: 3324,
    averageRating: 4.8,
    createdAt: '2026-01-08T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_nike_pegasus40',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Nike Air Zoom Pegasus 40 Running Shoes',
    description: 'A springy ride for every run, Nike React technology with two Zoom Air units gives you an energized bounce at toe-off.',
    category: 'Travel Essentials',
    subcategory: 'Footwear',
    tags: ['shoes', 'running', 'nike', 'pegasus', 'fitness', 'sports', 'marathon'],
    price: 129.99,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Nike', originalPrice: 159.99, size: '10.5 US', inStock: true },
    popularityScore: 0.92,
    viewCount: 1720,
    clickCount: 780,
    purchaseCount: 290,
    ratingCount: 1876,
    averageRating: 4.7,
    createdAt: '2026-01-11T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_kindle_paperwhite',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Kindle Paperwhite 16GB (6.8" Display)',
    description: 'Now with a 6.8" glare-free display, thinner borders, adjustable warm light, up to 10 weeks of battery life, and 20% faster page turns.',
    category: 'Books',
    subcategory: 'E-Readers',
    tags: ['kindle', 'ebook', 'reader', 'books', 'amazon', 'paperwhite', 'waterproof'],
    price: 139.99,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Amazon', originalPrice: 169.99, storage: '16GB', waterproof: 'IPX8', inStock: true },
    popularityScore: 0.94,
    viewCount: 2200,
    clickCount: 990,
    purchaseCount: 510,
    ratingCount: 4220,
    averageRating: 4.9,
    createdAt: '2026-01-14T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_bose_qc45',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Bose QuietComfort 45',
    description: 'The perfect balance of quiet, comfort, and sound. TriPort acoustic architecture and volume-optimized Active EQ for high-fidelity audio.',
    category: 'Tech & Gadgets',
    subcategory: 'Audio',
    tags: ['headphones', 'bose', 'quietcomfort', 'noise-canceling', 'bluetooth'],
    price: 329.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Bose', originalPrice: 349.00, batteryHours: 24, inStock: true },
    popularityScore: 0.91,
    viewCount: 1450,
    clickCount: 620,
    purchaseCount: 180,
    ratingCount: 980,
    averageRating: 4.8,
    createdAt: '2026-01-16T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_sennheiser_m4',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Sennheiser Momentum 4 Wireless',
    description: 'Audiophile-inspired 42mm transducer system, next-generation Adaptive Noise Cancellation, and outstanding 60-hour battery life.',
    category: 'Tech & Gadgets',
    subcategory: 'Audio',
    tags: ['headphones', 'sennheiser', 'audiophile', 'bluetooth', 'momentum'],
    price: 379.95,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Sennheiser', batteryHours: 60, codec: 'aptX Adaptive', inStock: true },
    popularityScore: 0.89,
    viewCount: 1180,
    clickCount: 510,
    purchaseCount: 140,
    ratingCount: 640,
    averageRating: 4.7,
    createdAt: '2026-01-18T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_jbl_live660',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'JBL Live 660NC Wireless Over-Ear',
    description: 'Signature JBL Pure Bass sound, Adaptive Noise Cancelling with Ambient Aware, hands-free voice assistant integration.',
    category: 'Tech & Gadgets',
    subcategory: 'Audio',
    tags: ['headphones', 'jbl', 'bass', 'wireless', 'noise-canceling'],
    price: 199.95,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'JBL', batteryHours: 50, fastCharge: true, inStock: true },
    popularityScore: 0.86,
    viewCount: 1540,
    clickCount: 680,
    purchaseCount: 220,
    ratingCount: 1120,
    averageRating: 4.6,
    createdAt: '2026-01-20T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_audiotechnica_m50x',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Audio-Technica ATH-M50x Professional Studio Monitor',
    description: 'Critically acclaimed sonic performance praised by top audio engineers and pro audio reviewers worldwide with 45mm large-aperture drivers.',
    category: 'Tech & Gadgets',
    subcategory: 'Audio',
    tags: ['headphones', 'audio-technica', 'studio', 'monitoring', 'wired'],
    price: 149.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Audio-Technica', driverSize: '45mm', collapsible: true, inStock: true },
    popularityScore: 0.95,
    viewCount: 3800,
    clickCount: 1920,
    purchaseCount: 780,
    ratingCount: 3450,
    averageRating: 4.9,
    createdAt: '2026-01-22T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_bang_olufsen_h95',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Bang & Olufsen Beoplay H95 Luxury ANC',
    description: 'Mastercrafted luxury over-ear headphones made with titanium drivers, lambskin ear cushions, memory foam, and precision aluminum dials.',
    category: 'Tech & Gadgets',
    subcategory: 'Audio',
    tags: ['headphones', 'bang-olufsen', 'luxury', 'titanium', 'anc', 'h95'],
    price: 799.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Bang & Olufsen', material: 'Titanium & Lambskin', batteryHours: 38, inStock: true },
    popularityScore: 0.90,
    viewCount: 890,
    clickCount: 390,
    purchaseCount: 45,
    ratingCount: 210,
    averageRating: 4.9,
    createdAt: '2026-01-25T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_02',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Apple MacBook Pro 16" M3 Max (36GB RAM, 1TB SSD)',
    description: 'Blazing fast Apple silicon workstation for machine learning, 3D rendering, and software engineering. Liquid Retina XDR display.',
    category: 'Tech & Gadgets',
    subcategory: 'Computers',
    tags: ['laptop', 'apple', 'm3-max', 'workstation', 'developer', 'coding', 'productivity'],
    price: 3499.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Apple', inStock: true, chip: 'M3 Max', ram: '36GB' },
    popularityScore: 0.89,
    viewCount: 1850,
    clickCount: 820,
    purchaseCount: 64,
    ratingCount: 52,
    averageRating: 4.9,
    createdAt: '2026-01-12T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_03',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Keychron Q1 Pro Wireless Custom Mechanical Keyboard',
    description: 'Full aluminum CNC machined body, QMK/VIA programmable, hot-swappable switches, PBT keycaps, Bluetooth 5.1.',
    category: 'Tech & Gadgets',
    subcategory: 'Peripherals',
    tags: ['keyboard', 'mechanical', 'custom', 'desk-setup', 'ergonomic', 'developer', 'peripherals'],
    price: 199.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Keychron', switchType: 'Banana Tactile', wireless: true },
    popularityScore: 0.82,
    viewCount: 940,
    clickCount: 420,
    purchaseCount: 98,
    ratingCount: 61,
    averageRating: 4.7,
    createdAt: '2026-01-13T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_08',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'Peak Design Everyday Backpack 30L v2',
    description: 'Award-winning weatherproof expandable everyday and camera backpack with dual side access, MagLatch closure, flexfold dividers.',
    category: 'Travel Essentials',
    subcategory: 'Bags',
    tags: ['backpack', 'travel', 'camera-gear', 'peak-design', 'laptop-bag', 'waterproof', 'everyday'],
    price: 299.95,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'Peak Design', capacity: '30L', material: '100% Recycled 400D Canvas' },
    popularityScore: 0.75,
    viewCount: 620,
    clickCount: 280,
    purchaseCount: 65,
    ratingCount: 48,
    averageRating: 4.7,
    createdAt: '2026-01-15T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_onestop_f5_h4',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'OneStopCar F5 LED Headlights (H4 High/Low Beam 20,000LM 6000K)',
    description: 'Super bright 6000K pure white CSP chips with copper heat pipe cooling. High-penetration cutoff beam tailored for Corolla, Civic, City & Alto.',
    category: 'Automotive & Car LED',
    subcategory: 'LED Headlights',
    tags: ['car-led', 'headlight', 'h4', 'onestopcar', 'automotive', 'bulb', 'lighting'],
    price: 34.99,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'OneStopCar', fitment: 'H4 (9003/HB2)', wattage: '110W', lumen: '20,000LM', colorTemp: '6000K Pure White' },
    popularityScore: 0.97,
    viewCount: 3120,
    clickCount: 1420,
    purchaseCount: 430,
    ratingCount: 320,
    averageRating: 4.9,
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_onestop_k5c_h7',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'OneStopCar K5C Plus 140W Canbus LED Headlights (H7 Turbo)',
    description: 'Heavy duty 140W Canbus error-free turbo LED headlights with dual copper tube thermals. 1:1 halogen beam pattern with anti-glare shield.',
    category: 'Automotive & Car LED',
    subcategory: 'LED Headlights',
    tags: ['car-led', 'h7', 'canbus', 'onestopcar', 'headlight', 'turbo'],
    price: 49.99,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'OneStopCar', fitment: 'H7', wattage: '140W Canbus', cooling: 'Silent Turbo Fan', colorTemp: '6000K' },
    popularityScore: 0.95,
    viewCount: 2840,
    clickCount: 1210,
    purchaseCount: 380,
    ratingCount: 245,
    averageRating: 4.9,
    createdAt: '2026-02-03T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_onestop_biled_fog',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'OneStopCar 3-Inch Bi-LED Laser Projector Fog Lamps (Dual White/Yellow)',
    description: 'Dual color 3000K golden yellow for dense rain/fog penetration and 6000K diamond white highway high beam projector lens.',
    category: 'Automotive & Car LED',
    subcategory: 'Fog Lights',
    tags: ['fog-lights', 'laser', 'biled', 'onestopcar', 'projector', 'all-weather'],
    price: 65.00,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'OneStopCar', lensSize: '3.0 Inch', waterproof: 'IP68', dualBeam: true },
    popularityScore: 0.93,
    viewCount: 1980,
    clickCount: 890,
    purchaseCount: 240,
    ratingCount: 180,
    averageRating: 4.8,
    createdAt: '2026-02-05T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prod_onestop_9005_hb3',
    organizationId: 'org_ecommerce',
    itemTypeId: 'type_product',
    title: 'OneStopCar 9005 / HB3 Ultra Long Distance Focused High Beam LEDs',
    description: 'Aircraft grade 6063 aluminum housing with focused optical matrix. Delivers intense 400m highway illumination without scattered glare.',
    category: 'Automotive & Car LED',
    subcategory: 'LED Headlights',
    tags: ['9005', 'hb3', 'high-beam', 'onestopcar', 'automotive', 'led'],
    price: 39.50,
    currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=600&auto=format&fit=crop&q=80',
    attributes: { brand: 'OneStopCar', fitment: '9005/HB3', beamThrow: '400+ Meters', wattage: '120W' },
    popularityScore: 0.91,
    viewCount: 1650,
    clickCount: 710,
    purchaseCount: 190,
    ratingCount: 140,
    averageRating: 4.8,
    createdAt: '2026-02-08T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  }
];

export const FALLBACK_WEBSITES: Website[] = [
  {
    id: 'site_aura_store',
    organizationId: 'org_ecommerce',
    name: 'Aura Lifestyle Flagship Store',
    domain: 'store.auralifestyle.io',
    platform: 'shopify',
    status: 'CONNECTED',
    apiKey: 'vy_live_99a8b7c6d5e4f3a2b1c0d9e8',
    totalEventsReceived: 68420,
    lastPingAt: new Date().toISOString(),
    config: {
      autoTrackPageViews: true,
      autoTrackClicks: true,
      autoTrackAddToCart: true,
      autoTrackPurchases: true,
      widgetEnabled: true,
      widgetTheme: 'modern',
      targetSelector: '#recommended-products',
      defaultLimit: 6,
      primaryColor: '#2563EB',
      showPrice: true,
      showRating: true,
      showExplanationBadge: true
    },
    createdAt: '2026-01-10T00:00:00.000Z'
  },
  {
    id: 'site_nordic_apparel',
    organizationId: 'org_ecommerce',
    name: 'Nordic Apparel Co.',
    domain: 'nordicapparel.shop',
    platform: 'woocommerce',
    status: 'CONNECTED',
    apiKey: 'vy_live_44f3e2d1c0b9a8f7e6d5c4b3',
    totalEventsReceived: 34190,
    lastPingAt: new Date().toISOString(),
    config: {
      autoTrackPageViews: true,
      autoTrackClicks: true,
      autoTrackAddToCart: true,
      autoTrackPurchases: true,
      widgetEnabled: true,
      widgetTheme: 'minimal',
      targetSelector: '.product-recommendations',
      defaultLimit: 6,
      primaryColor: '#2563EB',
      showPrice: true,
      showRating: true,
      showExplanationBadge: true
    },
    createdAt: '2026-02-05T00:00:00.000Z'
  }
];

export const FALLBACK_EXPERIMENTS: Experiment[] = [
  {
    id: 'exp_hybrid_vs_deep_cf',
    organizationId: 'org_ecommerce',
    name: 'Two-Tower Deep Vector ANN vs Rule-Based Baseline',
    description: 'Testing 1536-dim multi-modal cosine similarity against legacy popular items ranking on home storefront carousel.',
    status: 'ACTIVE',
    algorithmA: 'model_popularity_baseline',
    algorithmB: 'model_two_tower_vector',
    trafficSplit: 50,
    metrics: ['click_through_rate', 'conversion_rate', 'average_order_value'],
    stats: {
      variantA: { impressions: 14200, clicks: 412, conversions: 89, ctr: 2.9, cvr: 0.63, revenue: 14200 },
      variantB: { impressions: 14180, clicks: 588, conversions: 124, ctr: 4.15, cvr: 0.87, revenue: 21800 }
    },
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  }
];

export const FALLBACK_BATCH_JOBS: BatchJob[] = [
  {
    id: 'job_vector_sync_daily',
    organizationId: 'org_ecommerce',
    type: 'generate-item-embeddings',
    status: 'COMPLETED',
    progress: 100,
    total: 48,
    processed: 48,
    failedCount: 0,
    logs: ['Initialized vector pipeline', 'Generated 1536-dim embeddings', 'Uploaded to vector index', 'Job completed in 1.8m'],
    startedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 1.8).toISOString()
  },
  {
    id: 'job_collaborative_matrix_train',
    organizationId: 'org_ecommerce',
    type: 'daily-recommendations',
    status: 'COMPLETED',
    progress: 100,
    total: 48,
    processed: 48,
    failedCount: 0,
    logs: ['Ingested 1.2M user events', 'Factorized sparse interaction matrix', 'Cached top 10 candidates per user', 'Job completed'],
    startedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 5.7).toISOString()
  }
];

export function buildFallbackRecommendations(
  items: Item[],
  categoryInterests: string[] = []
): {
  personalized: RecommendationResponse;
  popular: RecommendationResponse;
  trending: RecommendationResponse;
  recent: RecommendationResponse;
} {
  // Sort items based on interest or popularity
  const scoredItems = items.map(item => {
    let score = item.popularityScore || 0.7;
    if (categoryInterests.some(cat => cat.toLowerCase() === item.category.toLowerCase())) {
      score += 0.25;
    }
    return {
      item,
      score: Math.min(0.99, score),
      scoreBreakdown: {
        collaborativeFiltering: 0.85,
        contentSimilarity: categoryInterests.some(c => c.toLowerCase() === item.category.toLowerCase()) ? 0.95 : 0.65,
        popularityBoost: (item.popularityScore || 0.5) * 0.2,
        diversityPenalty: 0.05
      },
      explanation: categoryInterests.some(c => c.toLowerCase() === item.category.toLowerCase())
        ? `Boosted by recent live interest in ${item.category} (Cosine Sim: 0.94)`
        : `Recommended based on top trending developer purchases in this catalog.`
    };
  }).sort((a, b) => b.score - a.score);

  const formatRec = (strategyName: string, list: typeof scoredItems): RecommendationResponse => ({
    total: list.length,
    strategy: strategyName,
    cached: true,
    latencyMs: 18,
    recommendations: list.map((s, index) => ({
      id: `rec_${s.item.id}_${index}`,
      item: s.item,
      score: s.score,
      rank: index + 1,
      strategy: strategyName,
      breakdown: {
        cfScore: s.scoreBreakdown.collaborativeFiltering,
        cbScore: s.scoreBreakdown.contentSimilarity,
        popScore: s.scoreBreakdown.popularityBoost,
        contextModifier: 1.0,
        cfWeighted: s.scoreBreakdown.collaborativeFiltering * 0.4,
        cbWeighted: s.scoreBreakdown.contentSimilarity * 0.4,
        popWeighted: s.scoreBreakdown.popularityBoost * 0.2
      }
    }))
  });

  const popularList = [...scoredItems].sort((a, b) => (b.item.popularityScore || 0) - (a.item.popularityScore || 0));
  const trendingList = [...scoredItems].sort((a, b) => (b.item.viewCount || 0) - (a.item.viewCount || 0));

  return {
    personalized: formatRec('HYBRID_TWO_TOWER', scoredItems),
    popular: formatRec('POPULARITY_DECAY', popularList),
    trending: formatRec('REALTIME_STREAM_VELOCITY', trendingList),
    recent: formatRec('SESSION_RECENCY_WEIGHTED', scoredItems.slice(0, 6))
  };
}
