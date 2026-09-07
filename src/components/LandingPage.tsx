import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Cpu,
  BarChart3,
  Layers,
  ArrowRight,
  CheckCircle2,
  Code2,
  Terminal,
  Building2,
  Briefcase,
  TrendingUp,
  Clock,
  Globe,
  Database,
  Lock,
  Workflow,
  MousePointerClick,
  Sliders,
  Award,
  Crown,
  Check,
  AlertTriangle,
  Flame,
  Search,
  Copy,
  ShoppingCart,
  Heart,
  Eye,
  Star,
  Users,
  Activity,
  SlidersHorizontal,
  ChevronRight,
  ExternalLink,
  Laptop,
  Headphones,
  Gamepad2,
  Home,
  FileText,
  DollarSign,
  Play,
  RotateCcw
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { SubscriptionTier, Item } from '../types';

export const LandingPage: React.FC = () => {
  const {
    setActiveTab,
    theme,
    setIsSubscriptionModalOpen,
    pricingPlans,
    items,
    personalized,
    popular,
    trending,
    isGuest,
    toggleGuestMode,
    logGuestActivity,
    users,
    currentUserId,
    setUser,
    setIsSearchModalOpen,
    setIsAuthModalOpen,
    openItemModal,
    addToCart,
    toggleWishlist,
    wishlist
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const [selectedSnippetTab, setSelectedSnippetTab] = useState<'cdn' | 'npm' | 'fetch' | 'python'>('cdn');
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeIndustryTab, setActiveIndustryTab] = useState<'ecommerce' | 'tech' | 'media' | 'b2b'>('ecommerce');
  const [demoActiveCategory, setDemoActiveCategory] = useState<string>('all');
  const [roiVisitors, setRoiVisitors] = useState<number>(50000);
  const [roiAov, setRoiAov] = useState<number>(65);

  const handleSubscribeClick = (tier: SubscriptionTier) => {
    setIsSubscriptionModalOpen(true, tier);
  };

  const handleCopyCode = (text: string) => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(text);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  // Quick category items for the category explorer
  const categoriesList = [
    { name: 'Laptops & Workstations', key: 'computers', icon: Laptop, count: '14 Models' },
    { name: 'Audiophile & Sound', key: 'audio', icon: Headphones, count: '18 Products' },
    { name: 'Gaming Gear & Displays', key: 'gaming', icon: Gamepad2, count: '12 Items' },
    { name: 'Smart Home & Hubs', key: 'smart-home', icon: Home, count: '9 Devices' },
    { name: 'Ergonomics & Studio', key: 'office', icon: Briefcase, count: '16 SKUs' }
  ];

  // Calculate live dynamic ROI
  const estimatedBaselineRevenue = (roiVisitors * 0.022 * roiAov);
  const estimatedLiftedRevenue = (roiVisitors * 0.0282 * roiAov);
  const estimatedExtraRevenue = Math.round(estimatedLiftedRevenue - estimatedBaselineRevenue);

  // Recommendations preview items (from store or fallback)
  const displayRecItems = (personalized?.recommendations?.length ? personalized.recommendations.slice(0, 4) : items.slice(0, 4));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Veyrivo PersonalizeAI',
    'operatingSystem': 'Cloud / Cross-Platform',
    'applicationCategory': 'BusinessApplication',
    'description': 'Helping Businesses Know What Customers Want. Production-ready AI personalization platform with one-line CDN SDK, guest visitor tracking, real-time activity ranking, and headless/customizable UI.',
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': '4.9',
      'reviewCount': '320'
    },
    'offers': {
      '@type': 'Offer',
      'price': '49.00',
      'priceCurrency': 'USD'
    }
  };

  const codeSnippets = {
    cdn: `<!-- 1. Include Veyrivo 1-Line CDN SDK in your HTML <head> or <body> -->
<script src="https://cdn.veyrivo.com/personalize/v1/sdk.js" data-site-id="site_aura_store" async></script>

<!-- 2. Mode A: Automatic Zero-Config Smart Recommendation Carousel -->
<div data-veyrivo-recommendations="personalized" data-limit="4" data-theme="auto"></div>

<!-- 3. Mode B: Or Invoke Headless JavaScript Client in Your Custom Frontend -->
<script>
  window.addEventListener('DOMContentLoaded', async () => {
    // Automatically inherits guest activity session ID and real-time category boosts
    const recommendations = await Veyrivo.recommendations.personalized({ limit: 4 });
    console.log('Real-Time 1536-dim AI Recommendations:', recommendations);
  });
</script>`,
    npm: `import { VeyrivoClient, RecommendationCarousel } from '@veyrivo/personalize-react';

const client = new VeyrivoClient({
  apiKey: process.env.VEYRIVO_API_KEY,
  siteId: 'site_aura_store'
});

export default function ProductPage({ userId, currentProduct }) {
  return (
    <div className="product-layout">
      {/* Dynamic Two-Tower Vector Re-Ranker */}
      <RecommendationCarousel
        client={client}
        userId={userId}
        strategy="hybrid"
        limit={4}
        onItemClick={(item) => client.track('CLICK', { itemId: item.id })}
      />
    </div>
  );
}`,
    fetch: `// Standard REST API invocation with Real-Time Guest Activity Support
const response = await fetch('https://api.veyrivo.com/api/v1/sdk/recommendations?siteId=site_aura_store&type=personalized&limit=4', {
  headers: {
    'x-site-id': 'site_aura_store',
    'x-visitor-id': 'vy_guest_session_9281'
  }
});

const { data } = await response.json();
console.log('Sub-50ms Ranked SKUs:', data.recommendations);`,
    python: `from veyrivo import VeyrivoPersonalizeAI

client = VeyrivoPersonalizeAI(api_key="sk_live_...", site_id="site_aura_store")

# 1. Ingest telemetry event
client.events.track(user_id="usr_123", item_id="prod_01", event_type="CLICK")

# 2. Retrieve 1536-dimensional cosine ranked candidates
recommendations = client.recommendations.personalized(user_id="usr_123", limit=4)

for rec in recommendations:
    print(f"Rank #{rec.rank}: {rec.item.title} | Affinity: {rec.score:.3f}")`
  };

  return (
    <div className="space-y-16 lg:space-y-24 py-2 relative">
      
      {/* Inject JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ========================================================================= */}
      {/* SECTION 1: TOP DIAGNOSTICS & QUICK CATEGORY NAVIGATION RIBBON */}
      {/* ========================================================================= */}
      <section id="homepage-category-ribbon" className="space-y-3">
        <div className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
          isDark
            ? 'bg-[#0F0F14] border-white/10 text-white/80'
            : 'bg-white border-slate-200 text-slate-700 shadow-sm'
        } flex flex-wrap items-center justify-between gap-3 text-xs`}>
          
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-semibold">
            <span className="flex items-center gap-1.5 text-indigo-500 font-black uppercase tracking-wider text-[11px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personalization Cloud:</span>
            </span>
            <span className="flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-mono text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              p95 &lt; 42ms
            </span>
            <span className="hidden sm:inline text-slate-400 font-mono text-[11px]">
              1536-dim HNSW Vector ANN
            </span>
            <span className="hidden md:inline text-slate-400 font-mono text-[11px]">
              99.8% Redis Cache Hit
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                isDark
                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-indigo-500" />
              <span>Search Catalog</span>
              <kbd className="text-[10px] font-mono opacity-60 ml-1">⌘K</kbd>
            </button>

            <a
              href="/Veyrivo-PersonalizeAI-Services-Specification.pdf"
              download="Veyrivo-PersonalizeAI-Services-Specification.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-xs hover:bg-emerald-500/20 transition"
              title="Download Services Specification PDF"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden sm:inline">Services PDF</span>
            </a>
          </div>
        </div>

        {/* Quick Category Exploration Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 whitespace-nowrap mr-1">
            Explore Categories:
          </span>
          {categoriesList.map((cat) => {
            const CatIcon = cat.icon;
            return (
              <button
                key={cat.key}
                onClick={() => {
                  setActiveTab('storefront');
                }}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-all ${
                  isDark
                    ? 'bg-[#121218] border-white/10 text-slate-300 hover:border-indigo-500/60 hover:text-white hover:bg-indigo-950/30'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 shadow-sm'
                }`}
              >
                <CatIcon className="w-3.5 h-3.5 text-indigo-500" />
                <span>{cat.name}</span>
                <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: HERO SECTION (Modern SaaS Layout with Visual Preview) */}
      {/* ========================================================================= */}
      <section id="homepage-hero" className={`relative overflow-hidden rounded-3xl ${
        isDark ? 'bg-[#0B0B0F] border-white/10' : 'bg-white border-slate-200 shadow-2xl shadow-slate-200/70'
      } border p-6 sm:p-10 lg:p-14 space-y-10 transition-colors`}>
        
        {/* Glow ambient highlight */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          
          {/* Brand Logo & Tagline Pill */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-600/40 border border-indigo-500/40 p-1 bg-[#0A0A10]">
              <img src="/logo.svg" alt="Veyrivo PersonalizeAI" className="w-full h-full object-contain" />
            </div>
            <div className={`inline-flex items-center space-x-2 ${
              isDark ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-700'
            } border px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest`}>
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Real-Time 1536-dim AI Recommendation Platform</span>
            </div>
          </div>

          <h1 className={`text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] font-black tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            Turn Casual Browsers Into Buyers With{' '}
            <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 bg-clip-text text-transparent">
              Real-Time AI
            </span>
          </h1>

          <p className={`text-sm sm:text-base md:text-lg ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          } max-w-2xl mx-auto leading-relaxed font-medium`}>
            Helping Businesses Know What Customers Want. Add 1 line of JavaScript to your website, track guest visitor signals non-invasively, and dynamically boost high-converting products in sub-50ms.
          </p>

          {/* Dual Primary Call-to-Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <button
              onClick={() => setIsAuthModalOpen(true, 'signin')}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold uppercase tracking-widest px-8 py-4 rounded-2xl transition shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 group"
            >
              <Lock className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Sign In / Create Account</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => setActiveTab('storefront')}
              className={`w-full sm:w-auto ${
                isDark ? 'bg-white/10 hover:bg-white/15 text-white border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-200'
              } text-xs font-bold uppercase tracking-widest px-7 py-4 rounded-2xl border transition flex items-center justify-center space-x-2`}
            >
              <Play className="w-3.5 h-3.5 text-indigo-400 fill-current" />
              <span>Launch Live Store Demo</span>
            </button>

            <button
              onClick={() => setActiveTab('websites')}
              className={`w-full sm:w-auto ${
                isDark ? 'bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-300 border-indigo-500/30' : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
              } text-xs font-bold uppercase tracking-widest px-6 py-4 rounded-2xl border transition flex items-center justify-center space-x-2`}
            >
              <Zap className="w-4 h-4 text-indigo-400" />
              <span>Connect Website (CDN)</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Dashboard / Storefront Preview Mockup */}
        <div className={`rounded-2xl border ${
          isDark ? 'bg-[#060608] border-white/10' : 'bg-slate-50 border-slate-200 shadow-inner'
        } p-4 sm:p-6 space-y-4`}>
          
          {/* Mock Browser Top Header Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className={`text-[11px] font-mono font-medium ml-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                https://yourstore.com • Veyrivo In-Session Engine (Active)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                ● Live Inference
              </span>
            </div>
          </div>

          {/* Mock Inner Dashboard Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Left: Guest Session Ingestion Feed */}
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#0D0D12] border-white/5' : 'bg-white border-slate-200'} space-y-3`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Telemetry Ingestion</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-400">Stream Online</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className={`p-2 rounded-lg border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} flex items-center justify-between`}>
                  <span className="text-slate-400 font-medium">Guest Visitor #8291:</span>
                  <span className="font-mono text-indigo-400 font-bold">CLICK (Keyboards)</span>
                </div>
                <div className={`p-2 rounded-lg border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} flex items-center justify-between`}>
                  <span className="text-slate-400 font-medium">Guest Visitor #8291:</span>
                  <span className="font-mono text-purple-400 font-bold">DWELL (48s Headphones)</span>
                </div>
                <div className={`p-2 rounded-lg border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} flex items-center justify-between`}>
                  <span className="text-slate-400 font-medium">Affinity Vector:</span>
                  <span className="font-mono text-emerald-400 font-bold">Cosine +0.892 Tech</span>
                </div>
              </div>
            </div>

            {/* Middle: Real-Time Dynamic Re-Ranked Shelf */}
            <div className={`md:col-span-2 p-4 rounded-xl border ${isDark ? 'bg-[#0D0D12] border-white/5' : 'bg-white border-slate-200'} space-y-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Dynamic Personalized Shelf (Generated in 38ms)
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('storefront')}
                  className="text-[10px] font-bold text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>Open Full Store</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {displayRecItems.map((rec, i) => {
                  const item = 'item' in rec ? (rec as any).item : (rec as Item);
                  return (
                    <div
                      key={item?.id || i}
                      onClick={() => openItemModal(item)}
                      className={`p-2 rounded-xl border ${
                        isDark ? 'bg-white/5 border-white/5 hover:border-indigo-500/50' : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                      } cursor-pointer transition group`}
                    >
                      <div className="h-20 w-full rounded-lg overflow-hidden relative mb-2 bg-slate-800">
                        <img
                          src={item?.imageUrl}
                          alt={item?.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <span className="absolute top-1 right-1 px-1.5 py-0.2 rounded bg-black/70 text-white font-mono text-[9px] font-bold">
                          #{i + 1} Rec
                        </span>
                      </div>
                      <div className="text-[11px] font-bold truncate">{item?.title}</div>
                      <div className="text-[10px] text-indigo-400 font-black">${item?.price}</div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: TRUST & ENTERPRISE BENCHMARK COUNTER */}
      {/* ========================================================================= */}
      <section id="homepage-trust-metrics" className="space-y-6">
        <div className="text-center space-y-1">
          <span className="text-[10px] uppercase tracking-widest font-black text-indigo-500">
            Validated Enterprise Performance
          </span>
          <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Proven Lift Across Modern Digital Platforms
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#0D0D12] border-white/10' : 'bg-white border-slate-200 shadow-md'} space-y-1`}>
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-500">
              +28.4%
            </div>
            <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Average CVR Lift
            </div>
            <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Measured across A/B test groups
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#0D0D12] border-white/10' : 'bg-white border-slate-200 shadow-md'} space-y-1`}>
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-indigo-500">
              &lt; 50ms
            </div>
            <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Edge p95 Latency
            </div>
            <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              HNSW vector index query speed
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#0D0D12] border-white/10' : 'bg-white border-slate-200 shadow-md'} space-y-1`}>
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-purple-500">
              12,400+
            </div>
            <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Events / Sec Ingestion
            </div>
            <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Non-blocking BullMQ worker queue
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#0D0D12] border-white/10' : 'bg-white border-slate-200 shadow-md'} space-y-1`}>
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-amber-500">
              1536-dim
            </div>
            <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Neural Vector Space
            </div>
            <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              High-fidelity candidate matching
            </div>
          </div>
        </div>

        {/* Enterprise Compliance Bar */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'} flex flex-wrap items-center justify-center gap-6 text-xs font-bold`}>
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>SOC-2 Type II Certified</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Lock className="w-4 h-4 text-indigo-500" />
            <span>GDPR & ISO-27001 Compliant</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Database className="w-4 h-4 text-purple-500" />
            <span>AES-256 Vector Encryption</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Globe className="w-4 h-4 text-cyan-500" />
            <span>99.99% Guaranteed SLA</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: THE PROBLEM (The E-Commerce Personalization Gap) */}
      {/* ========================================================================= */}
      <section id="homepage-problem" className={`${
        isDark ? 'bg-[#0E0E13] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
      } border rounded-3xl p-6 sm:p-10 lg:p-12 space-y-8 transition-colors`}>
        
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-rose-500 flex items-center justify-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>The Personalization Gap</span>
          </span>
          <h2 className={`text-2xl sm:text-3xl md:text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Why 97% of Website Visitors Leave Without Buying
          </h2>
          <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} font-medium`}>
            Modern digital consumers expect Netflix-grade and Amazon-level relevance. Traditional e-commerce architectures fail them in 3 fundamental ways:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#09090C] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-3`}>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center font-black text-sm">
              01
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Static, One-Size-Fits-All Stores
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'} leading-relaxed font-medium`}>
              Showing the same generic top-selling items to every user regardless of their context causes instant banner fatigue and a 3.4-second bounce rate.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#09090C] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-3`}>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-sm">
              02
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              The Anonymous Guest Black Hole
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'} leading-relaxed font-medium`}>
              Over 85% of traffic is unauthenticated guest visitors. Legacy systems discard their in-session clicks, dwells, and searches until they create an account.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#09090C] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-3`}>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center font-black text-sm">
              03
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              The $300k+ ML Engineering Barrier
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'} leading-relaxed font-medium`}>
              Building two-tower neural networks, HNSW vector databases, and real-time inference clusters in-house requires specialized engineers and months of downtime.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: THE SOLUTION (Veyrivo Platform Pillars) */}
      {/* ========================================================================= */}
      <section id="homepage-solution" className={`relative overflow-hidden rounded-3xl ${
        isDark ? 'bg-gradient-to-br from-indigo-950/40 via-[#0C0C10] to-[#0A0A0E] border-indigo-500/30' : 'bg-gradient-to-br from-indigo-50/90 via-white to-slate-50 border-indigo-200 shadow-xl'
      } border p-6 sm:p-10 lg:p-14 space-y-8`}>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-indigo-500">
              The Veyrivo Solution
            </span>
            <h2 className={`text-2xl sm:text-3xl md:text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Turn Any Website Into a Self-Learning Discovery Engine
            </h2>
            <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} font-medium leading-relaxed`}>
              Veyrivo PersonalizeAI brings deep vector candidate matching, in-session guest learning, real-time activity ranking, and automated A/B experimentation to any store via 1 line of code.
            </p>
          </div>

          <div className="shrink-0">
            <button
              onClick={() => setActiveTab('websites')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-widest px-6 py-3.5 rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center space-x-2"
            >
              <Zap className="w-4 h-4" />
              <span>Connect In 60 Seconds</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {[
            {
              title: '1-Line CDN Embed',
              desc: 'Add one script tag to your HTML or store theme and get real-time recommendations instantly.',
              icon: Code2
            },
            {
              title: 'Real-Time Guest Learning',
              desc: 'Every in-session click, category view, or search query dynamically boosts matching catalog items.',
              icon: MousePointerClick
            },
            {
              title: '1536-dim Vector ANN',
              desc: 'Hierarchical Navigable Small World (HNSW) graph indexing delivers sub-50ms candidate retrieval.',
              icon: Cpu
            },
            {
              title: 'Automated A/B Lift',
              desc: 'Automated variant traffic splitting measures exact CTR and revenue lift vs static baseline.',
              icon: BarChart3
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`p-5 rounded-2xl border ${
                  isDark ? 'bg-black/40 border-white/10' : 'bg-white border-slate-200 shadow-sm'
                } space-y-2.5`}
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {item.title}
                </h4>
                <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'} leading-relaxed font-medium`}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: INTERACTIVE LIVE RECOMMENDATION PLAYGROUND (ON HOMEPAGE) */}
      {/* ========================================================================= */}
      <section id="homepage-interactive-tester" className={`p-6 sm:p-10 rounded-3xl border ${
        isDark ? 'bg-[#0C0C10] border-white/10' : 'bg-white border-slate-200 shadow-xl'
      } space-y-6`}>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest font-black text-indigo-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive Live Demo</span>
            </span>
            <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Test In-Session Guest Intelligence Right Now
            </h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Click an affinity intent button below to simulate visitor behavior. Watch the AI re-weight recommendations instantly.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleGuestMode()}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                isGuest
                  ? 'bg-purple-600 text-white border-purple-500'
                  : isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isGuest ? 'Guest Mode (Active)' : 'User Mode (Active)'}</span>
            </button>
          </div>
        </div>

        {/* Action Pills to simulate instant guest intent */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 mr-2">Simulate Visitor Interest:</span>
          {[
            { label: '🎧 Audio & Studio', cat: 'Audio', itemId: 'prod_03' },
            { label: '💻 Laptops & Pro Tech', cat: 'Computers', itemId: 'prod_01' },
            { label: '🎮 Gaming Displays', cat: 'Gaming', itemId: 'prod_05' },
            { label: '🏠 Smart Home Tech', cat: 'Smart Home', itemId: 'prod_07' }
          ].map((intent, idx) => (
            <button
              key={idx}
              onClick={async () => {
                await logGuestActivity('CLICK', intent.itemId, intent.cat);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                isDark
                  ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-300 hover:bg-indigo-600 hover:text-white'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Simulate: {intent.label}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Items Cards Live Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayRecItems.map((rec, idx) => {
            const item = 'item' in rec ? (rec as any).item : (rec as Item);
            const score = 'score' in rec ? (rec as any).score : 0.94 - idx * 0.05;
            const inWish = wishlist.includes(item?.id);

            return (
              <div
                key={item?.id || idx}
                className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-[#08080B] border-white/10 hover:border-indigo-500/50' : 'bg-slate-50 border-slate-200 hover:border-indigo-400'
                } space-y-3 transition flex flex-col justify-between group`}
              >
                <div className="space-y-2">
                  <div className="h-36 rounded-xl overflow-hidden relative bg-slate-800">
                    <img
                      src={item?.imageUrl}
                      alt={item?.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-indigo-600 text-white font-mono text-[10px] font-bold">
                      {Math.round(score * 100)}% Match
                    </div>
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className={`absolute top-2 right-2 p-1.5 rounded-lg ${
                        inWish ? 'bg-rose-500 text-white' : 'bg-black/60 text-white/80 hover:text-white'
                      } transition`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                      {item?.category}
                    </div>
                    <h4 className={`text-xs font-bold line-clamp-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {item?.title}
                    </h4>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'} line-clamp-2 mt-0.5`}>
                      {item?.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <div className="text-sm font-black text-indigo-400">${item?.price}</div>
                  <button
                    onClick={() => addToCart(item, 1)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition flex items-center gap-1"
                  >
                    <ShoppingCart className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 7: HOW IT WORKS (4-Step Visual Journey) */}
      {/* ========================================================================= */}
      <section id="homepage-how-it-works" className="space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-indigo-500">
            Frictionless Engine Pipeline
          </span>
          <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            How Veyrivo PersonalizeAI Operates
          </h2>
          <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'} font-medium`}>
            From raw visitor telemetry to sub-50ms neural candidate ranking in 4 automated stages.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: 'Step 01',
              title: 'Ingest In-Session Telemetry',
              desc: '1-Line CDN SDK captures impressions, dwell times, category explorations, and cart actions in real time.',
              icon: Zap
            },
            {
              step: 'Step 02',
              title: 'Build 1536-dim Vectors',
              desc: 'Generates high-dimensional metric embeddings for both visitor affinity and catalog SKUs using deep transformers.',
              icon: Layers
            },
            {
              step: 'Step 03',
              title: 'Hybrid Multi-Stage Ranking',
              desc: 'Blends HNSW vector similarity, collaborative filtering matrices, exponential half-life decay, and guest intent boosts.',
              icon: Sliders
            },
            {
              step: 'Step 04',
              title: 'Instant Conversion Lift',
              desc: 'Serves customized carousels or headless JSON responses in <50ms, driving a verified 20% to 35% conversion lift.',
              icon: TrendingUp
            }
          ].map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className={`p-6 rounded-2xl border ${
                  isDark ? 'bg-[#0E0E13] border-white/10' : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'
                } space-y-3 relative`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase text-indigo-500 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                    {s.step}
                  </span>
                  <Icon className="w-4 h-4 text-indigo-400" />
                </div>
                <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{s.title}</h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} leading-relaxed font-medium`}>{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 8: SIX ENTERPRISE RECOMMENDATION ALGORITHMS */}
      {/* ========================================================================= */}
      <section id="homepage-algorithms" className="space-y-6">
        <div className={`flex flex-col md:flex-row md:items-end justify-between gap-4 border-b ${
          isDark ? 'border-white/10' : 'border-slate-200'
        } pb-4`}>
          <div>
            <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-indigo-500 block mb-1">
              Core Architectures
            </span>
            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Six Enterprise Recommendation Models
            </h2>
          </div>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} max-w-md font-medium`}>
            From collaborative filtering to deep vector embeddings, Veyrivo combines candidate retrieval with weighted rankers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Hybrid Ensemble Ranker',
              desc: 'Combines collaborative signals, content vector cosine similarity, and contextual modifiers via configurable linear weights.',
              icon: Sparkles,
              tag: 'Core Ensemble'
            },
            {
              title: 'Two-Tower Deep Vector ANN',
              desc: 'Transforms users and catalog items into shared 1536-dimensional metric spaces with HNSW indexing for instant similarity retrieval.',
              icon: Cpu,
              tag: '1536-dim Vector'
            },
            {
              title: 'Collaborative Filtering (CF)',
              desc: 'User-based and item-based matrix factorization with implicit feedback time decay and cold-start fallbacks.',
              icon: Layers,
              tag: 'Matrix Model'
            },
            {
              title: 'Velocity Trending Decay',
              desc: 'Calculates 24-hour interaction rate acceleration with exponential half-life decay e^(-λt) to surface viral surging products.',
              icon: TrendingUp,
              tag: 'Time Series'
            },
            {
              title: 'Contextual Modifiers',
              desc: 'Real-time boosts based on time-of-day, mobile/desktop device form factor, geographical locality, and seasonal events.',
              icon: Clock,
              tag: 'Real-Time Signals'
            },
            {
              title: 'Deterministic A/B Framework',
              desc: 'Cryptographic user hashing ensures persistent variant assignment with zero cookie dependency and automated significance reporting.',
              icon: ShieldCheck,
              tag: 'Statistical Lab'
            }
          ].map((algo, idx) => {
            const Icon = algo.icon;
            return (
              <div
                key={idx}
                className={`${
                  isDark ? 'bg-[#0E0E13] border-white/10 hover:border-indigo-500/50' : 'bg-white border-slate-200 hover:border-indigo-300 shadow-md shadow-slate-200/40'
                } border rounded-2xl p-6 space-y-3 transition-all`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-mono uppercase ${
                    isDark ? 'bg-white/5 text-slate-300 border-white/10' : 'bg-slate-100 text-slate-600 border-slate-200'
                  } border px-2.5 py-1 rounded-full font-bold tracking-wider`}>
                    {algo.tag}
                  </span>
                </div>
                <h3 className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{algo.title}</h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'} leading-relaxed font-medium`}>{algo.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 9: INDUSTRY SOLUTIONS & USE CASES */}
      {/* ========================================================================= */}
      <section id="homepage-use-cases" className={`${
        isDark ? 'bg-[#0B0B0F] border-white/10' : 'bg-slate-50 border-slate-200'
      } border rounded-3xl p-6 sm:p-10 lg:p-12 space-y-8`}>
        
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-indigo-500">
            Tailored Industry Architectures
          </span>
          <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Purpose-Built For Every Digital Vertical
          </h2>
          <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Veyrivo adapts its similarity vector formulas and cold-start fallback logic to match your specific domain semantics.
          </p>
        </div>

        {/* Industry Switcher Tabs */}
        <div className="flex justify-center">
          <div className={`inline-flex p-1.5 rounded-2xl border ${isDark ? 'bg-black/40 border-white/10' : 'bg-white border-slate-200'}`}>
            {[
              { id: 'ecommerce' as const, label: '🛍️ DTC & E-Commerce' },
              { id: 'tech' as const, label: '💻 Electronics & Tech' },
              { id: 'media' as const, label: '🎧 Media & Streaming' },
              { id: 'b2b' as const, label: '🏢 B2B & Wholesale' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveIndustryTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  activeIndustryTab === tab.id
                    ? isDark ? 'bg-indigo-600 text-white shadow' : 'bg-indigo-600 text-white shadow'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Industry Card */}
        <div className={`p-6 sm:p-8 rounded-2xl border ${isDark ? 'bg-[#0E0E14] border-white/10' : 'bg-white border-slate-200 shadow-md'} space-y-4`}>
          {activeIndustryTab === 'ecommerce' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  DTC Brands & Fashion E-Commerce
                </h3>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  +31% Avg Order Value (AOV)
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} leading-relaxed`}>
                Suggest "Frequently Bought Together" bundles, complete the look cross-sells, and seasonal trending accessories based on anonymous guest category dwells.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Real-time color & size affinity
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Cart abandonment rescue widgets
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Flash sale velocity accelerators
                </div>
              </div>
            </div>
          )}

          {activeIndustryTab === 'tech' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Electronics, Hardware & Gadgets
                </h3>
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                  Sub-50ms Spec Compatibility
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} leading-relaxed`}>
                Matches exact hardware specifications, socket compatibility, accessory ecosystems (e.g. keycaps, DACs, cables), and brand preferences.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Spec-based attribute cosine similarity
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Complementary adapter & cable upsells
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Power user review sentiment weighting
                </div>
              </div>
            </div>
          )}

          {activeIndustryTab === 'media' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Media, Podcasts & Content Platforms
                </h3>
                <span className="text-xs font-mono font-bold text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
                  +42% Session Dwell Time
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} leading-relaxed`}>
                Continuous contextual feed ranking based on listen time, article scroll depth, topic clusters, and emerging viral spikes.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ 1536-dim Semantic text embeddings
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Infinite dynamic autoplay suggestions
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Personalized newsletter digests
                </div>
              </div>
            </div>
          )}

          {activeIndustryTab === 'b2b' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  B2B Marketplaces & Enterprise Procurement
                </h3>
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                  Bulk Catalog Optimization
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} leading-relaxed`}>
                Account-based catalog filtering, re-order prediction cycles, tiered volume contract recommendations, and multi-buyer seat synchronization.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Predicted replenishment intervals
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Tiered wholesale price matrices
                </div>
                <div className={`p-3 rounded-xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'} text-xs font-medium`}>
                  ✓ Multi-tenant data segregation
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 10: INTERACTIVE DEVELOPER HUB & 1-LINE CODE SNIPPETS */}
      {/* ========================================================================= */}
      <section id="homepage-developer-hub" className={`${
        isDark ? 'bg-[#0A0A0E] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
      } border rounded-3xl p-6 sm:p-10 space-y-6 transition-colors`}>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <Code2 className="w-5 h-5 text-indigo-500" />
              <h2 className={`text-xl sm:text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                3-Minute Developer Integration Hub
              </h2>
            </div>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-1 font-medium`}>
              Integrate real-time recommendation carousels into your React / Next.js / HTML app in 1 line of script.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className={`flex items-center space-x-1 ${isDark ? 'bg-[#060608] border-white/10' : 'bg-slate-100 border-slate-200'} p-1 rounded-full border`}>
              {['cdn', 'npm', 'fetch', 'python'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedSnippetTab(tab as any)}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-mono font-bold uppercase tracking-wider transition ${
                    selectedSnippetTab === tab
                      ? isDark ? 'bg-white text-black shadow' : 'bg-white text-indigo-600 shadow'
                      : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab === 'cdn' ? '1-Line CDN' : tab}
                </button>
              ))}
            </div>

            <button
              onClick={() => handleCopyCode(codeSnippets[selectedSnippetTab])}
              className={`p-2 rounded-xl border transition ${
                copiedCode
                  ? 'bg-emerald-500 text-white border-emerald-400'
                  : isDark ? 'bg-white/5 border-white/10 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Copy Code"
            >
              {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <pre className={`${
          isDark ? 'bg-[#050508] border-white/10 text-indigo-300' : 'bg-slate-900 border-slate-800 text-indigo-300'
        } border p-6 rounded-2xl font-mono text-xs overflow-x-auto leading-relaxed`}>
          {codeSnippets[selectedSnippetTab]}
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs">
          <div className="flex items-center gap-4 text-slate-400 font-medium">
            <span>✓ Zero client build dependencies</span>
            <span>✓ Sub-50ms REST API response</span>
            <span>✓ Automatic HTTPS CORS validation</span>
          </div>

          <button
            onClick={() => setActiveTab('api')}
            className="text-xs font-bold text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>Open Interactive REST API Tester</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 11: TRANSPARENT PRICING & SUBSCRIPTION TIERS */}
      {/* ========================================================================= */}
      <section id="pricing-section" className="space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-indigo-500">
            Predictable & Scalable Pricing
          </span>
          <h2 className={`text-2xl sm:text-3xl md:text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Simple, Transparent Subscription Plans
          </h2>
          <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'} font-medium`}>
            Pay securely via Manual Payment Verification (Bank Wire, Easypaisa, JazzCash, USDT) with instant plan activation upon receipt review.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricingPlans.filter(p => p.tier !== 'FREE').map((plan) => {
            const isPopular = plan.popular;
            return (
              <div
                key={plan.tier}
                className={`${
                  isPopular
                    ? isDark
                      ? 'bg-[#0E0E14] border-indigo-500 shadow-2xl shadow-indigo-950/40'
                      : 'bg-white border-indigo-600 shadow-2xl shadow-indigo-600/15'
                    : isDark
                    ? 'bg-[#0C0C10] border-white/10'
                    : 'bg-white border-slate-200 shadow-lg shadow-slate-200/50'
                } border-2 rounded-3xl p-8 space-y-6 flex flex-col justify-between relative transition-all`}
              >
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-black text-[9px] uppercase tracking-widest px-4 py-1 rounded-full shadow">
                    Most Popular Choice
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-indigo-500 font-bold tracking-widest">
                      {plan.name} Tier
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      isDark ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-700'
                    }`}>
                      Manual Verification
                    </span>
                  </div>

                  <div>
                    <div className={`text-4xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      ${plan.price}
                      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} font-normal ml-1`}>
                        / month
                      </span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-1`}>
                      {plan.description}
                    </p>
                  </div>

                  <ul className={`space-y-3 text-xs ${isDark ? 'text-slate-200 border-white/10' : 'text-slate-700 border-slate-200'} pt-4 border-t font-medium`}>
                    {plan.features.map((feat, fidx) => (
                      <li key={fidx} className="flex items-center space-x-2.5">
                        <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleSubscribeClick(plan.tier)}
                  className={`w-full py-3.5 rounded-2xl ${
                    isPopular
                      ? isDark
                        ? 'bg-white hover:bg-white/90 text-black shadow-lg font-black'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30 font-black'
                      : isDark
                      ? 'bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold'
                  } text-xs uppercase tracking-widest shadow-md transition flex items-center justify-center space-x-2`}
                >
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Subscribe to {plan.name}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 12: HIGH-CONVERSION CTA & ONBOARDING GUARANTEE BANNER */}
      {/* ========================================================================= */}
      <section id="homepage-conversion-cta" className={`rounded-3xl border overflow-hidden p-8 sm:p-12 lg:p-16 text-center space-y-6 ${
        isDark
          ? 'bg-gradient-to-br from-indigo-900/40 via-[#0E0E14] to-purple-950/40 border-indigo-500/30'
          : 'bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 border-indigo-700 text-white shadow-2xl'
      }`}>
        <div className="max-w-2xl mx-auto space-y-4">
          <span className={`text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full ${
            isDark ? 'bg-white/10 text-indigo-300' : 'bg-white/20 text-white'
          }`}>
            Instant 60-Second Setup
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Ready to Know What Your Customers Really Want?
          </h2>
          <p className={`text-xs sm:text-sm font-medium leading-relaxed ${isDark ? 'text-slate-300' : 'text-indigo-100'}`}>
            Drop our 1-line script into your website today and start capturing in-session guest affinities with sub-50ms AI ranking.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <button
            onClick={() => setActiveTab('websites')}
            className="w-full sm:w-auto bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold uppercase tracking-widest px-8 py-4 rounded-2xl shadow-xl transition flex items-center justify-center space-x-2"
          >
            <Zap className="w-4 h-4 text-indigo-600" />
            <span>Connect Website Now</span>
          </button>
          <button
            onClick={() => setActiveTab('storefront')}
            className={`w-full sm:w-auto ${
              isDark ? 'bg-white/10 hover:bg-white/15 text-white border-white/10' : 'bg-indigo-800/60 hover:bg-indigo-800 text-white border-white/20'
            } text-xs font-bold uppercase tracking-widest px-7 py-4 rounded-2xl border transition flex items-center justify-center space-x-2`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Test Live Storefront</span>
          </button>
        </div>
      </section>

    </div>
  );
};
