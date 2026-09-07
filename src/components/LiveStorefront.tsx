import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Grid,
  SlidersHorizontal,
  ArrowUpDown,
  Star,
  RotateCcw,
  Zap,
  UserCheck,
  Globe,
  ArrowRight,
  ShieldCheck,
  MousePointerClick,
  CheckCircle2,
  Tag,
  Laptop,
  Headphones,
  Gamepad2,
  Home,
  Briefcase
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { RecommendationSection } from './RecommendationSection';
import { ItemCard } from './ItemCard';

export const LiveStorefront: React.FC = () => {
  const {
    currentOrg,
    personalized,
    popular,
    trending,
    recent,
    items,
    isRefreshingRecs,
    theme,
    isGuest,
    visitorId,
    guestRecentCategories,
    guestRecentItems,
    identifyGuestAsUser,
    logGuestActivity,
    currentUserId,
    setActiveTab,
    setIsAuthModalOpen
  } = useRecommendationStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'rating' | 'popular'>('default');
  const [minRating, setMinRating] = useState<number>(0);

  const isDark = theme === 'dark';

  // Available unique categories
  const categories = ['all', ...Array.from(new Set(items.map(i => i.category)))];

  // Helper for category icons
  const getCategoryIcon = (cat: string) => {
    const lower = cat.toLowerCase();
    if (lower.includes('computer') || lower.includes('laptop') || lower.includes('workstation')) return Laptop;
    if (lower.includes('audio') || lower.includes('sound') || lower.includes('headphone')) return Headphones;
    if (lower.includes('game') || lower.includes('gaming')) return Gamepad2;
    if (lower.includes('home') || lower.includes('smart')) return Home;
    return Briefcase;
  };

  // Quick 1-click test simulation
  const handleQuickDemoClick = async (categoryName: string) => {
    const matchedItem = items.find(i => i.category.toLowerCase().includes(categoryName.toLowerCase())) || items[0];
    if (matchedItem) {
      await logGuestActivity('CLICK', matchedItem.id, matchedItem.category);
    }
  };

  // Filter items in general catalogue
  const filteredItems = items
    .filter(item => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesRating = (item.averageRating || 0) >= minRating;

      return matchesCat && matchesSearch && matchesRating;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
      if (sortBy === 'rating') return (b.averageRating || 0) - (a.averageRating || 0);
      if (sortBy === 'popular') return (b.popularityScore || 0) - (a.popularityScore || 0);
      return 0;
    });

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('default');
    setMinRating(0);
  };

  return (
    <div className="space-y-8">
      {/* 1. SIMPLE & FRIENDLY "HOW IT WORKS" INTRO BANNER */}
      <div className={`p-6 rounded-3xl border transition-all ${
        isDark
          ? 'bg-gradient-to-r from-indigo-950/40 via-slate-900/80 to-purple-950/40 border-indigo-500/20'
          : 'bg-gradient-to-r from-indigo-50/90 via-white to-purple-50/90 border-indigo-200/80 shadow-lg shadow-indigo-100/50'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Live Interactive Demo
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {isGuest ? '👤 Browsing as: Guest Visitor' : `👤 Logged in as: ${currentUserId}`}
              </span>
            </div>

            <h2 className={`text-lg sm:text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              See Real-Time AI Recommendations in Action
            </h2>

            <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'} max-w-2xl leading-relaxed`}>
              Click any product card or use the quick test buttons below. The AI immediately analyzes your intent and updates the <strong className="text-indigo-400 font-bold">Personalized Picks</strong> shelf in real time.
            </p>

            {/* 3 Step Indicator */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'} flex items-center gap-2`}>
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                <span className="text-xs font-medium">Click any product or category</span>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'} flex items-center gap-2`}>
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                <span className="text-xs font-medium">AI learns customer preferences</span>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'} flex items-center gap-2`}>
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">3</span>
                <span className="text-xs font-medium">Top recommendations re-order</span>
              </div>
            </div>
          </div>

          {/* Quick 1-Click Simulation Triggers */}
          <div className={`p-4 rounded-2xl border ${isDark ? 'bg-black/40 border-white/10' : 'bg-white border-indigo-100 shadow-sm'} flex flex-col space-y-2.5 shrink-0 lg:max-w-xs`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <MousePointerClick className="w-3.5 h-3.5" />
                Quick Test Clicks
              </span>
              <span className="text-[10px] text-slate-400">1-click simulation</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => handleQuickDemoClick('Computers')}
                className="px-2.5 py-2 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[11px] font-semibold transition text-left flex items-center gap-1.5"
              >
                <Laptop className="w-3.5 h-3.5 shrink-0" />
                <span>Workstations</span>
              </button>
              <button
                onClick={() => handleQuickDemoClick('Audio')}
                className="px-2.5 py-2 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[11px] font-semibold transition text-left flex items-center gap-1.5"
              >
                <Headphones className="w-3.5 h-3.5 shrink-0" />
                <span>Audio Gear</span>
              </button>
              <button
                onClick={() => handleQuickDemoClick('Gaming')}
                className="px-2.5 py-2 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[11px] font-semibold transition text-left flex items-center gap-1.5"
              >
                <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                <span>Gaming</span>
              </button>
              <button
                onClick={() => handleQuickDemoClick('Smart Home')}
                className="px-2.5 py-2 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[11px] font-semibold transition text-left flex items-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5 shrink-0" />
                <span>Smart Home</span>
              </button>
            </div>

            <button
              onClick={() => setActiveTab('websites')}
              className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              <span>Install on Your Website</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Guest Tracking Active Status */}
        {guestRecentCategories.length > 0 && (
          <div className="mt-4 pt-3 border-t border-indigo-500/20 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-emerald-400">Live Affinity Learned:</span>
              <span className="font-bold text-amber-300">
                {guestRecentCategories.join(', ')}
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              Matching items receive up to +35% dynamic activity rank boost.
            </span>
          </div>
        )}
      </div>

      {/* 1. Personalized Recommendations Carousel */}
      <RecommendationSection
        title="Personalized Picks For You"
        subtitle="Ranked in real-time based on your clicks, recent interests, and item similarity."
        response={personalized}
        isLoading={isRefreshingRecs && !personalized}
        strategyBadge="Live AI Personalized"
      />

      {/* 2. Trending Items Carousel */}
      <RecommendationSection
        title="Trending Right Now"
        subtitle="Items getting the highest views and engagement across all shoppers today."
        response={trending}
        strategyBadge="Trending & High Velocity"
      />

      {/* 3. Most Popular Carousel */}
      <RecommendationSection
        title="Best Sellers & Most Popular"
        subtitle="Customer favorites with the highest positive ratings and checkout conversions."
        response={popular}
        strategyBadge="Best Sellers"
      />

      {/* 4. Recently Interacted Carousel */}
      {recent && recent.recommendations && recent.recommendations.length > 0 && (
        <RecommendationSection
          title="Recently Viewed & Clicked"
          subtitle="Items you inspected during this active browsing session."
          response={recent}
          strategyBadge="Browsing History"
        />
      )}

      {/* 5. Complete Catalogue Grid with Search & Filters */}
      <div className={`pt-8 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'} flex items-center space-x-2.5`}>
              <Grid className="w-5 h-5 text-indigo-500" />
              <span>Full Product Catalog ({filteredItems.length} items)</span>
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
              Click or view any item below to immediately test real-time AI recommendation learning.
            </p>
          </div>

          {/* Controls: Search, Sort & Rating Filter */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-56">
              <Search className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-slate-400'} absolute left-3.5 top-1/2 -translate-y-1/2`} />
              <input
                type="text"
                placeholder="Search products, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full ${
                  isDark
                    ? 'bg-[#0F0F12] border-white/10 text-white placeholder-white/40'
                    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 shadow-sm'
                } border text-xs rounded-2xl pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500 font-medium transition`}
              />
            </div>

            {/* Sort Selector */}
            <div className="flex items-center space-x-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-500" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className={`text-xs font-bold rounded-2xl px-3 py-2 border ${
                  isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
                } focus:outline-none`}
              >
                <option value="default">Featured Relevance</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            {/* Min Rating Filter */}
            <div className="flex items-center space-x-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <select
                value={minRating}
                onChange={e => setMinRating(Number(e.target.value))}
                className={`text-xs font-bold rounded-2xl px-3 py-2 border ${
                  isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
                } focus:outline-none`}
              >
                <option value={0}>All Ratings</option>
                <option value={4}>4.0+ Stars</option>
                <option value={4.5}>4.5+ Stars</option>
                <option value={4.8}>4.8+ Stars</option>
              </select>
            </div>

            {/* Reset Filters */}
            {(searchQuery || selectedCategory !== 'all' || sortBy !== 'default' || minRating > 0) && (
              <button
                onClick={resetFilters}
                className={`p-2 rounded-2xl border transition ${
                  isDark ? 'border-white/10 text-white/60 hover:text-white hover:bg-white/5' : 'border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = cat === 'all' ? items.length : items.filter(i => i.category === cat).length;
            const CatIcon = cat === 'all' ? Tag : getCategoryIcon(cat);

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-4 py-2 rounded-2xl whitespace-nowrap font-bold transition-all flex items-center space-x-2 ${
                  isSelected
                    ? isDark
                      ? 'bg-white text-black shadow-lg'
                      : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : isDark
                      ? 'bg-[#0F0F12] text-white/70 border border-white/10 hover:text-white hover:bg-white/5'
                      : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 hover:bg-slate-100 shadow-sm'
                }`}
              >
                <CatIcon className={`w-3.5 h-3.5 ${isSelected ? (isDark ? 'text-black' : 'text-white') : 'text-indigo-400'}`} />
                <span>{cat === 'all' ? 'All Products' : cat}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  isSelected
                    ? isDark ? 'bg-black/10 text-black' : 'bg-white/20 text-white'
                    : isDark ? 'bg-white/10 text-white/60' : 'bg-slate-100 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Catalogue Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} variant="standard" />
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className={`text-center py-16 ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200'} rounded-3xl border`}>
            <p className={`text-sm ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>No items match your active search and rating filters.</p>
          </div>
        )}
      </div>

    </div>
  );
};

