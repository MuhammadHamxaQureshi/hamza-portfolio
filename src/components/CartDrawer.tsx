import React, { useState } from 'react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Tag,
  CheckCircle2,
  ShoppingBag
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    setIsCheckoutOpen,
    personalized,
    items,
    addToCart,
    theme
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoError, setPromoError] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.item.price || 0) * item.quantity, 0);
  const tax = Number((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15;
  const discount = appliedPromo ? Number((subtotal * (promoDiscount / 100)).toFixed(2)) : 0;
  const total = Number(Math.max(0, subtotal + tax + shipping - discount).toFixed(2));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const code = promoCode.trim().toUpperCase();
    if (code === 'VEYRIVO20' || code === 'AI20') {
      setAppliedPromo(code);
      setPromoDiscount(20);
      setPromoCode('');
    } else if (code === 'FREESHIP') {
      setAppliedPromo(code);
      setPromoDiscount(10);
      setPromoCode('');
    } else {
      setPromoError('Invalid promo code. Try VEYRIVO20 or FREESHIP');
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Cross-sell suggestions from engine or general catalog (items not currently in cart)
  const cartItemIds = new Set(cart.map(c => c.item.id));
  const crossSellItems = (personalized?.recommendations?.map(r => r.item) || items)
    .filter(item => !cartItemIds.has(item.id))
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className={`absolute inset-0 transition-opacity backdrop-blur-sm ${
          isDark ? 'bg-black/70' : 'bg-slate-900/40'
        }`}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          className={`w-screen max-w-md ${
            isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
          } border-l flex flex-col`}
        >
          {/* Header */}
          <div className={`px-6 py-5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between`}>
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold tracking-tight">Shopping Bag</h2>
                <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                    isDark ? 'text-red-400/80 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'
                  } transition`}
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setIsCartOpen(false)}
                className={`p-2 rounded-xl ${
                  isDark ? 'hover:bg-white/10 text-white/60 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
                } transition`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Cart Items Scroll Container */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-white/5 border border-white/10 text-white/30' : 'bg-slate-100 border border-slate-200 text-slate-400'
                }`}>
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Your cart is empty</h3>
                  <p className={`text-xs mt-1 max-w-xs ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                    Discover personalized items tailored to your vector affinity profile and add them to your bag.
                  </p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-500/20"
                >
                  Explore Storefront
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((cartItem) => {
                  const { item, quantity } = cartItem;
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border ${
                        isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'
                      } flex items-center space-x-3.5 transition group`}
                    >
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80'}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-white/10"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h4 className="text-xs font-bold truncate pr-2" title={item.title}>
                            {item.title}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className={`p-1 rounded-md ${
                              isDark ? 'text-white/30 hover:text-red-400 hover:bg-red-500/10' : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                            } transition`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                          {item.category}
                        </span>

                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-black font-mono">
                            ${((item.price || 0) * quantity).toFixed(2)}
                          </span>

                          <div className={`flex items-center space-x-1 border ${
                            isDark ? 'border-white/10 bg-[#0A0A0B]' : 'border-slate-200 bg-white'
                          } rounded-lg p-0.5`}>
                            <button
                              onClick={() => updateCartQuantity(item.id, quantity - 1)}
                              className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white transition"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold px-2 min-w-[20px] text-center font-mono">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.id, quantity + 1)}
                              className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white transition"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* AI Cross-Sell Recommendations */}
                {crossSellItems.length > 0 && (
                  <div className={`pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} space-y-2.5`}>
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-indigo-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Frequently Bought Together</span>
                    </div>
                    <div className="space-y-2">
                      {crossSellItems.map(rec => (
                        <div
                          key={rec.id}
                          className={`p-2.5 rounded-xl border flex items-center justify-between ${
                            isDark ? 'bg-white/5 border-white/5 hover:border-indigo-500/30' : 'bg-slate-100/70 border-slate-200'
                          } transition text-xs`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                            <img
                              src={rec.imageUrl}
                              alt={rec.title}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                            />
                            <div className="truncate">
                              <p className="font-bold truncate text-[11px]">{rec.title}</p>
                              <p className={`text-[10px] font-mono ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                                ${rec.price?.toFixed(2)}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => addToCart(rec)}
                            className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 font-bold text-[10px] border border-indigo-500/30 transition flex-shrink-0"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer & Checkout Action */}
          {cart.length > 0 && (
            <div className={`p-6 border-t ${isDark ? 'border-white/10 bg-[#0A0A0B]' : 'border-slate-200 bg-slate-50'} space-y-4`}>
              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="flex space-x-2">
                <div className="relative flex-1">
                  <Tag className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    type="text"
                    placeholder="Promo code (e.g. VEYRIVO20)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs ${
                      isDark ? 'bg-white/5 border-white/10 text-white placeholder-white/30' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                    } border focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono`}
                  />
                </div>
                <button
                  type="submit"
                  className={`px-3 py-2 rounded-xl text-xs font-bold ${
                    isDark ? 'bg-white/10 hover:bg-white/15 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                  } transition`}
                >
                  Apply
                </button>
              </form>

              {appliedPromo && (
                <div className="flex items-center justify-between text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Coupon <strong>{appliedPromo}</strong> applied ({promoDiscount}%)</span>
                  </div>
                  <button onClick={() => { setAppliedPromo(null); setPromoDiscount(0); }} className="text-[10px] text-white/50 hover:text-white">
                    Remove
                  </button>
                </div>
              )}

              {promoError && (
                <p className="text-[11px] text-red-400 font-medium">{promoError}</p>
              )}

              {/* Cost Breakdown */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className={isDark ? 'text-white/60' : 'text-slate-500'}>Subtotal</span>
                  <span className="font-mono font-medium">${subtotal.toFixed(2)}</span>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({promoDiscount}%)</span>
                    <span className="font-mono">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className={isDark ? 'text-white/60' : 'text-slate-500'}>Estimated Tax (8%)</span>
                  <span className="font-mono font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-white/60' : 'text-slate-500'}>Shipping</span>
                  <span className="font-mono font-medium">
                    {shipping === 0 ? <strong className="text-emerald-400 font-sans">FREE</strong> : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className={`pt-2 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} flex justify-between text-sm font-bold`}>
                  <span>Total Due</span>
                  <span className="font-mono text-base font-black text-indigo-400">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition shadow-xl shadow-indigo-600/25"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center space-x-2 text-[10px] text-white/40">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>256-Bit SSL Encrypted & Vector-Linked Purchase</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
