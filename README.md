# Veyrivo PersonalizeAI (RecommendAI)

> **Enterprise-grade, Multi-tenant Recommendation & Personalization Engine** delivering real-time, context-aware personalized recommendations across e-commerce, content platforms, job boards, and digital services.

---

## 🌟 Overview

**Veyrivo PersonalizeAI** is a full-stack personalization platform built for high-throughput, low-latency recommendation delivery. It combines collaborative filtering, content-based matching, deep vector embeddings, and real-time user session signals with automated A/B testing and model management.

### Key Capabilities:
- **Multi-Tenant Architecture**: Isolate catalogs, tracking events, models, and analytics per workspace/tenant.
- **Hybrid Recommendation Engine**: Blends Collaborative Filtering, Content-Based semantic matching, and vector cosine similarity.
- **Real-Time Simulation & Visualizer**: Interactive live simulator to test behavioral triggers (view, add to cart, search, purchase) with immediate score recalculation.
- **Pluggable JavaScript SDK (`sdk.js`)**: Single-script integration for client websites to automatically track events and render personalized carousels.
- **A/B Testing & Model Management**: Deploy competing recommendation models, split traffic dynamically, and monitor CTR, conversion lift, and revenue metrics.
- **Modern Tech Stack**: React 18, TypeScript, Tailwind CSS, Express, Prisma ORM, Redis caching, and BullMQ background task processing.

---

## 🏗️ Architecture & Modules

```
├── prisma/
│   ├── schema.prisma           # Multi-tenant schema (Websites, Items, Events, Models, Embeddings)
│   └── seed.ts                 # Realistic demo data seeding for multi-domain storefronts
├── server/
│   ├── algorithms/             # Core recommendation algorithms
│   │   ├── collaborative.ts    # User-based & item-based collaborative filtering
│   │   ├── contentBased.ts     # Metadata & attribute similarity computation
│   │   ├── hybrid.ts           # Dynamic ensemble & weighted scoring
│   │   ├── vector.ts           # High-dimensional vector embedding similarity
│   │   ├── experiments.ts      # Multi-armed bandit & A/B testing routing
│   │   └── metrics.ts          # Precision@k, Recall@k, MAP, NDCG, and CTR tracking
│   ├── cache/                  # Redis caching layer for sub-millisecond retrieval
│   ├── queue/                  # BullMQ background job processing & model re-training
│   ├── services/               # Core business services (recommendations, analytics, embeddings)
│   ├── public/sdk.ts           # Client-side JavaScript SDK for external integrations
│   └── routes/api.ts           # RESTful API endpoints for ingestion and serving
├── src/
│   ├── components/             # Production UI & Admin components
│   │   ├── LiveStorefront.tsx  # Interactive multi-category demo storefront
│   │   ├── LiveSimulatorDrawer.tsx # Real-time behavior simulator
│   │   ├── AnalyticsDashboard.tsx  # Revenue lift, CTR, and conversion metrics
│   │   ├── ABTestingView.tsx   # Model experiment configuration & split testing
│   │   ├── ApiExplorer.tsx     # Interactive API tester & SDK documentation
│   │   └── BatchJobManager.tsx # Offline batch model computation manager
│   ├── store/                  # Zustand state management
│   └── App.tsx                 # Master view router & application layout
```

---

## ⚡ Recommendation Algorithms

1. **Collaborative Filtering**: Analyzes co-occurrence and implicit interaction matrices across users and items.
2. **Content-Based Filtering**: Vectorizes item metadata (categories, tags, price ranges, brand attributes) for feature-similarity matching.
3. **Deep Vector Embeddings**: Uses dense embeddings for semantic search and recommendations.
4. **Hybrid Ensemble**: Combines collaborative and content scores with dynamic weights based on user history depth to eliminate cold-start issues.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **bun** / **yarn** / **pnpm**
- **PostgreSQL Database** (configured in `.env`)
- *(Optional)* **Redis** for distributed caching and BullMQ queues

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/veyrivo-technologies/veyrivo-personalize-ai.git
   cd veyrivo-personalize-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   *Update your `DATABASE_URL` and API keys in `.env`.*

4. **Initialize Database Schema:**
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

5. **Start Development Server:**
   ```bash
   npm run dev
   ```
   *Access the application at `http://localhost:3000`.*

---

## 🔌 Client SDK Integration

To integrate PersonalizeAI into any external web application, add the SDK script tag:

```html
<!-- Include Veyrivo PersonalizeAI SDK -->
<script 
  src="https://your-domain.com/sdk.js" 
  data-api-key="YOUR_WEBSITE_API_KEY" 
  data-tenant-id="YOUR_TENANT_ID"
  async>
</script>

<!-- Add a recommendation container -->
<div id="veyrivo-recommendations" data-type="similar_items" data-limit="4"></div>
```

---

## 📊 Core API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/recommendations` | Get personalized recommendations for user/item |
| `POST` | `/api/events` | Ingest user interaction events (view, click, cart, purchase) |
| `GET` | `/api/analytics/metrics` | Retrieve CTR, conversion rate, and revenue lift data |
| `GET` | `/api/experiments` | List and manage active A/B testing variants |
| `POST` | `/api/models/train` | Trigger offline or batch re-training of recommendation models |

---

## 🛡️ License & Attribution

Built with craft by **Muhammad Hamza Qureshi** for **Veyrivo Technologies**.
Distributed under private enterprise license for Veyrivo Technologies.
