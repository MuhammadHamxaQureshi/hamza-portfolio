import React, { useRef, useMemo, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Sparkles,
  Heart,
  ShoppingCart,
  Eye,
  Check,
  Zap,
  Info,
  Layers,
  ArrowRight,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Trash2,
  Bookmark,
  Clock,
  LayoutGrid,
  CheckCircle2,
  RefreshCw,
  Scale,
  TrendingUp,
  Sliders,
  Compass,
  Cpu,
  ShieldCheck,
  Tag,
  Users,
  Globe
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { Item, RecommendationItem } from '../types';

interface RecommendaHomeProps {
  currentView?: string;
  onSelectView?: (view: string) => void;
}

export const RecommendaHome: React.FC<RecommendaHomeProps> = ({
  currentView = 'home',
  onSelectView
}) => {
  const {
    items,
    personalized,
    popular,
    trending,
    recent,
    addToCart,
    wishlist,
    toggleWishlist,
    openItemModal,
    addToCompare,
    logGuestActivity,
    trackProductWatch,
    guestRecentItems,
    fetchExplanation,
    currentUserId,
    isRefreshingRecs,
    fetchRecommendations
  } = useRecommendationStore();

  const recRowRef = useRef<HTMLDivElement>(null);
  const headphoneRowRef = useRef<HTMLDivElement>(null);
  const savedRowRef = useRef<HTMLDivElement>(null);
  const trendingRowRef = useRef<HTMLDivElement>(null);

  // Home / Catalog Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating' | 'popular'>('featured');

  // Recommendations View Specific State
  const [recStrategy, setRecStrategy] = useState<'hybrid' | 'collaborative' | 'content' | 'popularity'>('hybrid');
  const [recSubTab, setRecSubTab] = useState<'all' | 'high_match' | 'similar' | 'cold_start'>('all');
  const [cfWeight, setCfWeight] = useState<number>(0.4);
  const [cbWeight, setCbWeight] = useState<number>(0.4);
  const [popWeight, setPopWeight] = useState<number>(0.2);
  const [isTuningApplied, setIsTuningApplied] = useState<boolean>(false);

  // Categories View Specific State
  const [categorySearch, setCategorySearch] = useState('');
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');

  // Recently Viewed State
  const [clearedRecent, setClearedRecent] = useState(false);

  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Safe deduplication utility to ensure unique item keys across renders
  const getUniqueItems = (itemList: (Item | undefined | null)[]): Item[] => {
    const seen = new Set<string>();
    const result: Item[] = [];
    for (const item of itemList) {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        result.push(item);
      }
    }
    return result;
  };

  // Personalized items
  const recommendedItems = useMemo(() => {
    if (personalized?.recommendations && personalized.recommendations.length > 0) {
      const recs = personalized.recommendations.map(r => r.item).filter(Boolean);
      return getUniqueItems([...recs, ...items]).slice(0, 10);
    }
    return getUniqueItems(items).slice(0, 10);
  }, [personalized, items]);

  // Audio / Acoustics category
  const headphoneItems = useMemo(() => {
    const audioItems = items.filter(i =>
      i.category?.toLowerCase().includes('audio') ||
      i.category?.toLowerCase().includes('acoustic') ||
      i.subcategory?.toLowerCase().includes('audio') ||
      i.tags?.some(t => ['headphones', 'earbuds', 'audio', 'sound', 'noise-canceling'].includes(t.toLowerCase()))
    );
    if (audioItems.length > 0) {
      return getUniqueItems(audioItems).slice(0, 8);
    }
    return getUniqueItems(items.slice(2)).slice(0, 8);
  }, [items]);

  // Trending items
  const trendingItems = useMemo(() => {
    if (trending?.recommendations && trending.recommendations.length > 0) {
      return getUniqueItems(trending.recommendations.map(r => r.item)).slice(0, 8);
    }
    return [...items].sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0)).slice(0, 8);
  }, [trending, items]);

  // Saved / Wishlist items
  const savedItemsList = useMemo(() => {
    return wishlist
      .map(id => items.find(i => i.id === id))
      .filter(Boolean) as Item[];
  }, [items, wishlist]);

  // Recently viewed items (from store or local guest items)
  const recentlyViewedItems = useMemo(() => {
    if (clearedRecent) return [];
    if (guestRecentItems && guestRecentItems.length > 0) {
      const fromGuest = guestRecentItems.map(id => items.find(i => i.id === id)).filter(Boolean) as Item[];
      if (fromGuest.length > 0) {
        return getUniqueItems(fromGuest);
      }
    }
    if (recent?.recommendations && recent.recommendations.length > 0) {
      return getUniqueItems(recent.recommendations.map(r => r.item));
    }
    return getUniqueItems(items.slice(0, 6));
  }, [guestRecentItems, recent, items, clearedRecent]);

  // Category cards definition
  const categoryCards = [
    {
      title: 'Tech & Gadgets',
      count: '24 Items',
      category: 'Tech & Gadgets',
      icon: '⚡',
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80',
      description: 'Smart tech, wireless peripherals & accessories'
    },
    {
      title: 'Cameras & Photography',
      count: '18 Items',
      category: 'Cameras & Photography',
      icon: '📷',
      image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
      description: 'Mirrorless cameras, lenses & gimbal stabilizers'
    },
    {
      title: 'Audio & Acoustics',
      count: '22 Items',
      category: 'Audio & Acoustics',
      icon: '🎧',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      description: 'Noise-canceling headphones & studio monitors'
    },
    {
      title: 'Computers & Workstations',
      count: '16 Items',
      category: 'Computers & Workstations',
      icon: '💻',
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80',
      description: 'High performance laptops & desk setups'
    },
    {
      title: 'Wearables',
      count: '15 Items',
      category: 'Wearables',
      icon: '⌚',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      description: 'Smartwatches, biometric rings & fitness trackers'
    },
    {
      title: 'Books',
      count: '32 Items',
      category: 'Books',
      icon: '📚',
      image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
      description: 'Design theory, programming & sci-fi reads'
    },
    {
      title: 'Travel Essentials',
      count: '20 Items',
      category: 'Travel Essentials',
      icon: '🎒',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
      description: 'Backpacks, luggage & mobile power gear'
    },
    {
      title: 'Desk & Peripherals',
      count: '19 Items',
      category: 'Desk & Peripherals',
      icon: '⌨️',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
      description: 'Mechanical keyboards, mice & ergonomic chairs'
    }
  ];

  // Filter items in catalog based on active filters
  const filteredCatalogItems = useMemo(() => {
    return items
      .filter(item => {
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        const matchesSearch =
          !searchQuery.trim() ||
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return (a.price || 0) - (b.price || 0);
        if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
        if (sortBy === 'rating') return (b.averageRating || 0) - (a.averageRating || 0);
        if (sortBy === 'popular') return (b.popularityScore || 0) - (a.popularityScore || 0);
        return 0;
      });
  }, [items, selectedCategory, searchQuery, sortBy]);

  // Filtered items specifically for the Categories view
  const categoryViewItems = useMemo(() => {
    return items
      .filter(item => {
        const matchesCat = activeCategoryTab === 'all' || item.category.toLowerCase().includes(activeCategoryTab.toLowerCase());
        const matchesSearch =
          !categorySearch.trim() ||
          item.title.toLowerCase().includes(categorySearch.toLowerCase()) ||
          item.description?.toLowerCase().includes(categorySearch.toLowerCase()) ||
          item.tags?.some(t => t.toLowerCase().includes(categorySearch.toLowerCase()));
        return matchesCat && matchesSearch;
      });
  }, [items, activeCategoryTab, categorySearch]);

  const handleProductClick = (item: Item) => {
    trackProductWatch(item.id, 15);
    logGuestActivity('VIEW_PRODUCT', item.id, item.category);
    openItemModal(item);
  };

  const handleApplyWeightTuning = () => {
    setIsTuningApplied(true);
    fetchRecommendations();
    setTimeout(() => setIsTuningApplied(false), 2000);
  };

  const totalWishlistValue = useMemo(() => {
    return savedItemsList.reduce((acc, item) => acc + (item.price || 0), 0);
  }, [savedItemsList]);

  // ==========================================
  // VIEW: 1. CATEGORIES EXPLORER VIEW
  // ==========================================
  if (currentView === 'categories') {
    return (
      <div className="flex-1 bg-[#F8FAFC] min-h-screen p-6 lg:p-8">
        <div className="max-w-[1400px] mx-auto space-y-8">
          
          {/* Categories Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
            <div>
              <div className="flex items-center space-x-2">
                <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <LayoutGrid className="w-5 h-5" />
                </span>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Product Categories</h1>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                Browse our catalog organized by AI vector clusters and taxonomies
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
                {categoryCards.length} Categories
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 text-xs font-semibold">
                {items.length} Vector Indexed Products
              </span>
            </div>
          </div>

          {/* Grid of Visual Category Cards */}
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
              Explore Collections
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categoryCards.map((cat) => {
                const isSelected = activeCategoryTab === cat.category;
                return (
                  <div
                    key={cat.title}
                    onClick={() => {
                      setActiveCategoryTab(cat.category);
                      logGuestActivity('BROWSE_CATEGORY', undefined, cat.category);
                    }}
                    className={`relative rounded-2xl overflow-hidden cursor-pointer group border transition-all duration-200 shadow-xs hover:shadow-lg ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-blue-500/10'
                        : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="h-40 relative overflow-hidden bg-slate-900">
                      <img
                        src={cat.image}
                        alt={cat.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                      <div className="absolute top-3 left-3 w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-base">
                        {cat.icon}
                      </div>
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-black/40 backdrop-blur-md text-white text-[10px] font-bold">
                        {cat.count}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <h3 className="text-sm font-bold text-white tracking-tight">{cat.title}</h3>
                        <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{cat.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category Filter Pills & Search */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Category Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setActiveCategoryTab('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    activeCategoryTab === 'all'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All Items ({items.length})
                </button>
                {categoryCards.map((cat) => (
                  <button
                    key={cat.category}
                    onClick={() => setActiveCategoryTab(cat.category)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                      activeCategoryTab === cat.category
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>

              {/* Search Within Category */}
              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="Search in this category..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Category Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {categoryViewItems.length === 0 ? (
                <div className="col-span-full text-center py-16 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-700">No products found</h4>
                  <p className="text-xs text-slate-400">Try adjusting your category filter or search query</p>
                </div>
              ) : (
                categoryViewItems.map((item) => {
                  const isWish = wishlist.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-4 flex flex-col justify-between group shadow-xs hover:shadow-md transition duration-200"
                    >
                      <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3.5 flex items-center justify-center p-4">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                          loading="lazy"
                        />
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs text-slate-400 hover:text-rose-500 transition"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      <div className="flex-1 flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1">
                          {item.category}
                        </span>
                        <h3
                          onClick={() => handleProductClick(item)}
                          className="text-xs font-semibold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition min-h-[32px]"
                        >
                          {item.title}
                        </h3>

                        <div className="flex items-center space-x-1 my-2">
                          <div className="flex text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-400" />
                            ))}
                          </div>
                          <span className="text-[11px] text-slate-400 font-medium">
                            ({item.ratingCount || 42})
                          </span>
                        </div>

                        <div className="mt-auto pt-2.5 flex items-center justify-between border-t border-slate-100">
                          <span className="text-sm font-bold text-slate-900 font-mono">
                            ${item.price?.toFixed(2)}
                          </span>

                          <button
                            onClick={() => {
                              addToCart(item);
                              logGuestActivity('ADD_TO_CART', item.id, item.category);
                            }}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-1.5"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: 2. AI RECOMMENDATIONS CENTER VIEW
  // ==========================================
  if (currentView === 'recommendations') {
    return (
      <div className="flex-1 bg-[#F8FAFC] min-h-screen p-6 lg:p-8">
        <div className="max-w-[1400px] mx-auto space-y-8">
          
          {/* Recommendations Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 lg:p-8 rounded-3xl border border-slate-800 shadow-lg space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Two-Tower Deep Vector ANN Model</span>
                </div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
                  Personalized AI Recommendations
                </h1>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Real-time neural candidate retrieval and ranking powered by 1536-dimensional cosine vector embeddings, co-visitation graph analysis, and multi-tenant affinity scoring.
                </p>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
                  <div className="text-lg font-bold text-emerald-400 font-mono">18ms</div>
                  <div className="text-[10px] text-slate-300 font-semibold uppercase">Median Latency</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
                  <div className="text-lg font-bold text-cyan-400 font-mono">99.4%</div>
                  <div className="text-[10px] text-slate-300 font-semibold uppercase">Vector Cache Hit</div>
                </div>
              </div>
            </div>

            {/* Strategy Selector Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
              {[
                { id: 'hybrid', label: 'Hybrid Multi-Model', desc: '40% CF + 40% CB + 20% Pop', icon: Layers },
                { id: 'collaborative', label: 'Collaborative Filtering', desc: 'Matrix Factorization & Graphs', icon: Users },
                { id: 'content', label: 'Content Vector ANN', desc: '1536-dim Embedding Distance', icon: Cpu },
                { id: 'popularity', label: 'Popularity & Velocity', desc: 'High-conversion items', icon: TrendingUp }
              ].map((strat) => {
                const Icon = strat.icon;
                const isSelected = recStrategy === strat.id;
                return (
                  <button
                    key={strat.id}
                    onClick={() => setRecStrategy(strat.id as any)}
                    className={`p-3.5 rounded-2xl text-left border transition ${
                      isSelected
                        ? 'bg-blue-600/30 border-blue-500 text-white shadow-md shadow-blue-500/10'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold">{strat.label}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">{strat.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Weight Tuner Bar */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Live Neural Weight Adjustment
                </h3>
              </div>
              <button
                onClick={handleApplyWeightTuning}
                disabled={isRefreshingRecs}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRecs ? 'animate-spin' : ''}`} />
                <span>{isTuningApplied ? 'Weights Re-applied!' : 'Re-rank Candidates'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Collaborative Weight</span>
                  <span className="font-mono text-blue-600">{(cfWeight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={cfWeight}
                  onChange={(e) => setCfWeight(parseFloat(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Content Semantic Weight</span>
                  <span className="font-mono text-indigo-600">{(cbWeight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={cbWeight}
                  onChange={(e) => setCbWeight(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Popularity Baseline</span>
                  <span className="font-mono text-amber-600">{(popWeight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={popWeight}
                  onChange={(e) => setPopWeight(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>
          </div>

          {/* AI Recommended Products with Score Breakdown */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                <span>Top Recommended Candidates</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-mono">
                  {recommendedItems.length} items
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {recommendedItems.map((item, idx) => {
                const isWish = wishlist.includes(item.id);
                const score = (0.98 - idx * 0.03).toFixed(2);
                const scorePercent = Math.round(parseFloat(score) * 100);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-4 flex flex-col justify-between group shadow-xs hover:shadow-lg transition duration-200"
                  >
                    <div>
                      {/* Match Score & Strategy Badge */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-[11px] font-bold font-mono">
                          {scorePercent}% Match
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Rank #{idx + 1}
                        </span>
                      </div>

                      {/* Image Area */}
                      <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3 flex items-center justify-center p-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                        />
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs text-slate-400 hover:text-rose-500 transition"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      {/* Title & Category */}
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1 block">
                        {item.category}
                      </span>
                      <h3
                        onClick={() => handleProductClick(item)}
                        className="text-xs font-semibold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition min-h-[32px]"
                      >
                        {item.title}
                      </h3>

                      {/* Score Breakdown Bars */}
                      <div className="my-3 p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                          <span>Vector Distance</span>
                          <span className="font-mono font-bold text-slate-800">{(0.94 - idx * 0.02).toFixed(2)}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${Math.max(20, scorePercent - 5)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                      <span className="text-sm font-bold text-slate-900 font-mono">
                        ${item.price?.toFixed(2)}
                      </span>

                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => {
                            fetchExplanation(`rec_${item.id}`, currentUserId);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition"
                          title="Explain why this product was recommended"
                        >
                          Why?
                        </button>
                        <button
                          onClick={() => {
                            addToCart(item);
                            logGuestActivity('ADD_TO_CART', item.id, item.category);
                          }}
                          className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: 3. SAVED ITEMS / WISHLIST VIEW
  // ==========================================
  if (currentView === 'saved') {
    return (
      <div className="flex-1 bg-[#F8FAFC] min-h-screen p-6 lg:p-8">
        <div className="max-w-[1400px] mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
            <div>
              <div className="flex items-center space-x-2">
                <span className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <Bookmark className="w-5 h-5 fill-rose-500" />
                </span>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Saved Items & Wishlist</h1>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                Keep track of your favorite products. Items saved here train your personalized AI recommendations.
              </p>
            </div>

            {savedItemsList.length > 0 && (
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Value</span>
                  <div className="text-sm font-bold text-slate-900 font-mono">${totalWishlistValue.toFixed(2)}</div>
                </div>
                <button
                  onClick={() => {
                    savedItemsList.forEach(item => addToCart(item));
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-1.5"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Add All to Cart</span>
                </button>
              </div>
            )}
          </div>

          {/* Saved Items List */}
          {savedItemsList.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4 max-w-lg mx-auto shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Your wishlist is empty</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Click the heart icon on any product to save it for later. Your saved items help our recommendation engine learn what you love!
              </p>
              <button
                onClick={() => onSelectView && onSelectView('home')}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Browse Recommended Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {savedItemsList.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-4 flex flex-col justify-between group shadow-xs hover:shadow-md transition duration-200"
                >
                  <div>
                    <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3.5 flex items-center justify-center p-4">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                      />
                      <button
                        onClick={() => toggleWishlist(item.id)}
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shadow-xs hover:bg-rose-100 transition"
                        title="Remove from saved items"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1 block">
                      {item.category}
                    </span>
                    <h3
                      onClick={() => handleProductClick(item)}
                      className="text-xs font-semibold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition min-h-[32px]"
                    >
                      {item.title}
                    </h3>

                    <div className="flex items-center space-x-1 my-2">
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        ({item.ratingCount || 89})
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-2.5 flex items-center justify-between border-t border-slate-100">
                    <span className="text-sm font-bold text-slate-900 font-mono">
                      ${item.price?.toFixed(2)}
                    </span>

                    <button
                      onClick={() => {
                        addToCart(item);
                        logGuestActivity('ADD_TO_CART', item.id, item.category);
                      }}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-1.5"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recommended Based On Your Saved Items */}
          <div className="space-y-4 pt-6">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Recommended Based On Your Saved Items
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {recommendedItems.slice(0, 6).map((item) => (
                <div
                  key={`rec_saved_${item.id}`}
                  onClick={() => handleProductClick(item)}
                  className="bg-white rounded-2xl border border-slate-200/80 p-3 hover:border-blue-300 cursor-pointer group shadow-xs transition"
                >
                  <div className="aspect-square bg-slate-50 rounded-xl p-2 mb-2 flex items-center justify-center">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition"
                    />
                  </div>
                  <h4 className="text-xs font-semibold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                    {item.title}
                  </h4>
                  <p className="text-xs font-bold text-slate-900 font-mono mt-1">
                    ${item.price?.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: 4. RECENTLY VIEWED VIEW
  // ==========================================
  if (currentView === 'recent') {
    return (
      <div className="flex-1 bg-[#F8FAFC] min-h-screen p-6 lg:p-8">
        <div className="max-w-[1400px] mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
            <div>
              <div className="flex items-center space-x-2">
                <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <Clock className="w-5 h-5" />
                </span>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Recently Viewed Products</h1>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                Items you’ve inspected during this session. Viewing items updates your real-time vector embeddings instantly.
              </p>
            </div>

            {recentlyViewedItems.length > 0 && (
              <button
                onClick={() => setClearedRecent(true)}
                className="px-4 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 text-xs font-semibold rounded-xl transition flex items-center space-x-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {/* Recently Viewed Grid */}
          {recentlyViewedItems.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4 max-w-lg mx-auto shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No recent view history</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Click on any product card in the store to view its detailed specifications. Viewed items will be tracked here in real time.
              </p>
              <button
                onClick={() => onSelectView && onSelectView('home')}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Explore Home Storefront
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {recentlyViewedItems.map((item, idx) => {
                const isWish = wishlist.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-4 flex flex-col justify-between group shadow-xs hover:shadow-md transition duration-200"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-semibold text-slate-400 flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{idx === 0 ? 'Just now' : `${idx * 2 + 1}m ago`}</span>
                        </span>
                        <span className="text-[10px] font-bold text-blue-600 uppercase">
                          {item.category}
                        </span>
                      </div>

                      <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3.5 flex items-center justify-center p-4">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                        />
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs text-slate-400 hover:text-rose-500 transition"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      <h3
                        onClick={() => handleProductClick(item)}
                        className="text-xs font-semibold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition min-h-[32px]"
                      >
                        {item.title}
                      </h3>

                      <div className="flex items-center space-x-1 my-2">
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400" />
                          ))}
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium">
                          ({item.ratingCount || 120})
                        </span>
                      </div>
                    </div>

                    <div className="mt-auto pt-2.5 flex items-center justify-between border-t border-slate-100">
                      <span className="text-sm font-bold text-slate-900 font-mono">
                        ${item.price?.toFixed(2)}
                      </span>

                      <button
                        onClick={() => {
                          addToCart(item);
                          logGuestActivity('ADD_TO_CART', item.id, item.category);
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-1.5"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Vector Similar Products */}
          <div className="space-y-4 pt-6">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              People Who Viewed These Also Bought
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {headphoneItems.slice(0, 6).map((item) => (
                <div
                  key={`rec_recent_${item.id}`}
                  onClick={() => handleProductClick(item)}
                  className="bg-white rounded-2xl border border-slate-200/80 p-3 hover:border-blue-300 cursor-pointer group shadow-xs transition"
                >
                  <div className="aspect-square bg-slate-50 rounded-xl p-2 mb-2 flex items-center justify-center">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition"
                    />
                  </div>
                  <h4 className="text-xs font-semibold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                    {item.title}
                  </h4>
                  <p className="text-xs font-bold text-slate-900 font-mono mt-1">
                    ${item.price?.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: 5. DEFAULT HOME & DISCOVER STOREFRONT
  // ==========================================
  return (
    <div className="flex-1 bg-[#F8FAFC] min-h-screen">
      <div className="max-w-[1400px] mx-auto p-6 lg:p-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Main Feed Column (9 cols on xl) */}
          <div className="xl:col-span-9 space-y-8">
            
            {/* Welcome Greeting Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Real-Time AI Personalization Active</span>
                </div>
                <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                  <span>Welcome back, James!</span>
                  <span className="text-2xl">👋</span>
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  Here are personalized recommendations based on your real-time browsing behavior.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onSelectView && onSelectView('landing')}
                  className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-xl border border-indigo-200/80 transition flex items-center space-x-1.5 shadow-2xs"
                  title="Open the classic Veyrivo Platform Home with interactive demo, architecture specs, SDK code, and pricing"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Classic Platform Home</span>
                </button>
                <button
                  onClick={() => onSelectView && onSelectView('recommendations')}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-1.5"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>AI Tuning Engine</span>
                </button>
              </div>
            </div>

            {/* SECTION 1: Recommended for You */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                  <span>Recommended for You</span>
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                </h2>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => onSelectView && onSelectView('recommendations')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5 group"
                  >
                    <span>View all</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </button>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => scrollRow(recRowRef, 'left')}
                      className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollRow(recRowRef, 'right')}
                      className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Products Horizontal Slider */}
              <div
                ref={recRowRef}
                className="flex space-x-4 overflow-x-auto pb-3 pt-1 scrollbar-none scroll-smooth snap-x"
              >
                {recommendedItems.map((item) => {
                  const isWish = wishlist.includes(item.id);
                  const originalPrice = item.attributes?.originalPrice;

                  return (
                    <div
                      key={item.id}
                      className="w-[220px] shrink-0 bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 p-3.5 flex flex-col justify-between group shadow-xs hover:shadow-md transition-all duration-200 snap-start"
                    >
                      {/* Product Image Area */}
                      <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3 flex items-center justify-center p-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                          loading="lazy"
                        />
                        
                        {/* Wishlist quick action */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(item.id);
                          }}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs text-slate-400 hover:text-rose-500 transition"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      {/* Content Area */}
                      <div className="flex-1 flex flex-col">
                        <h3
                          onClick={() => handleProductClick(item)}
                          className="text-xs font-semibold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition min-h-[32px]"
                          title={item.title}
                        >
                          {item.title}
                        </h3>

                        {/* Star Rating */}
                        <div className="flex items-center space-x-1 mt-1.5 mb-2">
                          <div className="flex text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-400" />
                            ))}
                          </div>
                          <span className="text-[11px] text-slate-400 font-medium">
                            ({item.ratingCount?.toLocaleString() || '1,254'})
                          </span>
                        </div>

                        {/* Price & Add to Cart */}
                        <div className="mt-auto pt-2 flex items-center justify-between border-t border-slate-100">
                          <div className="flex items-baseline space-x-1.5">
                            <span className="text-sm font-bold text-slate-900 font-mono">
                              ${item.price?.toFixed(2)}
                            </span>
                            {originalPrice && (
                              <span className="text-[11px] text-slate-400 line-through font-mono">
                                ${originalPrice.toFixed(2)}
                              </span>
                            )}
                          </div>

                          <button
                            onClick={() => {
                              addToCart(item);
                              logGuestActivity('ADD_TO_CART', item.id, item.category);
                            }}
                            className="w-7 h-7 rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-xs transition"
                            title="Add to Cart"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 2: Top Picks in Audio & Acoustics */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                  <span>Top Picks in Audio & Acoustics</span>
                </h2>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => onSelectView && onSelectView('categories')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5 group"
                  >
                    <span>View all</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </button>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => scrollRow(headphoneRowRef, 'left')}
                      className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollRow(headphoneRowRef, 'right')}
                      className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Headphone Product Cards */}
              <div
                ref={headphoneRowRef}
                className="flex space-x-4 overflow-x-auto pb-3 pt-1 scrollbar-none scroll-smooth snap-x"
              >
                {headphoneItems.map((item) => (
                  <div
                    key={item.id}
                    className="w-[200px] shrink-0 bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 p-3.5 flex flex-col justify-between group shadow-xs hover:shadow-md transition-all duration-200 snap-start"
                  >
                    <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3 flex items-center justify-center p-3">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                        loading="lazy"
                      />
                    </div>

                    <div className="flex-1 flex flex-col">
                      <h3
                        onClick={() => handleProductClick(item)}
                        className="text-xs font-semibold text-slate-900 line-clamp-1 hover:text-blue-600 cursor-pointer transition"
                        title={item.title}
                      >
                        {item.title}
                      </h3>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900 font-mono">
                          ${item.price?.toFixed(2)}
                        </span>

                        <button
                          onClick={() => {
                            addToCart(item);
                            logGuestActivity('ADD_TO_CART', item.id, item.category);
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-[11px] font-semibold rounded-lg transition"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 3: Categories for You */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Categories for You
                </h2>
                <button
                  onClick={() => onSelectView && onSelectView('categories')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Explore All Categories &gt;
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                {categoryCards.slice(0, 5).map((cat) => (
                  <div
                    key={cat.title}
                    onClick={() => {
                      logGuestActivity('BROWSE_CATEGORY', undefined, cat.category);
                      if (onSelectView) onSelectView('categories');
                    }}
                    className="relative aspect-4/3 rounded-2xl overflow-hidden cursor-pointer group shadow-xs hover:shadow-md border border-slate-200/60"
                  >
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-3">
                      <span className="text-xs font-bold text-white leading-snug">
                        {cat.title}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 4: Browse All Products Catalog with Filters */}
            <section className="space-y-5 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  All Products Catalog
                </h2>

                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter products..."
                      className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 w-44"
                    />
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
                  >
                    <option value="featured">Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="popular">Most Popular</option>
                  </select>
                </div>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredCatalogItems.map((item) => {
                  const isWish = wishlist.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-3.5 flex flex-col justify-between group shadow-xs hover:shadow-md transition duration-200"
                    >
                      <div className="relative aspect-square w-full rounded-xl bg-slate-50 overflow-hidden mb-3 flex items-center justify-center p-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                          loading="lazy"
                        />
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs text-slate-400 hover:text-rose-500 transition"
                        >
                          <Heart className={`w-3 h-3 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      <div className="flex-1 flex flex-col">
                        <h3
                          onClick={() => handleProductClick(item)}
                          className="text-xs font-semibold text-slate-900 line-clamp-2 hover:text-blue-600 cursor-pointer transition min-h-[30px]"
                        >
                          {item.title}
                        </h3>

                        <div className="flex items-center space-x-1 my-1.5">
                          <div className="flex text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-2.5 h-2.5 fill-amber-400" />
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">
                            ({item.ratingCount || 54})
                          </span>
                        </div>

                        <div className="mt-auto pt-2 flex items-center justify-between border-t border-slate-100">
                          <span className="text-xs font-bold text-slate-900 font-mono">
                            ${item.price?.toFixed(2)}
                          </span>

                          <button
                            onClick={() => {
                              addToCart(item);
                              logGuestActivity('ADD_TO_CART', item.id, item.category);
                            }}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg shadow-xs transition"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

          </div>

          {/* Right Sidebar Widgets Column (3 cols on xl) */}
          <div className="xl:col-span-3 space-y-6">
            
            {/* Recently Viewed Widget */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Recently Viewed
                </h3>
                <button
                  onClick={() => onSelectView && onSelectView('recent')}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                >
                  View all &gt;
                </button>
              </div>

              <div className="space-y-3">
                {recentlyViewedItems.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleProductClick(item)}
                    className="flex items-center space-x-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition group"
                  >
                    <div className="w-12 h-12 rounded-lg bg-slate-50 shrink-0 p-1 flex items-center justify-center border border-slate-100">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-slate-800 truncate group-hover:text-blue-600 transition">
                        {item.title}
                      </h4>
                      <p className="text-xs font-bold text-slate-900 font-mono mt-0.5">
                        ${item.price?.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Saved Items Widget */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Saved Items
                </h3>
                <button
                  onClick={() => onSelectView && onSelectView('saved')}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                >
                  View all &gt;
                </button>
              </div>

              <div className="space-y-3">
                {savedItemsList.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-3">No saved items yet</p>
                ) : (
                  savedItemsList.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleProductClick(item)}
                      className="flex items-center space-x-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition group"
                    >
                      <div className="w-12 h-12 rounded-lg bg-slate-50 shrink-0 p-1 flex items-center justify-center border border-slate-100">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain mix-blend-multiply"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-slate-800 truncate group-hover:text-blue-600 transition">
                          {item.title}
                        </h4>
                        <p className="text-xs font-bold text-slate-900 font-mono mt-0.5">
                          ${item.price?.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Live Personalization Engine Status Badge */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-4 shadow-md border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-400 font-mono">
                    AI Engine Active
                  </span>
                </div>
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/80 font-mono">
                  1536-dim
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Adaptive real-time recommendation vector model tuned to visitor browsing signals with sub-50ms latency.
              </p>

              <button
                onClick={() => onSelectView && onSelectView('analytics')}
                className="w-full flex items-center justify-center space-x-1.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow-xs transition"
              >
                <span>View Analytics Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
