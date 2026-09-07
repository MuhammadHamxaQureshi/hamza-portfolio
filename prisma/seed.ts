// Safe Prisma client loader
let PrismaClientClass: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const prismaPkg = require('@prisma/client');
  PrismaClientClass = prismaPkg.PrismaClient;
} catch (e) {
  // Prisma client not yet generated
}

import bcrypt from 'bcryptjs';
import { generateDeterministicEmbedding } from '../server/algorithms/vector';

const prisma = PrismaClientClass ? new PrismaClientClass() : null;

async function main() {
  if (!prisma) {
    console.log('[Prisma Seed] Prisma client not generated. Skipping PostgreSQL seed.');
    return;
  }
  console.log('[Prisma Seed] Starting PostgreSQL database seeding for Veyrivo PersonalizeAI...');

  // 1. ORGANIZATIONS
  const orgEcommerce = await prisma.organization.upsert({
    where: { slug: 'aura-ecommerce' },
    update: {},
    create: {
      id: 'org_ecommerce',
      name: 'Aura Lifestyle & Tech',
      slug: 'aura-ecommerce',
      domain: 'store.auralifestyle.io',
      industry: 'ecommerce',
      status: 'ACTIVE',
      config: {
        cfWeight: 0.7,
        cbWeight: 0.3,
        popularityBoost: 0.1,
        timeDecayHalfLifeDays: 7,
        minInteractionThreshold: 3,
        cacheTtlSeconds: 300,
        activeExperimentId: 'exp_hybrid_vs_deep_cf',
      },
    },
  });

  const orgRecruitment = await prisma.organization.upsert({
    where: { slug: 'talentgrid' },
    update: {},
    create: {
      id: 'org_recruitment',
      name: 'TalentGrid Global',
      slug: 'talentgrid',
      domain: 'jobs.talentgrid.ai',
      industry: 'recruitment',
      status: 'ACTIVE',
      config: {
        cfWeight: 0.5,
        cbWeight: 0.5,
        popularityBoost: 0.05,
        timeDecayHalfLifeDays: 14,
        minInteractionThreshold: 2,
        cacheTtlSeconds: 600,
      },
    },
  });

  // 2. ITEM TYPES
  const productType = await prisma.itemType.upsert({
    where: { organizationId_name: { organizationId: 'org_ecommerce', name: 'product' } },
    update: {},
    create: {
      id: 'type_product',
      organizationId: 'org_ecommerce',
      name: 'product',
      label: 'Retail Product',
      attributeSchema: { brand: 'string', inStock: 'boolean', rating: 'number', sku: 'string' },
    },
  });

  const jobType = await prisma.itemType.upsert({
    where: { organizationId_name: { organizationId: 'org_recruitment', name: 'job' } },
    update: {},
    create: {
      id: 'type_job',
      organizationId: 'org_recruitment',
      name: 'job',
      label: 'Job Opportunity',
      attributeSchema: { company: 'string', location: 'string', remote: 'boolean', experienceLevel: 'string', salary: 'string' },
    },
  });

  // 3. USERS WITH BCRYPT PASSWORDS
  const defaultPasswordHash = await bcrypt.hash('Veyrivo@2026!', 10);

  const userAlex = await prisma.user.upsert({
    where: { organizationId_email: { organizationId: 'org_ecommerce', email: 'alex.chen@cybercore.io' } },
    update: {},
    create: {
      id: 'user_alex_dev',
      organizationId: 'org_ecommerce',
      externalId: 'ext_alex_09',
      email: 'alex.chen@cybercore.io',
      name: 'Alex Chen',
      passwordHash: defaultPasswordHash,
      role: 'Admin',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      attributes: { role: 'Lead Architect', loyaltyTier: 'Platinum', device: 'desktop' },
      profile: {
        create: {
          organization: { connect: { id: 'org_ecommerce' } },
          preferences: {
            favoriteCategories: ['Computers & Workstations', 'Desk & Peripherals', 'Audio & Acoustics'],
            preferredTags: ['developer', 'coding', 'mechanical', 'noise-canceling'],
            preferredPriceRange: { min: 50, max: 4000 },
          },
          affinities: {
            'Computers & Workstations': 0.95,
            'Desk & Peripherals': 0.88,
            'Audio & Acoustics': 0.82,
          },
          interactionCount: 18,
          lastInteractionAt: new Date(),
        },
      },
    },
  });

  const userSophia = await prisma.user.upsert({
    where: { organizationId_email: { organizationId: 'org_ecommerce', email: 'sophia.taylor@studioacoustic.com' } },
    update: {},
    create: {
      id: 'user_sophia_audiophile',
      organizationId: 'org_ecommerce',
      externalId: 'ext_sophia_88',
      email: 'sophia.taylor@studioacoustic.com',
      name: 'Sophia Taylor',
      passwordHash: defaultPasswordHash,
      role: 'Customer',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
      attributes: { role: 'Sound Producer', loyaltyTier: 'Gold', device: 'mobile' },
      profile: {
        create: {
          organization: { connect: { id: 'org_ecommerce' } },
          preferences: {
            favoriteCategories: ['Audio & Acoustics', 'Desk & Peripherals'],
            preferredTags: ['noise-canceling', 'spatial-audio', 'headphones'],
          },
          affinities: {
            'Audio & Acoustics': 0.98,
            'Desk & Peripherals': 0.60,
          },
          interactionCount: 14,
          lastInteractionAt: new Date(),
        },
      },
    },
  });

  // 4. ITEMS & EMBEDDINGS
  const seedItems = [
    {
      id: 'prod_01',
      organizationId: 'org_ecommerce',
      itemTypeId: 'type_product',
      title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
      description: 'Industry leading noise canceling with Auto NC Optimizer, 30hr battery life, crystal clear hands-free calling.',
      category: 'Audio & Acoustics',
      tags: ['headphones', 'noise-canceling', 'wireless', 'bluetooth', 'sony'],
      price: 399.99,
      popularityScore: 0.94,
      viewCount: 1420,
      clickCount: 680,
      purchaseCount: 142,
      averageRating: 4.8,
    },
    {
      id: 'prod_02',
      organizationId: 'org_ecommerce',
      itemTypeId: 'type_product',
      title: 'Apple MacBook Pro 16" M3 Max (36GB RAM, 1TB SSD)',
      description: 'Blazing fast Apple silicon workstation for machine learning, 3D rendering, and software engineering.',
      category: 'Computers & Workstations',
      tags: ['laptop', 'apple', 'm3-max', 'workstation', 'developer'],
      price: 3499.00,
      popularityScore: 0.89,
      viewCount: 1850,
      clickCount: 820,
      purchaseCount: 64,
      averageRating: 4.9,
    },
    {
      id: 'prod_03',
      organizationId: 'org_ecommerce',
      itemTypeId: 'type_product',
      title: 'Keychron Q1 Pro Wireless Custom Mechanical Keyboard',
      description: 'Full aluminum CNC machined body, QMK/VIA programmable, hot-swappable switches, PBT keycaps.',
      category: 'Desk & Peripherals',
      tags: ['keyboard', 'mechanical', 'custom', 'desk-setup', 'developer'],
      price: 199.00,
      popularityScore: 0.82,
      viewCount: 940,
      clickCount: 420,
      purchaseCount: 98,
      averageRating: 4.7,
    },
  ];

  for (const item of seedItems) {
    const rawVector = generateDeterministicEmbedding(
      `${item.title} ${item.description} ${item.category}`,
      item.tags
    );

    await prisma.item.upsert({
      where: { id: item.id },
      update: {},
      create: {
        ...item,
        embeddings: {
          create: {
            model: 'text-embedding-3-small',
            dimensions: 1536,
            vector: rawVector,
          },
        },
      },
    });
  }

  // 5. RECOMMENDATION MODELS
  await prisma.recommendationModel.upsert({
    where: { id: 'model_hybrid_v2_4' },
    update: {},
    create: {
      id: 'model_hybrid_v2_4',
      organizationId: 'org_ecommerce',
      algorithm: 'Hybrid Matrix Factorization + Vector Cosine (CF:0.7, CB:0.3)',
      version: 'v2.4.1-prod',
      status: 'DEPLOYED',
      trainingStats: {
        userCount: 4520,
        itemCount: 840,
        interactionCount: 48900,
        trainingDurationMs: 14200,
        loss: 0.041,
        ndcgScore: 0.914,
        precisionAt10: 0.865,
      },
      performanceMetrics: {
        avgLatencyMs: 42,
        p95LatencyMs: 118,
        cacheHitRatio: 0.88,
        ctr: 0.074,
      },
    },
  });

  // 6. EXPERIMENTS
  await prisma.experiment.upsert({
    where: { id: 'exp_hybrid_vs_deep_cf' },
    update: {},
    create: {
      id: 'exp_hybrid_vs_deep_cf',
      organizationId: 'org_ecommerce',
      name: 'Hybrid Ensemble vs Two-Tower Deep CF',
      description: 'Testing standard Hybrid ensemble (70% CF + 30% CB) against deep 1536-dim vector candidate retrieval.',
      status: 'ACTIVE',
      algorithmA: 'Hybrid Ensemble (CF:0.7, CB:0.3)',
      algorithmB: 'Two-Tower Vector Retrieval',
      trafficSplit: 0.5,
      metrics: ['ctr', 'conversion_rate', 'aov', 'revenue'],
      stats: {
        variantA: { impressions: 14200, clicks: 1050, conversions: 242, ctr: 0.0739, cvr: 0.2304, revenue: 38450 },
        variantB: { impressions: 14150, clicks: 1260, conversions: 318, ctr: 0.0890, cvr: 0.2523, revenue: 49820 },
      },
    },
  });

  console.log('[Prisma Seed] Database seeded successfully with multi-tenant data.');
}

main()
  .catch((e) => {
    console.error('[Prisma Seed] Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
