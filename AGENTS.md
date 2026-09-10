# Project Context & Memory: Veyrivo PersonalizeAI (Recommenda)

This file persists memory and instructions across all future interactions and sessions for this project.

## 📌 Project Identity & Overview
- **Project Name:** Veyrivo PersonalizeAI (Recommenda)
- **Tagline:** Helping Businesses Know What Customers Want
- **Core Functionality:** Real-time 1536-dim AI personalization and recommendation engine for e-commerce, with 1-line CDN integration, guest visitor tracking, vector ANN similarity, collaborative filtering, and interactive storefront & developer platform.

## 🔗 Connected Repositories & Deployments
- **Manager Repository:** `https://github.com/veyrivo-technologies/veyrivo-personalize-ai` (branch: `main`)
- **Vercel Live Production URL:** `https://veyrivo-recommend-ai.vercel.app`
- **Owner / Developer Email:** `iamhamxaqureshii@gmail.com`
- **Vercel Scope:** `iamhamxaqureshii-5939/veyrivo-recommend-ai`

## 🧠 AI & Recommendation Models Used
1. **Google Gemini Flash (`gemini-2.5-flash`):** Server-side LLM via `@google/genai` for real-time recommendation explainability ("Why recommended?"), natural language search, and automated catalog metadata extraction.
2. **Two-Tower 1536-dim Vector ANN Model:** Content-based semantic matching in dense cosine similarity space.
3. **Collaborative Filtering:** Matrix factorization & user-item interaction co-visitation graph.
4. **Ensemble Multi-Model Ranker:** Dynamic score blending (40% Collaborative + 40% Vector Semantic + 20% Popularity).
5. **Real-time Velocity & Time-Decay Model:** Session-based decay ranking for trending and live-viewed items.

## 📱 Primary Views & Navigation Architecture
- **Home (Storefront):** Hero greeting, AI personalization banner, recommendation carousels, audio picks, category quick-filters, search & sort.
- **Categories:** Visual category cards (Tech, Audio, Cameras, Computers, Wearables, Books, Travel, Desk), category pills, and item listings.
- **AI Recommendations:** Deep vector ANN visualizer, latency metrics, weight tuning sliders, match percentages, and "Why?" explainability modal.
- **Saved Items (Wishlist):** Wishlist items, total price calculator, and "Add All to Cart".
- **Recently Viewed:** Session activity timeline with cross-sell suggestions.
- **Platform Overview (Classic):** The classic Veyrivo platform home with hero section, interactive playground, benchmark metrics, 1-line CDN code snippets, SDK samples (NPM, cURL, Python), and pricing tiers.

## ⚙️ Development & Build Guidelines
- Framework: React 18 + TypeScript + Vite + Tailwind CSS + Lucide React.
- Server: Express backend (`server.ts`) proxying Gemini API requests.
- Always preserve all navigation views, UI state coherence, and deployment links in future updates.
