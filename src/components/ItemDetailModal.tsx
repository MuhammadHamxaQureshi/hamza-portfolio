import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  ShoppingCart,
  Heart,
  Layers,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Tag,
  MessageSquare,
  Send,
  User,
  Plus,
  Minus
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { ItemCard } from './ItemCard';

export const ItemDetailModal: React.FC = () => {
  const {
    selectedItemForModal,
    closeItemModal,
    similar,
    trackEvent,
    theme,
    addToCart,
    wishlist,
    toggleWishlist,
    addToCompare,
    compareList,
    itemReviews,
    fetchItemReviews,
    submitReview,
    trackProductWatch
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const [selectedTab, setSelectedTab] = useState<'overview' | 'reviews'>('overview');
  const [quantity, setQuantity] = useState<number>(1);
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [actionDone, setActionDone] = useState<boolean>(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);

  useEffect(() => {
    if (selectedItemForModal) {
      fetchItemReviews(selectedItemForModal.id);
      trackProductWatch(selectedItemForModal.id, 25);
    }
  }, [selectedItemForModal, fetchItemReviews, trackProductWatch]);


  if (!selectedItemForModal) return null;

  const item = selectedItemForModal;
  const similarResponse = similar[item.id];
  const isSaved = wishlist.includes(item.id);
  const isCompared = compareList.some(i => i.id === item.id);
  const reviews = itemReviews[item.id] || [];

  const handlePrimaryAction = () => {
    addToCart(item, quantity);
    setActionDone(true);
    setTimeout(() => setActionDone(false), 2000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setIsSubmittingReview(true);
    await submitReview(item.id, rating, reviewComment);
    setReviewComment('');
    setIsSubmittingReview(false);
  };

  return (
    <div className={`fixed inset-0 z-50 ${isDark ? 'bg-[#0A0A0B]/85' : 'bg-slate-900/40'} backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto`}>
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-2xl'} border rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative space-y-8 p-6 md:p-10 no-scrollbar animate-in zoom-in-95 duration-200 transition-colors`}>
        
        {/* Close Button */}
        <button
          onClick={closeItemModal}
          className={`absolute top-6 right-6 p-2.5 rounded-full ${isDark ? 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-200'} border transition z-10`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-white/10 pb-4">
          <button
            onClick={() => setSelectedTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              selectedTab === 'overview'
                ? 'bg-indigo-600 text-white shadow-md'
                : isDark
                ? 'text-white/60 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Product Overview
          </button>
          <button
            onClick={() => setSelectedTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition flex items-center space-x-2 ${
              selectedTab === 'reviews'
                ? 'bg-indigo-600 text-white shadow-md'
                : isDark
                ? 'text-white/60 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Customer Reviews ({reviews.length})</span>
          </button>
        </div>

        {selectedTab === 'overview' ? (
          <>
            {/* Main Item Hero Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left: Image Container */}
              <div className={`relative aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden ${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-100 border-slate-200'} border`}>
                <img
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className={`absolute top-4 left-4 ${isDark ? 'bg-[#0A0A0B]/90 text-indigo-400 border-white/10' : 'bg-white/95 text-indigo-700 border-slate-200 shadow-md'} backdrop-blur border px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest`}>
                  {item.category}
                </div>
              </div>

              {/* Right: Item Metadata & Actions */}
              <div className="flex flex-col justify-between space-y-5">
                <div className="space-y-3.5">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-amber-500 font-mono">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{item.averageRating.toFixed(1)}</span>
                    </div>
                    <span className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>({item.ratingCount} user ratings)</span>
                  </div>

                  <h2 className={`text-2xl md:text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-snug`}>
                    {item.title}
                  </h2>

                  <p className={`text-xs md:text-sm ${isDark ? 'text-white/60' : 'text-slate-600'} leading-relaxed font-medium`}>
                    {item.description}
                  </p>

                  {/* Dynamic Attributes Grid */}
                  {item.attributes && Object.keys(item.attributes).length > 0 && (
                    <div className={`${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} border rounded-2xl p-4 grid grid-cols-2 gap-3 text-xs font-mono`}>
                      {Object.entries(item.attributes).map(([key, val]) => (
                        <div key={key}>
                          <span className={`${isDark ? 'text-white/40' : 'text-slate-400'} uppercase block text-[9px] font-bold tracking-wider`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className={`${isDark ? 'text-white' : 'text-slate-800'} font-bold`}>{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tags */}
                  {item.tags && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.tags.map(t => (
                        <span key={t} className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'bg-white/5 text-white/60 border-white/10' : 'bg-slate-100 text-slate-600 border-slate-200'} px-3 py-1 rounded-full border`}>
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Price & Primary Call to Action */}
                <div className={`pt-5 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} space-y-4`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'} block font-bold uppercase tracking-widest`}>Pricing / Valuation</span>
                      <span className={`text-2xl md:text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-mono tracking-tight`}>
                        {item.price !== undefined ? `$${item.price.toLocaleString()}` : 'Free Tier'}
                      </span>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center space-x-2">
                      <div className={`flex items-center rounded-2xl border ${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-100 border-slate-200'} p-1`}>
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className={`p-1.5 rounded-xl ${isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-white text-slate-800'}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-mono font-bold text-xs">{quantity}</span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className={`p-1.5 rounded-xl ${isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-white text-slate-800'}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className={`p-3 rounded-2xl border transition ${
                        isSaved
                          ? 'bg-rose-500 text-white border-rose-400'
                          : isDark
                            ? 'bg-white/5 text-white/60 hover:text-rose-400 border-white/10'
                            : 'bg-slate-100 text-slate-600 hover:text-rose-500 border-slate-200'
                      }`}
                      title={isSaved ? 'Remove from Saved' : 'Save to Wishlist'}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      onClick={() => addToCompare(item)}
                      className={`p-3 rounded-2xl border transition ${
                        isCompared
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : isDark
                            ? 'bg-white/5 text-white/60 hover:text-indigo-400 border-white/10'
                            : 'bg-slate-100 text-slate-600 hover:text-indigo-600 border-slate-200'
                      }`}
                      title="Compare specs"
                    >
                      <Layers className="w-4 h-4" />
                    </button>

                    <button
                      onClick={handlePrimaryAction}
                      className={`flex-1 flex items-center justify-center space-x-2 py-3.5 rounded-2xl ${
                        isDark ? 'bg-white hover:bg-white/90 text-black' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                      } font-bold text-xs uppercase tracking-wider shadow-lg transition`}
                    >
                      {actionDone ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>Added to Cart!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          <span>Add to Cart ({quantity})</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Reviews Tab */
          <div className="space-y-6">
            {/* Write a Review Card */}
            <form onSubmit={handleReviewSubmit} className={`p-5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'} space-y-4`}>
              <h4 className="font-bold text-sm">Write a Verified Customer Review</h4>
              
              <div className="flex items-center space-x-3">
                <span className={`text-xs ${isDark ? 'text-white/60' : 'text-slate-500'} font-bold`}>Your Rating:</span>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1 text-amber-400 hover:scale-110 transition"
                    >
                      <Star className={`w-5 h-5 ${rating >= star ? 'fill-current' : 'opacity-30'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                placeholder="Share your experience with build quality, acoustics, software drivers, or performance..."
                rows={3}
                className={`w-full p-3.5 rounded-xl text-xs border ${
                  isDark ? 'bg-[#0A0A0B] border-white/10 text-white placeholder-white/30' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />

              <button
                type="submit"
                disabled={isSubmittingReview || !reviewComment.trim()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-2 shadow-md transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Review</span>
              </button>
            </form>

            {/* Existing Reviews List */}
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className={`text-xs text-center py-6 ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                  No customer reviews yet. Be the first to review this product!
                </p>
              ) : (
                reviews.map(rev => (
                  <div
                    key={rev.id}
                    className={`p-4 rounded-2xl border ${isDark ? 'bg-[#0A0A0B] border-white/5' : 'bg-slate-50 border-slate-200'} space-y-2`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={rev.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                          alt={rev.userName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span className="font-bold text-xs">{rev.userName}</span>
                        {rev.verifiedBuyer && (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center space-x-1">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            <span>Verified Buyer</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-1 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>

                    <p className={`text-xs leading-relaxed ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Similar Items (Loaded via Vector Cosine Similarity) */}
        <div className={`pt-6 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} space-y-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-widest flex items-center space-x-2`}>
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Similar Items Recommended for You</span>
              </h3>
              <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
                Identified via 1536-dim embedding cosine similarity and attribute clustering.
              </p>
            </div>
            {similarResponse && (
              <span className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-400'} font-mono font-bold`}>
                {similarResponse.latencyMs}ms latency
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {similarResponse?.recommendations?.slice(0, 4).map((rec) => (
              <ItemCard
                key={rec.id}
                item={rec.item}
                recommendation={rec}
                variant="compact"
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

