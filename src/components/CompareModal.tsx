import React from 'react';
import {
  Layers,
  X,
  ShoppingCart,
  Trash2,
  CheckCircle,
  Star,
  Sparkles,
  Zap,
  Tag
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const CompareModal: React.FC = () => {
  const {
    compareList,
    isCompareOpen,
    setIsCompareOpen,
    removeFromCompare,
    clearCompare,
    addToCart,
    openItemModal,
    theme
  } = useRecommendationStore();

  if (!isCompareOpen) return null;

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-md"
        onClick={() => setIsCompareOpen(false)}
      />

      <div
        className={`relative w-full max-w-5xl rounded-3xl ${
          isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
        } border p-6 md:p-8 overflow-hidden z-10 flex flex-col max-h-[90vh]`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-white/10 shrink-0">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-2xl ${isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-black tracking-tight">Product & Spec Matrix</h3>
                <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  {compareList.length} / 4 Items
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Side-by-side vector cosine compatibility, attributes, pricing, and ratings
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {compareList.length > 0 && (
              <button
                onClick={clearCompare}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  isDark ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                Clear All
              </button>
            )}
            <button
              onClick={() => setIsCompareOpen(false)}
              className={`p-2 rounded-xl transition ${
                isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-x-auto overflow-y-auto py-6">
          {compareList.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Layers className={`w-12 h-12 mx-auto ${isDark ? 'text-white/20' : 'text-slate-300'}`} />
              <h4 className="font-bold text-base">No items selected for comparison</h4>
              <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} max-w-sm mx-auto`}>
                Click the "Compare" button on any product cards in the storefront to evaluate specifications side-by-side.
              </p>
            </div>
          ) : (
            <div className="min-w-[650px] grid grid-cols-5 gap-4">
              {/* Feature Labels Column */}
              <div className="col-span-1 space-y-6 pt-48 font-bold text-xs">
                <div className={`py-2.5 border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-100 text-slate-400'} uppercase tracking-wider text-[10px]`}>
                  Category
                </div>
                <div className={`py-2.5 border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-100 text-slate-400'} uppercase tracking-wider text-[10px]`}>
                  Price
                </div>
                <div className={`py-2.5 border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-100 text-slate-400'} uppercase tracking-wider text-[10px]`}>
                  Rating & Reviews
                </div>
                <div className={`py-2.5 border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-100 text-slate-400'} uppercase tracking-wider text-[10px]`}>
                  Popularity Index
                </div>
                <div className={`py-2.5 border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-100 text-slate-400'} uppercase tracking-wider text-[10px]`}>
                  Tags & Taxonomy
                </div>
                <div className={`py-2.5 border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-100 text-slate-400'} uppercase tracking-wider text-[10px]`}>
                  Custom Specs
                </div>
              </div>

              {/* Items Columns */}
              {compareList.map(item => (
                <div
                  key={item.id}
                  className={`col-span-1 rounded-2xl p-4 border ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                  } flex flex-col justify-between`}
                >
                  {/* Top Item Card Preview */}
                  <div className="space-y-3 pb-4">
                    <div className="relative">
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80'}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-32 rounded-xl object-cover"
                      />
                      <button
                        onClick={() => removeFromCompare(item.id)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-rose-600 transition backdrop-blur-sm"
                        title="Remove from comparison"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4
                      onClick={() => {
                        openItemModal(item);
                        setIsCompareOpen(false);
                      }}
                      className="font-bold text-xs leading-snug truncate hover:underline cursor-pointer"
                    >
                      {item.title}
                    </h4>

                    <button
                      onClick={() => {
                        addToCart(item, 1);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-md transition"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>Add to Bag</span>
                    </button>
                  </div>

                  {/* Spec Row Details */}
                  <div className="space-y-6 pt-4 font-mono text-xs">
                    <div className={`py-2.5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} truncate font-sans text-xs font-bold text-indigo-500`}>
                      {item.category}
                    </div>

                    <div className={`py-2.5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} font-bold text-sm text-emerald-500`}>
                      {item.price !== undefined ? `$${item.price.toFixed(2)}` : 'N/A'}
                    </div>

                    <div className={`py-2.5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} flex items-center space-x-1 text-xs`}>
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold">{item.averageRating || 4.5}</span>
                      <span className={isDark ? 'text-white/40' : 'text-slate-400'}>({item.ratingCount || 0})</span>
                    </div>

                    <div className={`py-2.5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                      <div className="flex items-center space-x-2">
                        <div className="w-full bg-slate-200 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-500 h-full rounded-full"
                            style={{ width: `${Math.round(item.popularityScore * 100)}%` }}
                          />
                        </div>
                        <span className="font-bold text-[10px]">{Math.round(item.popularityScore * 100)}%</span>
                      </div>
                    </div>

                    <div className={`py-2.5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} flex flex-wrap gap-1`}>
                      {item.tags.slice(0, 3).map(tag => (
                        <span
                          key={tag}
                          className={`text-[9px] px-2 py-0.5 rounded-full font-sans uppercase font-bold ${
                            isDark ? 'bg-white/5 text-white/70' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className={`py-2.5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} text-[11px] font-sans space-y-1`}>
                      {Object.entries(item.attributes || {}).slice(0, 3).map(([k, v]) => (
                        <div key={k} className="truncate">
                          <span className={isDark ? 'text-white/40' : 'text-slate-400'}>{k}: </span>
                          <strong className={isDark ? 'text-white/80' : 'text-slate-700'}>{String(v)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {/* Placeholder Column if < 4 */}
              {Array.from({ length: 4 - compareList.length }).map((_, idx) => (
                <div
                  key={idx}
                  className={`col-span-1 rounded-2xl border-2 border-dashed ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  } flex flex-col items-center justify-center p-6 text-center`}
                >
                  <Layers className={`w-8 h-8 ${isDark ? 'text-white/20' : 'text-slate-300'} mb-2`} />
                  <span className={`text-xs font-bold ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                    Add another item to compare
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
