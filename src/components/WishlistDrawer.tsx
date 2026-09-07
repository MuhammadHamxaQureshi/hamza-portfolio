import React from 'react';
import {
  Heart,
  X,
  ShoppingCart,
  Trash2,
  ArrowRight,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    items,
    toggleWishlist,
    addToCart,
    moveWishlistToCart,
    openItemModal,
    theme
  } = useRecommendationStore();

  if (!isWishlistOpen) return null;

  const isDark = theme === 'dark';
  const savedItems = items.filter(i => wishlist.includes(i.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsWishlistOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          className={`w-screen max-w-md ${
            isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
          } border-l flex flex-col`}
        >
          {/* Drawer Header */}
          <div className={`p-6 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-600'}`}>
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Saved Wishlist</h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  {savedItems.length} {savedItems.length === 1 ? 'item' : 'items'} saved for later
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsWishlistOpen(false)}
              className={`p-2 rounded-xl transition ${isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {savedItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                  <Heart className={`w-8 h-8 ${isDark ? 'text-white/20' : 'text-slate-300'}`} />
                </div>
                <div>
                  <h4 className="font-bold text-base">Your wishlist is empty</h4>
                  <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} mt-1 max-w-xs`}>
                    Tap the heart icon on any product or listing to save it and receive algorithmic similarity alerts.
                  </p>
                </div>
              </div>
            ) : (
              savedItems.map(item => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 shadow-sm'
                  } transition flex gap-4`}
                >
                  <img
                    src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80'}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover shrink-0 cursor-pointer"
                    onClick={() => {
                      openItemModal(item);
                      setIsWishlistOpen(false);
                    }}
                  />

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        {item.category}
                      </span>
                      <h4
                        onClick={() => {
                          openItemModal(item);
                          setIsWishlistOpen(false);
                        }}
                        className={`text-sm font-bold truncate cursor-pointer hover:underline ${isDark ? 'text-white' : 'text-slate-900'}`}
                      >
                        {item.title}
                      </h4>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="font-black text-sm text-indigo-500 font-mono">
                          {item.price !== undefined ? `$${item.price.toFixed(2)}` : 'Contact for Quote'}
                        </span>
                        {item.averageRating && (
                          <span className={`text-[11px] ${isDark ? 'text-amber-400' : 'text-amber-600'} font-bold`}>
                            ★ {item.averageRating}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 mt-2 border-t border-dashed border-slate-200 dark:border-white/10">
                      <button
                        onClick={() => {
                          addToCart(item, 1);
                          toggleWishlist(item.id);
                        }}
                        className="flex items-center space-x-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Move to Cart</span>
                      </button>

                      <button
                        onClick={() => toggleWishlist(item.id)}
                        className={`p-1 rounded-lg text-xs ${isDark ? 'text-white/40 hover:text-rose-400' : 'text-slate-400 hover:text-rose-600'} transition`}
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer */}
          {savedItems.length > 0 && (
            <div className={`p-6 border-t ${isDark ? 'border-white/10 bg-[#0A0A0B]' : 'border-slate-200 bg-slate-50'}`}>
              <button
                onClick={moveWishlistToCart}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Move All to Bag</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
