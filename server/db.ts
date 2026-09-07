import {
  Organization,
  OrganizationStatus,
  ItemType,
  Item,
  User,
  UserProfile,
  Event,
  UserItemInteraction,
  InteractionType,
  Recommendation,
  RecommendationModel,
  ModelStatus,
  Experiment,
  ExperimentStatus,
  ExperimentAssignment,
  RecommendationCache,
  RecommendationAnalytics,
  BatchJob,
  Website,
  GuestProfile,
  Subscription,
  ManualPayment,
  SubscriptionTier,
  SubscriptionStatus,
  VisitorSession
} from './types';
import { generateDeterministicEmbedding } from './algorithms/vector';
import { computeUserVectorFromInteractions } from './algorithms/contentBased';

export class Database {
  organizations: Map<string, Organization> = new Map();
  itemTypes: Map<string, ItemType> = new Map();
  items: Map<string, Item> = new Map();
  users: Map<string, User> = new Map();
  userProfiles: Map<string, UserProfile> = new Map();
  events: Event[] = [];
  interactions: UserItemInteraction[] = [];
  recommendations: Recommendation[] = [];
  models: RecommendationModel[] = [];
  experiments: Map<string, Experiment> = new Map();
  experimentAssignments: Map<string, ExperimentAssignment> = new Map();
  cache: Map<string, RecommendationCache> = new Map();
  analytics: RecommendationAnalytics[] = [];
  batchJobs: BatchJob[] = [];
  orders: Map<string, any> = new Map();
  apiKeys: Map<string, any> = new Map();
  reviews: Map<string, any[]> = new Map(); // itemId -> reviews array
  websites: Map<string, Website> = new Map();
  guestProfiles: Map<string, GuestProfile> = new Map();
  subscriptions: Map<string, Subscription> = new Map(); // orgId or userId -> Subscription
  manualPayments: Map<string, ManualPayment> = new Map(); // paymentId -> ManualPayment
  visitorSessions: Map<string, VisitorSession> = new Map(); // sessionId -> VisitorSession


  constructor() {
    this.seed();
  }

