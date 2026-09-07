import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  Filter,
  Sliders,
  Sparkles,
  ArrowUpDown,
  Tag,
  Star,
  ShoppingCart,
  Heart,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { Item } from '../types';

export const SearchModal: React.FC = () => {
  const {
    isSearchModalOpen,
    setIsSearchModalOpen,
    items,
    openItemModal,
    addToCart,
    toggleWishlist,
    wishlist,
    addToCompare,
    theme
  } = useRecommendationStore();

  const isDark = theme === 'dark';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [priceRange, setPriceRange] = useState<number>(4000);
  const [sortBy, setSortBy] = useState<'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'popularity'>('relevance');

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchModalOpen) {
        setIsSearchModalOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchModalOpen, setIsSearchModalOpen]);

  if (!isSearchModalOpen) return null;

  const categories = ['all', ...Array.from(new Set(items.map(i => i.category)))];
  const allTags = Array.from(new Set(items.flatMap(i => i.tags || []))).slice(0, 12);

  const filteredItems = items
    .filter(item => {
      const matchQuery =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchTag = selectedTag === 'all' || item.tags.includes(selectedTag);
      const matchRating = (item.averageRating || 0) >= minRating;
      const matchPrice = (item.price || 0) <= priceRange;

      return matchQuery && matchCategory && matchTag && matchRating && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
      if (sortBy === 'rating') return (b.averageRating || 0) - (a.averageRating || 0);
      if (sortBy === 'popularity') return (b.popularityScore || 0) - (a.popularityScore || 0);
      return 0; // relevance
    });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-4 sm:p-6 lg:p-10 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-md"
        onClick={() => setIsSearchModalOpen(false)}
      />

      <div
        className={`relative w-full max-w-4xl rounded-3xl ${
          isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
        } border overflow-hidden z-10 flex flex-col max-h-[85vh] mt-4 sm:mt-10`}
      >
        {/* Search Input Bar */}
        <div className={`p-5 border-b ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'} flex items-center gap-3`}>
          <Search className="w-5 h-5 text-indigo-500 shrink-0" />
          <input
            type="text"
            placeholder="Search items, categories, tags, or hardware specs... (Press ESC to close)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            autoFocus
            className={`w-full bg-transparent text-base md:text-lg font-medium focus:outline-none ${
              isDark ? 'text-white placeholder-white/30' : 'text-slate-900 placeholder-slate-400'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className={`p-1.5 rounded-lg text-xs ${isDark ? 'hover:bg-white/10 text-white/50' : 'hover:bg-slate-200 text-slate-400'}`}
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setIsSearchModalOpen(false)}
            className={`p-2 rounded-xl transition ${
              isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-slate-200 text-slate-400 hover:text-slate-700'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Faceted Filters Strip */}
        <div className={`px-6 py-3.5 border-b ${isDark ? 'border-white/5 bg-[#0A0A0B]' : 'border-slate-100 bg-white'} space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Category Filter */}
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                Category:
              </span>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isDark
                      ? 'bg-white/5 text-white/60 hover:bg-white/10'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort Mode Dropdown */}
            <div className="flex items-center space-x-2 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-500" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className={`text-xs font-bold rounded-xl px-2.5 py-1 border ${
                  isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
                } focus:outline-none`}
              >
                <option value="relevance">Algorithmic Relevance</option>
                <option value="popularity">Popularity Score</option>
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Secondary Quick Tags */}
          <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pt-1">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
              Tags:
            </span>
            <button
              onClick={() => setSelectedTag('all')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                selectedTag === 'all'
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                  : isDark
                  ? 'text-white/40 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All Tags
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition ${
                  selectedTag === tag
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-white/5 text-white/60 hover:bg-white/10'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold pb-2">
            <span className={isDark ? 'text-white/50' : 'text-slate-500'}>
              {filteredItems.length} {filteredItems.length === 1 ? 'match' : 'matches'} found
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Search className={`w-12 h-12 mx-auto ${isDark ? 'text-white/20' : 'text-slate-300'}`} />
              <h4 className="font-bold text-base">No items match your filter</h4>
              <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                Try adjusting your search keywords or resetting the category filter.
              </p>
            </div>
          ) : (
            filteredItems.map(item => {
              const isSaved = wishlist.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 hover:border-indigo-500/40' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 shadow-sm'
                  } transition flex items-center justify-between gap-4 group`}
                >
                  <div
                    className="flex items-center space-x-4 flex-1 min-w-0 cursor-pointer"
                    onClick={() => {
                      openItemModal(item);
                      setIsSearchModalOpen(false);
                    }}
                  >
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80'}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                          {item.category}
                        </span>
                        {item.averageRating && (
                          <span className={`text-[11px] font-bold flex items-center space-x-1 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                            <Star className="w-3 h-3 fill-current" />
                            <span>{item.averageRating}</span>
                          </span>
                        )}
                      </div>
                      <h4 className={`text-sm font-bold truncate group-hover:text-indigo-500 transition ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {item.title}
                      </h4>
                      <p className={`text-xs truncate ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="font-black text-sm text-indigo-500 font-mono">
                      {item.price !== undefined ? `$${item.price.toFixed(2)}` : 'Quote'}
                    </span>

                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className={`p-2 rounded-xl border transition ${
                        isSaved
                          ? 'bg-rose-500/20 text-rose-500 border-rose-500/40'
                          : isDark
                          ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white/50 hover:text-white'
                          : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-700'
                      }`}
                      title={isSaved ? 'Remove from Saved' : 'Save to Wishlist'}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      onClick={() => addToCompare(item)}
                      className={`p-2 rounded-xl border transition ${
                        isDark
                          ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white/50 hover:text-white'
                          : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-700'
                      }`}
                      title="Add to Compare"
                    >
                      <Layers className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => addToCart(item, 1)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 shadow-md transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