  seed() {
    // 1. ORGANIZATIONS
    const orgs: Organization[] = [
      {
        id: 'org_ecommerce',
        name: 'Aura Lifestyle & Tech',
        slug: 'aura-ecommerce',
        domain: 'store.auralifestyle.io',
        industry: 'ecommerce',
        status: OrganizationStatus.ACTIVE,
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
        status: OrganizationStatus.ACTIVE,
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
        status: OrganizationStatus.ACTIVE,
        config: {
          cfWeight: 0.6,
          cbWeight: 0.4,
          popularityBoost: 0.15,
          timeDecayHalfLifeDays: 30,
          minInteractionThreshold: 1,
          cacheTtlSeconds: 300
        },
        createdAt: '2026-02-01T00:00:00.000Z'
      },
      {
        id: 'org_content',
        name: 'StreamVibe Media',
        slug: 'streamvibe',
        domain: 'streamvibe.net',
        industry: 'content',
        status: OrganizationStatus.ACTIVE,
        config: {
          cfWeight: 0.65,
          cbWeight: 0.35,
          popularityBoost: 0.2,
          timeDecayHalfLifeDays: 5,
          minInteractionThreshold: 4,
          cacheTtlSeconds: 120
        },
        createdAt: '2026-02-10T00:00:00.000Z'
      },
      {
        id: 'org_automotive',
        name: 'Apex Motors Exchange',
        slug: 'apex-motors',
        domain: 'apexmotors.com',
        industry: 'automotive',
        status: OrganizationStatus.ACTIVE,
        config: {
          cfWeight: 0.4,
          cbWeight: 0.6,
          popularityBoost: 0.1,
          timeDecayHalfLifeDays: 20,
          minInteractionThreshold: 1,
          cacheTtlSeconds: 900
        },
        createdAt: '2026-02-15T00:00:00.000Z'
      },
      {
        id: 'org_services',
        name: 'PrimePro Services',
        slug: 'primepro',
        domain: 'primepro.services',
        industry: 'services',
        status: OrganizationStatus.ACTIVE,
        config: {
          cfWeight: 0.55,
          cbWeight: 0.45,
          popularityBoost: 0.1,
          timeDecayHalfLifeDays: 10,
          minInteractionThreshold: 2,
          cacheTtlSeconds: 450
        },
        createdAt: '2026-02-20T00:00:00.000Z'
      }
    ];

    orgs.forEach(o => this.organizations.set(o.id, o));

    // 2. ITEM TYPES
    const types: ItemType[] = [
      {
        id: 'type_product',
        organizationId: 'org_ecommerce',
        name: 'product',
        label: 'Retail Product',
        attributeSchema: { brand: 'string', inStock: 'boolean', rating: 'number', sku: 'string' }
      },
      {
        id: 'type_job',
        organizationId: 'org_recruitment',
        name: 'job',
        label: 'Job Opportunity',
        attributeSchema: { company: 'string', location: 'string', remote: 'boolean', experienceLevel: 'string', salary: 'string' }
      },
      {
        id: 'type_course',
        organizationId: 'org_education',
        name: 'course',
        label: 'Online Course',
        attributeSchema: { instructor: 'string', durationHours: 'number', level: 'string', certificate: 'boolean' }
      },
      {
        id: 'type_article',
        organizationId: 'org_content',
        name: 'article',
        label: 'Streaming & Articles',
        attributeSchema: { author: 'string', readTimeMinutes: 'number', format: 'string', publisher: 'string' }
      },
      {
        id: 'type_vehicle',
        organizationId: 'org_automotive',
        name: 'vehicle',
        label: 'Automobile Listing',
        attributeSchema: { make: 'string', model: 'string', year: 'number', mileage: 'number', transmission: 'string', fuelType: 'string' }
      },
      {
        id: 'type_service',
        organizationId: 'org_services',
        name: 'service',
        label: 'Professional Service',
        attributeSchema: { provider: 'string', turnaroundTime: 'string', warranty: 'string', hourlyRate: 'number' }
      }
    ];

    types.forEach(t => this.itemTypes.set(t.id, t));

    // 3. ITEMS (Rich catalogue across all industries)
    const rawItems: Partial<Item>[] = [
      // E-COMMERCE PRODUCTS
      {
        id: 'prod_01',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
        description: 'Industry leading noise canceling with Auto NC Optimizer, 30hr battery life, crystal clear hands-free calling, multipoint connection.',
        category: 'Audio & Acoustics',
        tags: ['headphones', 'noise-canceling', 'wireless', 'bluetooth', 'sony', 'premium-audio', 'commute'],
        price: 399.99,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
        attributes: { brand: 'Sony', inStock: true, color: 'Silver', batteryHours: 30 },
        popularityScore: 0.94,
        viewCount: 1420,
        clickCount: 680,
        purchaseCount: 142,
        ratingCount: 89,
        averageRating: 4.8
      },
      {
        id: 'prod_02',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Apple MacBook Pro 16" M3 Max (36GB RAM, 1TB SSD)',
        description: 'Blazing fast Apple silicon workstation for machine learning, 3D rendering, and software engineering. Liquid Retina XDR display.',
        category: 'Computers & Workstations',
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
        averageRating: 4.9
      },
      {
        id: 'prod_03',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Keychron Q1 Pro Wireless Custom Mechanical Keyboard',
        description: 'Full aluminum CNC machined body, QMK/VIA programmable, hot-swappable switches, PBT keycaps, Bluetooth 5.1.',
        category: 'Desk & Peripherals',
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
        averageRating: 4.7
      },
      {
        id: 'prod_04',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Logitech MX Master 3S Ergonomic Wireless Mouse',
        description: 'Quiet clicks, 8K DPI any-surface tracking sensor, MagSpeed electromagnetic scrolling, USB-C fast charging.',
        category: 'Desk & Peripherals',
        tags: ['mouse', 'ergonomic', 'logitech', 'productivity', 'desk-setup', 'office', 'wireless'],
        price: 99.99,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
        attributes: { brand: 'Logitech', connectivity: 'Bolt & Bluetooth', dpi: 8000 },
        popularityScore: 0.91,
        viewCount: 1620,
        clickCount: 710,
        purchaseCount: 230,
        ratingCount: 140,
        averageRating: 4.8
      },
      {
        id: 'prod_05',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Herman Miller Aeron Ergonomic Task Chair',
        description: 'Iconic mesh design distributing weight evenly, PostureFit SL sacral support, fully adjustable arms, 12-year warranty.',
        category: 'Office & Furniture',
        tags: ['chair', 'ergonomic', 'herman-miller', 'office', 'posture', 'luxury', 'workspace'],
        price: 1495.00,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1580481077195-c3aef9cdbc7f?w=600&auto=format&fit=crop&q=80',
        attributes: { brand: 'Herman Miller', size: 'Size B', color: 'Mineral' },
        popularityScore: 0.78,
        viewCount: 880,
        clickCount: 310,
        purchaseCount: 38,
        ratingCount: 29,
        averageRating: 4.9
      },
      {
        id: 'prod_06',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Bose QuietComfort Ultra Earbuds with Spatial Audio',
        description: 'World-class noise cancellation, breakthrough spatialized audio for immersive listening, CustomTune sound calibration.',
        category: 'Audio & Acoustics',
        tags: ['earbuds', 'noise-canceling', 'bose', 'spatial-audio', 'commute', 'wireless', 'workout'],
        price: 299.00,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
        attributes: { brand: 'Bose', waterResistance: 'IPX4', batteryLife: '6h + 18h case' },
        popularityScore: 0.86,
        viewCount: 1100,
        clickCount: 490,
        purchaseCount: 115,
        ratingCount: 74,
        averageRating: 4.6
      },
      {
        id: 'prod_07',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Dell UltraSharp 32" 4K QD-OLED Curved Monitor',
        description: 'Incredible OLED contrast ratio 1.5M:1, 99% DCI-P3 color gamut, 140W USB-C Power Delivery hub with built-in KVM switch.',
        category: 'Computers & Workstations',
        tags: ['monitor', 'oled', '4k', 'dell', 'designer', 'workstation', 'desk-setup'],
        price: 1199.99,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
        attributes: { brand: 'Dell', refreshRate: '120Hz', panel: 'QD-OLED' },
        popularityScore: 0.81,
        viewCount: 790,
        clickCount: 350,
        purchaseCount: 44,
        ratingCount: 32,
        averageRating: 4.8
      },
      {
        id: 'prod_08',
        organizationId: 'org_ecommerce',
        itemTypeId: 'type_product',
        title: 'Peak Design Everyday Backpack 30L v2',
        description: 'Award-winning weatherproof expandable everyday and camera backpack with dual side access, MagLatch closure, flexfold dividers.',
        category: 'Travel & Bags',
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
        averageRating: 4.7
      },

      // RECRUITMENT JOB LISTINGS
      {
        id: 'job_01',
        organizationId: 'org_recruitment',
        itemTypeId: 'type_job',
        title: 'Senior Staff AI / ML Recommendation Engineer',
        description: 'Design and deploy large-scale deep ranking, two-tower embedding retrieval, and real-time streaming feature stores for 50M+ users.',
        category: 'Artificial Intelligence & Data',
        tags: ['python', 'pytorch', 'recsys', 'vector-search', 'mlops', 'distributed-systems', 'remote'],
        price: 245000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
        attributes: { company: 'Veyrivo Labs', location: 'San Francisco, CA / Remote', experienceLevel: 'Senior / Staff', salary: '$210k - $275k + Equity' },
        popularityScore: 0.95,
        viewCount: 2200,
        clickCount: 940,
        purchaseCount: 180, // applications
        ratingCount: 45,
        averageRating: 4.9
      },
      {
        id: 'job_02',
        organizationId: 'org_recruitment',
        itemTypeId: 'type_job',
        title: 'Principal Full Stack TypeScript Architect (Next.js / Node)',
        description: 'Architect mission-critical multi-tenant cloud platforms, distributed databases, high-performance UI systems, and edge APIs.',
        category: 'Software Engineering',
        tags: ['typescript', 'react', 'nextjs', 'nodejs', 'postgresql', 'architecture', 'full-stack'],
        price: 210000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80',
        attributes: { company: 'Nexus Cloud', location: 'New York, NY / Hybrid', experienceLevel: 'Principal', salary: '$190k - $240k' },
        popularityScore: 0.88,
        viewCount: 1650,
        clickCount: 680,
        purchaseCount: 120,
        ratingCount: 38,
        averageRating: 4.8
      },
      {
        id: 'job_03',
        organizationId: 'org_recruitment',
        itemTypeId: 'type_job',
        title: 'Senior DevOps / SRE Platform Engineer (Kubernetes, Terraform)',
        description: 'Automate multi-region AWS/GCP Kubernetes clusters, zero-downtime Canary deployments, telemetry, and high availability infra.',
        category: 'DevOps & Cloud Infrastructure',
        tags: ['kubernetes', 'terraform', 'aws', 'gcp', 'docker', 'ci-cd', 'observability'],
        price: 185000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
        attributes: { company: 'Orbit Scale', location: 'Austin, TX / Remote', experienceLevel: 'Senior', salary: '$170k - $205k' },
        popularityScore: 0.81,
        viewCount: 1210,
        clickCount: 460,
        purchaseCount: 88,
        ratingCount: 22,
        averageRating: 4.7
      },
      {
        id: 'job_04',
        organizationId: 'org_recruitment',
        itemTypeId: 'type_job',
        title: 'Product Design Lead (Design Systems & Enterprise UX)',
        description: 'Lead visual design tokens, complex data visualizers, developer tools UX, interaction micro-animations, and user research.',
        category: 'Design & Product',
        tags: ['figma', 'design-systems', 'ux-research', 'ui-design', 'data-viz', 'product-lead'],
        price: 175000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80',
        attributes: { company: 'Canopy UI', location: 'Seattle, WA / Remote', experienceLevel: 'Lead', salary: '$160k - $190k' },
        popularityScore: 0.79,
        viewCount: 1050,
        clickCount: 390,
        purchaseCount: 76,
        ratingCount: 19,
        averageRating: 4.8
      },

      // EDTECH COURSES
      {
        id: 'course_01',
        organizationId: 'org_education',
        itemTypeId: 'type_course',
        title: 'Production Recommendation Systems: Collaborative, Vector & Deep Ranking',
        description: 'Build enterprise recommendation engines from scratch with matrix factorization, two-tower embeddings, FAISS/pgvector, and real-time inference.',
        category: 'Data Science & Machine Learning',
        tags: ['machine-learning', 'recsys', 'embeddings', 'python', 'vector-database', 'algorithms', 'deep-learning'],
        price: 129.99,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
        attributes: { instructor: 'Dr. Elena Rostova', durationHours: 32, level: 'Advanced', certificate: true },
        popularityScore: 0.96,
        viewCount: 3100,
        clickCount: 1450,
        purchaseCount: 420,
        ratingCount: 280,
        averageRating: 4.9
      },
      {
        id: 'course_02',
        organizationId: 'org_education',
        itemTypeId: 'type_course',
        title: 'Full-Stack Next.js 14 & Distributed Systems Masterclass',
        description: 'Master server components, caching strategies, Redis queues, Tailwind v4, authentication, and zero-latency state machines.',
        category: 'Web Development & Software',
        tags: ['nextjs', 'react', 'typescript', 'tailwind', 'fullstack', 'database', 'frontend'],
        price: 89.99,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
        attributes: { instructor: 'Marcus Chen', durationHours: 24, level: 'Intermediate', certificate: true },
        popularityScore: 0.92,
        viewCount: 2600,
        clickCount: 1180,
        purchaseCount: 380,
        ratingCount: 195,
        averageRating: 4.8
      },
      {
        id: 'course_03',
        organizationId: 'org_education',
        itemTypeId: 'type_course',
        title: 'Modern Cloud Architecture & High-Scale Database Design',
        description: 'Deep dive into sharding, read replicas, event-driven microservices, Kafka streaming, and disaster recovery.',
        category: 'Cloud & DevOps',
        tags: ['cloud-architecture', 'databases', 'system-design', 'microservices', 'kafka', 'scalability'],
        price: 109.99,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
        attributes: { instructor: 'Sarah Al-Mansoor', durationHours: 28, level: 'Advanced', certificate: true },
        popularityScore: 0.85,
        viewCount: 1450,
        clickCount: 620,
        purchaseCount: 190,
        ratingCount: 110,
        averageRating: 4.7
      },

      // CONTENT & STREAMING ARTICLES
      {
        id: 'art_01',
        organizationId: 'org_content',
        itemTypeId: 'type_article',
        title: 'Inside the Next-Gen Recommendation Engines Powering Billion-Dollar Marketplaces',
        description: 'An architectural investigation into multi-stage candidate generation, approximate nearest neighbor indexing, and user lifetime value optimization.',
        category: 'AI & Engineering Insights',
        tags: ['recsys', 'vector-embeddings', 'engineering', 'machine-learning', 'algorithms', 'deep-dive'],
        price: 0,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
        attributes: { author: 'Kavita Sundaram', readTimeMinutes: 14, format: 'Technical Longform', publisher: 'TechChronicle' },
        popularityScore: 0.97,
        viewCount: 5200,
        clickCount: 2900,
        purchaseCount: 850, // bookmarks/shares
        ratingCount: 340,
        averageRating: 4.9
      },
      {
        id: 'art_02',
        organizationId: 'org_content',
        itemTypeId: 'type_article',
        title: 'The Art of Typographic Precision and Mathematical UI Balance',
        description: 'Why optical baseline ratios, harmonic modular scales, and dynamic negative space define timeless product experiences.',
        category: 'Product Design & UX',
        tags: ['design', 'typography', 'ui-ux', 'visual-craft', 'css', 'design-systems'],
        price: 0,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80',
        attributes: { author: 'Julian Vance', readTimeMinutes: 9, format: 'Design Essay', publisher: 'Form & Space' },
        popularityScore: 0.89,
        viewCount: 3400,
        clickCount: 1800,
        purchaseCount: 420,
        ratingCount: 180,
        averageRating: 4.8
      },

      // AUTOMOTIVE
      {
        id: 'veh_01',
        organizationId: 'org_automotive',
        itemTypeId: 'type_vehicle',
        title: '2025 Porsche Taycan Turbo S Cross Turismo',
        description: 'All-electric performance wagon with 938 hp launch control, adaptive air suspension, Performance Battery Plus, 800V architecture.',
        category: 'Electric Performance & Sports',
        tags: ['porsche', 'electric-vehicle', 'ev', 'sports-car', 'luxury', 'german-engineering', 'performance'],
        price: 215000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=600&auto=format&fit=crop&q=80',
        attributes: { make: 'Porsche', model: 'Taycan Turbo S', year: 2025, mileage: 1200, fuelType: 'Electric', horsepower: 938 },
        popularityScore: 0.93,
        viewCount: 2400,
        clickCount: 1100,
        purchaseCount: 15,
        ratingCount: 34,
        averageRating: 4.9
      },
      {
        id: 'veh_02',
        organizationId: 'org_automotive',
        itemTypeId: 'type_vehicle',
        title: '2024 Rivian R1T Dual-Motor Max Pack Adventure',
        description: 'All-terrain adventure electric pickup with 410 miles range, gear tunnel, quad-motor crawl capability, Camp Mode.',
        category: 'Electric Trucks & Adventure',
        tags: ['rivian', 'electric-truck', 'offroad', 'adventure', 'camping', 'ev', 'utility'],
        price: 89000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&auto=format&fit=crop&q=80',
        attributes: { make: 'Rivian', model: 'R1T Adventure', year: 2024, mileage: 4500, fuelType: 'Electric', rangeMiles: 410 },
        popularityScore: 0.88,
        viewCount: 1850,
        clickCount: 780,
        purchaseCount: 22,
        ratingCount: 41,
        averageRating: 4.8
      },

      // PROFESSIONAL SERVICES
      {
        id: 'serv_01',
        organizationId: 'org_services',
        itemTypeId: 'type_service',
        title: 'Enterprise AI Architecture & Vector Search Audit',
        description: 'Comprehensive 2-week architectural evaluation of embedding retrieval pipelines, latency bottlenecks, and LLM orchestration.',
        category: 'Technology Advisory & AI',
        tags: ['consulting', 'ai-audit', 'vector-search', 'cloud-architecture', 'performance-tuning', 'enterprise'],
        price: 15000,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
        attributes: { provider: 'Veyrivo Enterprise Advisory', turnaroundTime: '2 Weeks', hourlyRate: 350, warranty: '100% Satisfaction SLA' },
        popularityScore: 0.91,
        viewCount: 950,
        clickCount: 410,
        purchaseCount: 32,
        ratingCount: 24,
        averageRating: 5.0
      },
      {
        id: 'serv_02',
        organizationId: 'org_services',
        itemTypeId: 'type_service',
        title: 'Full Brand Identity & Design System Transformation',
        description: 'Complete UI component library in Figma & Tailwind, typography guidelines, accessibility audits, and design token pipelines.',
        category: 'Creative & Brand Strategy',
        tags: ['brand-design', 'design-systems', 'ui-ux', 'typography', 'figma', 'tokens'],
        price: 12500,
        currency: 'USD',
        imageUrl: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&auto=format&fit=crop&q=80',
        attributes: { provider: 'Atelier Studio', turnaroundTime: '4 Weeks', hourlyRate: 250, warranty: 'Revisions included' },
        popularityScore: 0.84,
        viewCount: 820,
        clickCount: 330,
        purchaseCount: 28,
        ratingCount: 20,
        averageRating: 4.8
      }
    ];

    // Compute embeddings for each item and insert
    rawItems.forEach(item => {
      const fullText = `${item.title} ${item.description} ${item.category} ${item.subcategory || ''}`;
      const embedding = generateDeterministicEmbedding(fullText, item.tags || []);
      const completeItem: Item = {
        id: item.id!,
        organizationId: item.organizationId!,
        itemTypeId: item.itemTypeId!,
        title: item.title!,
        description: item.description!,
        category: item.category!,
        subcategory: item.subcategory,
        tags: item.tags || [],
        price: item.price,
        currency: item.currency || 'USD',
        imageUrl: item.imageUrl,
        attributes: item.attributes || {},
        embedding,
        popularityScore: item.popularityScore || 0.5,
        viewCount: item.viewCount || 0,
        clickCount: item.clickCount || 0,
        purchaseCount: item.purchaseCount || 0,
        ratingCount: item.ratingCount || 0,
        averageRating: item.averageRating || 4.5,
        createdAt: '2026-02-01T12:00:00.000Z',
        updatedAt: '2026-02-20T12:00:00.000Z'
      };
      this.items.set(completeItem.id, completeItem);
    });

    // 4. USERS
    const seedUsers: { user: User; profile: UserProfile }[] = [
      {
        user: {
          id: 'user_alex_dev',
          organizationId: 'org_ecommerce',
          externalId: 'ext_alex_09',
          email: 'alex.chen@cybercore.io',
          name: 'Alex Chen',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
          attributes: { role: 'Lead Architect', loyaltyTier: 'Platinum', device: 'desktop' },
          createdAt: '2026-01-12T00:00:00.000Z'
        },
        profile: {
          id: 'prof_alex',
          userId: 'user_alex_dev',
          organizationId: 'org_ecommerce',
          preferences: {
            favoriteCategories: ['Computers & Workstations', 'Desk & Peripherals', 'Audio & Acoustics'],
            preferredTags: ['developer', 'coding', 'mechanical', 'noise-canceling', 'premium-audio', 'laptop'],
            preferredPriceRange: { min: 50, max: 4000 }
          },
          affinities: {
            'Computers & Workstations': 0.95,
            'Desk & Peripherals': 0.88,
            'Audio & Acoustics': 0.82,
            'Office & Furniture': 0.65
          },
          interactionCount: 18,
          lastInteractionAt: new Date(Date.now() - 3600000 * 2).toISOString(),
          updatedAt: new Date().toISOString()
        }
      },
      {
        user: {
          id: 'user_sophia_audiophile',
          organizationId: 'org_ecommerce',
          externalId: 'ext_sophia_88',
          email: 'sophia.taylor@studioacoustic.com',
          name: 'Sophia Taylor',
          avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
          attributes: { role: 'Sound Producer', loyaltyTier: 'Gold', device: 'mobile' },
          createdAt: '2026-01-15T00:00:00.000Z'
        },
        profile: {
          id: 'prof_sophia',
          userId: 'user_sophia_audiophile',
          organizationId: 'org_ecommerce',
          preferences: {
            favoriteCategories: ['Audio & Acoustics', 'Desk & Peripherals'],
            preferredTags: ['noise-canceling', 'spatial-audio', 'headphones', 'earbuds', 'bose', 'sony'],
            preferredPriceRange: { min: 100, max: 1000 }
          },
          affinities: {
            'Audio & Acoustics': 0.98,
            'Desk & Peripherals': 0.60
          },
          interactionCount: 14,
          lastInteractionAt: new Date(Date.now() - 3600000 * 6).toISOString(),
          updatedAt: new Date().toISOString()
        }
      },
      {
        user: {
          id: 'user_marcus_designer',
          organizationId: 'org_ecommerce',
          externalId: 'ext_marcus_11',
          email: 'marcus.vance@designgrid.co',
          name: 'Marcus Vance',
          avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
          attributes: { role: 'Creative Director', loyaltyTier: 'Silver', device: 'desktop' },
          createdAt: '2026-01-20T00:00:00.000Z'
        },
        profile: {
          id: 'prof_marcus',
          userId: 'user_marcus_designer',
          organizationId: 'org_ecommerce',
          preferences: {
            favoriteCategories: ['Computers & Workstations', 'Office & Furniture', 'Travel & Bags'],
            preferredTags: ['designer', 'oled', 'ergonomic', 'luxury', 'workspace', 'travel'],
            preferredPriceRange: { min: 200, max: 3000 }
          },
          affinities: {
            'Computers & Workstations': 0.90,
            'Office & Furniture': 0.92,
            'Travel & Bags': 0.75
          },
          interactionCount: 12,
          lastInteractionAt: new Date(Date.now() - 3600000 * 12).toISOString(),
          updatedAt: new Date().toISOString()
        }
      },
      {
        user: {
          id: 'user_dev_candidate',
          organizationId: 'org_recruitment',
          externalId: 'ext_cand_44',
          email: 'dev.seeker@cloudtalent.org',
          name: 'Priya Sharma',
          avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
          attributes: { yearsExp: 8, location: 'Remote' },
          createdAt: '2026-02-01T00:00:00.000Z'
        },
        profile: {
          id: 'prof_priya',
          userId: 'user_dev_candidate',
          organizationId: 'org_recruitment',
          preferences: {
            favoriteCategories: ['Artificial Intelligence & Data', 'Software Engineering'],
            preferredTags: ['python', 'recsys', 'vector-search', 'remote', 'typescript']
          },
          affinities: {
            'Artificial Intelligence & Data': 0.98,
            'Software Engineering': 0.85
          },
          interactionCount: 9,
          lastInteractionAt: new Date(Date.now() - 3600000 * 4).toISOString(),
          updatedAt: new Date().toISOString()
        }
      }
    ];

    seedUsers.forEach(({ user, profile }) => {
      this.users.set(user.id, user);
      this.userProfiles.set(user.id, profile);
    });

    // 5. USER-ITEM INTERACTIONS & EVENTS
    const baseInteractions: { userId: string; itemId: string; type: InteractionType; value: number; daysAgo: number }[] = [
      // Alex (Dev setup lover)
      { userId: 'user_alex_dev', itemId: 'prod_02', type: InteractionType.PURCHASE, value: 1, daysAgo: 2 },
      { userId: 'user_alex_dev', itemId: 'prod_02', type: InteractionType.RATING, value: 5, daysAgo: 2 },
      { userId: 'user_alex_dev', itemId: 'prod_03', type: InteractionType.PURCHASE, value: 1, daysAgo: 4 },
      { userId: 'user_alex_dev', itemId: 'prod_04', type: InteractionType.PURCHASE, value: 1, daysAgo: 5 },
      { userId: 'user_alex_dev', itemId: 'prod_01', type: InteractionType.ADD_TO_CART, value: 1, daysAgo: 1 },
      { userId: 'user_alex_dev', itemId: 'prod_07', type: InteractionType.VIEW, value: 1, daysAgo: 0.2 },
      { userId: 'user_alex_dev', itemId: 'prod_07', type: InteractionType.CLICK, value: 1, daysAgo: 0.1 },

      // Sophia (Audiophile)
      { userId: 'user_sophia_audiophile', itemId: 'prod_01', type: InteractionType.PURCHASE, value: 1, daysAgo: 3 },
      { userId: 'user_sophia_audiophile', itemId: 'prod_01', type: InteractionType.RATING, value: 5, daysAgo: 3 },
      { userId: 'user_sophia_audiophile', itemId: 'prod_06', type: InteractionType.PURCHASE, value: 1, daysAgo: 6 },
      { userId: 'user_sophia_audiophile', itemId: 'prod_04', type: InteractionType.VIEW, value: 1, daysAgo: 2 },
      { userId: 'user_sophia_audiophile', itemId: 'prod_03', type: InteractionType.CLICK, value: 1, daysAgo: 1 },

      // Marcus (Designer & Ergonomics)
      { userId: 'user_marcus_designer', itemId: 'prod_05', type: InteractionType.PURCHASE, value: 1, daysAgo: 8 },
      { userId: 'user_marcus_designer', itemId: 'prod_07', type: InteractionType.PURCHASE, value: 1, daysAgo: 10 },
      { userId: 'user_marcus_designer', itemId: 'prod_08', type: InteractionType.WISHLIST, value: 1, daysAgo: 3 },
      { userId: 'user_marcus_designer', itemId: 'prod_04', type: InteractionType.PURCHASE, value: 1, daysAgo: 14 },
      { userId: 'user_marcus_designer', itemId: 'prod_03', type: InteractionType.CLICK, value: 1, daysAgo: 1 },

      // Priya (Recruitment)
      { userId: 'user_dev_candidate', itemId: 'job_01', type: InteractionType.PURCHASE, value: 1, daysAgo: 1 }, // applied
      { userId: 'user_dev_candidate', itemId: 'job_02', type: InteractionType.CLICK, value: 1, daysAgo: 2 },
      { userId: 'user_dev_candidate', itemId: 'job_03', type: InteractionType.VIEW, value: 1, daysAgo: 3 }
    ];

    const now = Date.now();
    baseInteractions.forEach((inter, idx) => {
      const createdAt = new Date(now - inter.daysAgo * 86400000).toISOString();
      const targetItem = this.items.get(inter.itemId);
      const orgId = targetItem?.organizationId || 'org_ecommerce';

      const interactionObj: UserItemInteraction = {
        id: `inter_${idx + 1}`,
        organizationId: orgId,
        userId: inter.userId,
        itemId: inter.itemId,
        interactionType: inter.type,
        value: inter.value,
        createdAt,
        updatedAt: createdAt
      };
      this.interactions.push(interactionObj);

      // Corresponding event
      const eventObj: Event = {
        id: `evt_${idx + 1}`,
        organizationId: orgId,
        userId: inter.userId,
        itemId: inter.itemId,
        eventType: inter.type,
        sessionId: `sess_${inter.userId.slice(-4)}_${Math.floor(idx / 3)}`,
        context: {
          device: 'desktop',
          timeOfDay: 'afternoon'
        },
        metadata: { value: inter.value },
        timestamp: createdAt
      };
      this.events.push(eventObj);
    });

    // Compute user embeddings based on interaction history
    this.users.forEach(u => {
      const userInters = this.interactions.filter(i => i.userId === u.id);
      const userVector = computeUserVectorFromInteractions(userInters, this.items, 30);
      const prof = this.userProfiles.get(u.id);
      if (prof) {
        prof.embeddings = userVector;
      }
    });

    // 6. MODELS
    this.models = [
      {
        id: 'model_hybrid_v2_4',
        organizationId: 'org_ecommerce',
        algorithm: 'Hybrid Matrix Factorization + Vector Cosine (CF:0.7, CB:0.3)',
        version: 'v2.4.1-prod',
        status: ModelStatus.DEPLOYED,
        trainingStats: {
          userCount: 4520,
          itemCount: 840,
          interactionCount: 48900,
          trainingDurationMs: 14200,
          loss: 0.041,
          ndcgScore: 0.914,
          precisionAt10: 0.865
        },
        performanceMetrics: {
          avgLatencyMs: 42,
          p95LatencyMs: 118,
          cacheHitRatio: 0.88,
          ctr: 0.074
        },
        createdAt: '2026-02-10T00:00:00.000Z',
        deployedAt: '2026-02-11T04:00:00.000Z'
      },
      {
        id: 'model_deep_cf_v1_8',
        organizationId: 'org_ecommerce',
        algorithm: 'Two-Tower Deep Collaborative Filtering (pgvector ANN)',
        version: 'v1.8.0-exp',
        status: ModelStatus.DEPLOYED,
        trainingStats: {
          userCount: 4520,
          itemCount: 840,
          interactionCount: 48900,
          trainingDurationMs: 38500,
          loss: 0.036,
          ndcgScore: 0.928,
          precisionAt10: 0.882
        },
        performanceMetrics: {
          avgLatencyMs: 68,
          p95LatencyMs: 145,
          cacheHitRatio: 0.82,
          ctr: 0.089
        },
        createdAt: '2026-02-15T00:00:00.000Z',
        deployedAt: '2026-02-16T00:00:00.000Z'
      }
    ];

    // 7. EXPERIMENTS (A/B Testing)
    const exp1: Experiment = {
      id: 'exp_hybrid_vs_deep_cf',
      organizationId: 'org_ecommerce',
      name: 'Hybrid Ensemble vs Two-Tower Deep CF',
      description: 'Testing standard Hybrid ensemble (70% CF + 30% CB) against deep 1536-dim vector candidate retrieval on CTR & AOV.',
      status: ExperimentStatus.ACTIVE,
      algorithmA: 'Hybrid Ensemble (CF:0.7, CB:0.3)',
      algorithmB: 'Two-Tower Vector Retrieval',
      trafficSplit: 0.5,
      metrics: ['ctr', 'conversion_rate', 'aov', 'revenue'],
      stats: {
        variantA: { impressions: 14200, clicks: 1050, conversions: 242, ctr: 0.0739, cvr: 0.2304, revenue: 38450 },
        variantB: { impressions: 14150, clicks: 1260, conversions: 318, ctr: 0.0890, cvr: 0.2523, revenue: 49820 }
      },
      createdAt: '2026-02-12T00:00:00.000Z',
      updatedAt: '2026-02-21T00:00:00.000Z'
    };
    this.experiments.set(exp1.id, exp1);

    // 8. HISTORICAL ANALYTICS ROLLUPS (Last 14 days)
    for (let i = 14; i >= 0; i--) {
      const dateStr = new Date(now - i * 86400000).toISOString().split('T')[0];
      const baseReq = 3500 + Math.floor(Math.sin(i) * 600) + (14 - i) * 120;
      const baseImp = baseReq * 5;
      const baseClicks = Math.floor(baseImp * (0.065 + (14 - i) * 0.0015));
      const baseConv = Math.floor(baseClicks * 0.22);
      const revenue = baseConv * 165;

      this.analytics.push({
        id: `ana_${dateStr}`,
        organizationId: 'org_ecommerce',
        date: dateStr,
        totalRequests: baseReq,
        impressions: baseImp,
        clicks: baseClicks,
        conversions: baseConv,
        ctr: Number((baseClicks / baseImp).toFixed(4)),
        conversionRate: Number((baseConv / baseClicks).toFixed(4)),
        revenue,
        aov: 165,
        engagementScore: Number((0.82 + (14 - i) * 0.008).toFixed(3)),
        avgLatencyMs: Math.floor(38 + Math.random() * 8),
        p95LatencyMs: Math.floor(105 + Math.random() * 20),
        cacheHitRatio: Number((0.84 + Math.random() * 0.05).toFixed(3)),
        diversityScore: 0.88,
        noveltyScore: 0.74,
        algorithmMetrics: {
          'Hybrid Ensemble': { ctr: 0.074, conversions: Math.floor(baseConv * 0.45), avgLatency: 42 },
          'Two-Tower CF': { ctr: 0.089, conversions: Math.floor(baseConv * 0.55), avgLatency: 68 }
        },
        categoryAffinities: {
          'Computers & Workstations': 0.34,
          'Audio & Acoustics': 0.28,
          'Desk & Peripherals': 0.22,
          'Office & Furniture': 0.16
        }
      });
    }

    // 9. BATCH JOBS
    this.batchJobs = [
      {
        id: 'job_emb_01',
        type: 'generate-item-embeddings',
        organizationId: 'org_ecommerce',
        status: 'COMPLETED',
        progress: 100,
        total: 8,
        processed: 8,
        failedCount: 0,
        logs: [
          'Initialized 1536-dim vector embedding pipeline',
          'Processed batch 1/1: 8 items generated',
          'Normalized L2 unit vectors and updated pgvector store',
          'Job completed in 1.24s'
        ],
        startedAt: new Date(now - 3600000 * 24).toISOString(),
        completedAt: new Date(now - 3600000 * 24 + 1240).toISOString()
      },
      {
        id: 'job_pop_01',
        type: 'popularity-update',
        organizationId: 'org_ecommerce',
        status: 'COMPLETED',
        progress: 100,
        total: 8,
        processed: 8,
        failedCount: 0,
        logs: [
          'Calculated 24h view velocity decay',
          'Updated popularity scores for 8 items',
          'Cache warmed successfully'
        ],
        startedAt: new Date(now - 3600000 * 4).toISOString(),
        completedAt: new Date(now - 3600000 * 4 + 480).toISOString()
      }
    ];

    // 10. API KEYS
    const defaultKeys = [
      {
        id: 'key_prod_live_01',
        organizationId: 'org_ecommerce',
        name: 'Production Ingestion & Recommendation Key',
        key: 'vey_live_9f83a812e9b042cda47b198274128f7a',
        scopes: ['read:recommendations', 'write:events', 'read:items'],
        rpmLimit: 5000,
        status: 'ACTIVE',
        createdAt: new Date(now - 86400000 * 30).toISOString(),
        lastUsedAt: new Date(now - 60000 * 4).toISOString()
      },
      {
        id: 'key_staging_test_02',
        organizationId: 'org_ecommerce',
        name: 'Staging & Pipeline Worker Key',
        key: 'vey_test_41c0e86b0a1d48f98d726bce39a83210',
        scopes: ['read:recommendations', 'write:events', 'admin:batch', 'admin:models'],
        rpmLimit: 1200,
        status: 'ACTIVE',
        createdAt: new Date(now - 86400000 * 14).toISOString(),
        lastUsedAt: new Date(now - 3600000 * 2).toISOString()
      }
    ];
    defaultKeys.forEach(k => this.apiKeys.set(k.id, k));

    // 11. INITIAL ORDERS
    const defaultOrders = [
      {
        id: 'ORD-8921-VE',
        organizationId: 'org_ecommerce',
        userId: 'user_alex_dev',
        items: [
          {
            item: this.items.get('prod_01') || Array.from(this.items.values())[0],
            quantity: 1,
            addedAt: new Date(now - 86400000 * 2).toISOString()
          }
        ],
        subtotal: 1299.00,
        tax: 103.92,
        discount: 0,
        shipping: 0,
        total: 1402.92,
        customer: {
          name: 'Alex Rivera',
          email: 'alex.rivera@techstudio.io',
          address: '450 Innovation Parkway, Suite 800',
          city: 'San Francisco',
          state: 'CA',
          zip: '94105',
          country: 'United States'
        },
        paymentMethod: 'card',
        paymentDetails: {
          last4: '4242',
          brand: 'Visa'
        },
        status: 'DELIVERED',
        trackingNumber: 'TRK-948271039-US',
        createdAt: new Date(now - 86400000 * 2).toISOString()
      }
    ];
    defaultOrders.forEach(o => this.orders.set(o.id, o));

    // 12. INITIAL CUSTOMER REVIEWS
    const sampleReviews: Record<string, any[]> = {
      'prod_01': [
        {
          id: 'rev_01',
          itemId: 'prod_01',
          userName: 'Marcus Sterling',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
          rating: 5,
          comment: 'The active noise cancellation is unmatched. Battery easily lasts 25+ hours of continuous coding sessions with crystal clear acoustics.',
          verifiedBuyer: true,
          sentiment: 'positive',
          helpfulCount: 42,
          createdAt: new Date(now - 86400000 * 4).toISOString()
        },
        {
          id: 'rev_02',
          itemId: 'prod_01',
          userName: 'Elena Rostova',
          userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
          rating: 5,
          comment: 'Lightweight headband and comfortable ear cups. Seamless multipoint pairing between MacBook and phone.',
          verifiedBuyer: true,
          sentiment: 'positive',
          helpfulCount: 18,
          createdAt: new Date(now - 86400000 * 12).toISOString()
        }
      ],
      'prod_02': [
        {
          id: 'rev_03',
          itemId: 'prod_02',
          userName: 'Devin Thorne',
          userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
          rating: 5,
          comment: 'The M3 Max compiles our monorepo in under 12 seconds. Battery life is extraordinary even under heavy Docker and local LLM loads.',
          verifiedBuyer: true,
          sentiment: 'positive',
          helpfulCount: 67,
          createdAt: new Date(now - 86400000 * 6).toISOString()
        }
      ],
      'prod_03': [
        {
          id: 'rev_04',
          itemId: 'prod_03',
          userName: 'Sarah Jenkins',
          userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
          rating: 5,
          comment: 'Solid aluminum chassis and very responsive tactile switches. VIA key remapping worked instantly on Linux and Mac.',
          verifiedBuyer: true,
          sentiment: 'positive',
          helpfulCount: 23,
          createdAt: new Date(now - 86400000 * 8).toISOString()
        }
      ]
    };

    Object.entries(sampleReviews).forEach(([itemId, revList]) => {
      this.reviews.set(itemId, revList);
    });

    // 10. WEBSITES (CDN 1-Line SDK Customers)
    const initialWebsites: Website[] = [
      {
        id: 'site_aura_store',
        organizationId: 'org_ecommerce',
        name: 'Aura Lifestyle Storefront',
        domain: 'store.auralifestyle.io',
        platform: 'shopify',
        apiKey: 'vy_pk_live_aura889104',
        status: 'CONNECTED',
        lastPingAt: new Date(now - 1000 * 60 * 3).toISOString(),
        totalEventsReceived: 1420,
        config: {
          autoTrackPageViews: true,
          autoTrackClicks: true,
          autoTrackAddToCart: true,
          autoTrackPurchases: true,
          widgetEnabled: true,
          widgetTheme: 'modern',
          targetSelector: '#veyrivo-recommendations',
          defaultLimit: 4,
          primaryColor: '#6366f1',
          showPrice: true,
          showRating: true,
          showExplanationBadge: true,
          customCss: ''
        },
        createdAt: '2026-01-15T00:00:00.000Z'
      },
      {
        id: 'site_nordic_apparel',
        organizationId: 'org_ecommerce',
        name: 'Nordic Minimalist Goods',
        domain: 'nordicminimal.com',
        platform: 'woocommerce',
        apiKey: 'vy_pk_live_nordic23049',
        status: 'CONNECTED',
        lastPingAt: new Date(now - 1000 * 60 * 18).toISOString(),
        totalEventsReceived: 890,
        config: {
          autoTrackPageViews: true,
          autoTrackClicks: true,
          autoTrackAddToCart: true,
          autoTrackPurchases: true,
          widgetEnabled: true,
          widgetTheme: 'minimal',
          targetSelector: '[data-vy-recommendations]',
          defaultLimit: 4,
          primaryColor: '#0ea5e9',
          showPrice: true,
          showRating: true,
          showExplanationBadge: true,
          customCss: ''
        },
        createdAt: '2026-02-01T00:00:00.000Z'
      },
      {
        id: 'site_tech_hub',
        organizationId: 'org_ecommerce',
        name: 'Apex Developer Hardware',
        domain: 'apexdevhardware.dev',
        platform: 'custom',
        apiKey: 'vy_pk_live_apex551982',
        status: 'CONNECTED',
        lastPingAt: new Date(now - 1000 * 60 * 1).toISOString(),
        totalEventsReceived: 3120,
        config: {
          autoTrackPageViews: true,
          autoTrackClicks: true,
          autoTrackAddToCart: true,
          autoTrackPurchases: true,
          widgetEnabled: false, // Headless custom UI
          widgetTheme: 'dark',
          targetSelector: '#custom-rec-grid',
          defaultLimit: 6,
          primaryColor: '#10b981',
          showPrice: true,
          showRating: true,
          showExplanationBadge: true,
          customCss: ''
        },
        createdAt: '2026-02-10T00:00:00.000Z'
      }
    ];

    initialWebsites.forEach(w => this.websites.set(w.id, w));

    // Seed default subscriptions for organizations
    const defaultSubs: Subscription[] = [
      {
        id: 'sub_org_ecommerce',
        organizationId: 'org_ecommerce',
        userId: 'user_alex_dev',
        tier: 'STANDARD',
        status: 'ACTIVE',
        monthlyQuota: 1000000,
        usedQuota: 14200,
        maxWebsites: 5,
        pricePerMonth: 149,
        currency: 'USD',
        startedAt: '2026-02-01T00:00:00.000Z',
        expiresAt: '2026-03-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sub_org_recruitment',
        organizationId: 'org_recruitment',
        userId: 'user_elena_hr',
        tier: 'BASIC',
        status: 'ACTIVE',
        monthlyQuota: 100000,
        usedQuota: 4500,
        maxWebsites: 1,
        pricePerMonth: 49,
        currency: 'USD',
        startedAt: '2026-02-01T00:00:00.000Z',
        expiresAt: '2026-03-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sub_org_education',
        organizationId: 'org_education',
        userId: 'user_marcus_prof',
        tier: 'PREMIUM',
        status: 'ACTIVE',
        monthlyQuota: 10000000,
        usedQuota: 289000,
        maxWebsites: 999,
        pricePerMonth: 349,
        currency: 'USD',
        startedAt: '2026-02-01T00:00:00.000Z',
        expiresAt: '2026-03-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ];

    defaultSubs.forEach(s => this.subscriptions.set(s.organizationId, s));

    // Seed sample manual payment records for administrative review demonstration
    const samplePayments: ManualPayment[] = [
      {
        id: 'pay_man_88391',
        organizationId: 'org_ecommerce',
        userId: 'user_alex_dev',
        userEmail: 'iamhamxaqureshi@gmail.com',
        userName: 'Alex Chen',
        tier: 'PREMIUM',
        amount: 349,
        currency: 'USD',
        paymentMethod: 'EASYPAISA',
        transactionReference: 'EP-992817401-PK',
        senderAccountName: 'Hamza Qureshi',
        senderAccountNumber: '0300-1234567',
        receiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
        receiptNotes: 'Transferred via Easypaisa for Enterprise Premium Upgrade with unlimited websites.',
        status: 'PENDING',
        createdAt: new Date(now - 1000 * 60 * 45).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 45).toISOString()
      },
      {
        id: 'pay_man_77412',
        organizationId: 'org_ecommerce',
        userId: 'user_sam_marketing',
        userEmail: 'sam.marketing@aura-brand.com',
        userName: 'Sam Vance',
        tier: 'STANDARD',
        amount: 149,
        currency: 'USD',
        paymentMethod: 'BANK_TRANSFER',
        transactionReference: 'WIRE-US-99382104',
        senderAccountName: 'Aura Commerce LLC',
        senderAccountNumber: '****4491',
        receiptUrl: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&auto=format&fit=crop&q=80',
        receiptNotes: 'Monthly standard subscription bank transfer wire confirmation.',
        status: 'APPROVED',
        adminReviewNotes: 'Verified via Corporate Standard Chartered Statement. Tier provisioned.',
        reviewedByAdminId: 'user_superadmin_master',
        reviewedAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
        createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
      }
    ];

    samplePayments.forEach(p => this.manualPayments.set(p.id, p));

    // Seed realistic shop visitor sessions (both live active shoppers and recent visitors)
    const sampleSessions: VisitorSession[] = [
      {
        id: 'sess_live_1092',
        visitorId: 'vy_anon_88291a',
        userType: 'GUEST',
        customerName: 'Guest #8829 (San Jose)',
        device: 'mobile',
        browser: 'Safari Mobile 18.2',
        location: 'San Jose, CA, United States',
        source: 'Instagram',
        pagesViewed: 6,
        itemsViewedCount: 4,
        itemsViewed: ['prod_anc_headphones', 'prod_mechanical_kb', 'prod_ultrawide_mon'],
        addedToCartCount: 1,
        purchasedCount: 0,
        spentAmount: 0,
        dwellTimeSeconds: 340,
        startedAt: new Date(now - 1000 * 60 * 6).toISOString(),
        lastActiveAt: new Date(now - 1000 * 15).toISOString(),
        isLive: true
      },
      {
        id: 'sess_live_2031',
        visitorId: 'user_alex_dev',
        userId: 'user_alex_dev',
        userType: 'CUSTOMER',
        customerName: 'Alex Chen',
        customerEmail: 'iamhamxaqureshi@gmail.com',
        device: 'desktop',
        browser: 'Chrome 128 (macOS)',
        location: 'Seattle, WA, United States',
        source: 'Direct',
        pagesViewed: 14,
        itemsViewedCount: 8,
        itemsViewed: ['prod_anc_headphones', 'prod_ergonomic_chair', 'prod_standing_desk'],
        addedToCartCount: 2,
        purchasedCount: 1,
        spentAmount: 349.99,
        dwellTimeSeconds: 890,
        startedAt: new Date(now - 1000 * 60 * 18).toISOString(),
        lastActiveAt: new Date(now - 1000 * 45).toISOString(),
        isLive: true
      },
      {
        id: 'sess_live_3940',
        visitorId: 'vy_anon_9104fa',
        userType: 'GUEST',
        customerName: 'Guest #9104 (London)',
        device: 'desktop',
        browser: 'Firefox 130 (Windows)',
        location: 'London, United Kingdom',
        source: 'Google Search',
        pagesViewed: 5,
        itemsViewedCount: 3,
        itemsViewed: ['prod_smart_speaker', 'prod_anc_headphones'],
        addedToCartCount: 1,
        purchasedCount: 0,
        spentAmount: 0,
        dwellTimeSeconds: 215,
        startedAt: new Date(now - 1000 * 60 * 4).toISOString(),
        lastActiveAt: new Date(now - 1000 * 30).toISOString(),
        isLive: true
      },
      {
        id: 'sess_live_4182',
        visitorId: 'vy_anon_7721cc',
        userType: 'GUEST',
        customerName: 'Guest #7721 (Austin)',
        device: 'tablet',
        browser: 'iPadOS Safari',
        location: 'Austin, TX, United States',
        source: 'Referral',
        pagesViewed: 3,
        itemsViewedCount: 2,
        itemsViewed: ['prod_ergonomic_chair'],
        addedToCartCount: 0,
        purchasedCount: 0,
        spentAmount: 0,
        dwellTimeSeconds: 120,
        startedAt: new Date(now - 1000 * 60 * 2).toISOString(),
        lastActiveAt: new Date(now - 1000 * 10).toISOString(),
        isLive: true
      },
      {
        id: 'sess_past_5501',
        visitorId: 'user_sam_marketing',
        userId: 'user_sam_marketing',
        userType: 'CUSTOMER',
        customerName: 'Sam Vance',
        customerEmail: 'sam.marketing@aura-brand.com',
        device: 'desktop',
        browser: 'Chrome 127',
        location: 'New York, NY, United States',
        source: 'Email',
        pagesViewed: 9,
        itemsViewedCount: 5,
        itemsViewed: ['prod_standing_desk', 'prod_mechanical_kb', 'prod_desk_lamp'],
        addedToCartCount: 1,
        purchasedCount: 1,
        spentAmount: 599.00,
        dwellTimeSeconds: 620,
        startedAt: new Date(now - 1000 * 60 * 120).toISOString(),
        lastActiveAt: new Date(now - 1000 * 60 * 105).toISOString(),
        isLive: false
      },
      {
        id: 'sess_past_6219',
        visitorId: 'vy_anon_3310bb',
        userType: 'GUEST',
        customerName: 'Guest #3310 (Berlin)',
        device: 'mobile',
        browser: 'Chrome Mobile 128',
        location: 'Berlin, Germany',
        source: 'Google Search',
        pagesViewed: 4,
        itemsViewedCount: 3,
        itemsViewed: ['prod_anc_headphones', 'prod_smart_speaker'],
        addedToCartCount: 1,
        purchasedCount: 0,
        spentAmount: 0,
        dwellTimeSeconds: 180,
        startedAt: new Date(now - 1000 * 60 * 240).toISOString(),
        lastActiveAt: new Date(now - 1000 * 60 * 235).toISOString(),
        isLive: false
      }
    ];

    sampleSessions.forEach(s => this.visitorSessions.set(s.id, s));
  }
}



export const db = new Database();
