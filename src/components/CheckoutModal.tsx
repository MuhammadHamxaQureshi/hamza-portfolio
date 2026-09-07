import React, { useState } from 'react';
import {
  X,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Lock,
  ArrowRight,
  ArrowLeft,
  Truck,
  Sparkles,
  ShoppingBag,
  Download,
  Printer,
  Copy,
  Check,
  Coins,
  QrCode
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { Order } from '../types';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    currentUser,
    processPayment,
    activeOrderForReceipt,
    setActiveOrderForReceipt,
    theme,
    items
  } = useRecommendationStore();

  const isDark = theme === 'dark';

  const [step, setStep] = useState<'shipping' | 'payment' | 'processing' | 'success'>('shipping');
  const [copiedId, setCopiedId] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Customer Form Data
  const [customer, setCustomer] = useState({
    name: currentUser?.name || 'Alex Rivera',
    email: currentUser?.email || 'alex.rivera@techstudio.io',
    address: '450 Innovation Parkway, Suite 800',
    city: 'San Francisco',
    state: 'CA',
    zip: '94105',
    country: 'United States'
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'google_pay' | 'crypto'>('card');
  const [cardData, setCardData] = useState({
    number: '4242 •••• •••• 4242',
    name: customer.name,
    expiry: '12/28',
    cvc: '888'
  });

  if (!isCheckoutOpen && !activeOrderForReceipt) return null;

  const currentOrderToDisplay: Order | null = activeOrderForReceipt;

  const subtotal = cart.reduce((sum, item) => sum + (item.item.price || 0) * item.quantity, 0);
  const tax = Number((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 150 ? 0 : 15;
  const total = Number((subtotal + tax + shipping).toFixed(2));

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setActiveOrderForReceipt(null);
    setStep('shipping');
  };

  const handlePayNow = async () => {
    setCheckoutError(null);
    setStep('processing');
    setIsProcessing(true);

    try {
      // Simulate real-time fraud scoring and bank authorization latency
      await new Promise(resolve => setTimeout(resolve, 1400));

      const result = await processPayment({
        customer,
        paymentMethod,
        paymentDetails: {
          last4: cardData.number.slice(-4).replace(/[^0-9]/g, '') || '4242',
          brand: paymentMethod === 'card' ? 'Visa Enterprise' : paymentMethod === 'crypto' ? 'USDC (Solana)' : 'Digital Wallet'
        },
        shipping,
        discount: 0
      });

      setIsProcessing(false);

      if (result.success && result.order) {
        setStep('success');
      } else {
        setCheckoutError(result.error || 'Payment gateway declined authorization');
        setStep('payment');
      }
    } catch (err: any) {
      setIsProcessing(false);
      setCheckoutError(err.message || 'Payment system error');
      setStep('payment');
    }
  };

  const handleCopyOrderId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className={`fixed inset-0 backdrop-blur-md transition-opacity ${
          isDark ? 'bg-black/80' : 'bg-slate-900/50'
        }`}
      />

      <div
        className={`relative max-w-2xl w-full rounded-3xl ${
          isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
        } border overflow-hidden animate-in zoom-in-95 duration-200 z-10`}
      >
        {/* Top Header */}
        <div className={`px-6 py-5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between`}>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                {step === 'success' || currentOrderToDisplay ? 'Order Confirmation & Invoice' : 'Secure Checkout'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                {step === 'success' || currentOrderToDisplay ? 'Payment Complete & Ingested to Recommendation Engine' : 'End-to-End Encrypted Transaction'}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className={`p-2 rounded-xl ${
              isDark ? 'hover:bg-white/10 text-white/60 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
            } transition`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator (when not in success receipt) */}
        {!currentOrderToDisplay && step !== 'success' && (
          <div className={`px-6 py-3 border-b ${isDark ? 'border-white/5 bg-white/[0.02]' : 'border-slate-100 bg-slate-50'} flex items-center justify-between text-xs font-semibold`}>
            <div className="flex items-center space-x-2">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                step === 'shipping' ? 'bg-indigo-600 text-white' : 'bg-emerald-500 text-white'
              }`}>
                {step === 'shipping' ? '1' : '✓'}
              </span>
              <span className={step === 'shipping' ? 'text-indigo-400 font-bold' : isDark ? 'text-white/60' : 'text-slate-600'}>
                Shipping Details
              </span>
            </div>

            <div className={`w-8 h-[1px] ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />

            <div className="flex items-center space-x-2">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                step === 'payment' ? 'bg-indigo-600 text-white' : isDark ? 'bg-white/10 text-white/40' : 'bg-slate-200 text-slate-500'
              }`}>
                2
              </span>
              <span className={step === 'payment' ? 'text-indigo-400 font-bold' : isDark ? 'text-white/40' : 'text-slate-400'}>
                Payment & Review
              </span>
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 md:p-8 space-y-6">

          {/* STEP 1: Shipping Details */}
          {step === 'shipping' && !currentOrderToDisplay && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>Full Name</label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>Email Address</label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>Street Address</label>
                  <input
                    type="text"
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>City</label>
                  <input
                    type="text"
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>State</label>
                    <input
                      type="text"
                      value={customer.state}
                      onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border ${
                        isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                      } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>ZIP Code</label>
                    <input
                      type="text"
                      value={customer.zip}
                      onChange={(e) => setCustomer({ ...customer, zip: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border ${
                        isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                      } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                  </div>
                </div>
              </div>

              {/* Order Items Mini Summary */}
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Order Summary ({cart.length} items)</span>
                  <span className="font-mono text-indigo-400">${total.toFixed(2)}</span>
                </div>
                <div className="flex -space-x-2 overflow-hidden py-1">
                  {cart.map((c) => (
                    <img
                      key={c.item.id}
                      src={c.item.imageUrl}
                      alt={c.item.title}
                      referrerPolicy="no-referrer"
                      className="inline-block h-9 w-9 rounded-lg object-cover ring-2 ring-[#0F0F12]"
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStep('payment')}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition shadow-xl shadow-indigo-600/25"
              >
                <span>Continue to Payment Method</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: Payment Method & Review */}
          {step === 'payment' && !currentOrderToDisplay && (
            <div className="space-y-5">
              {checkoutError && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
                  {checkoutError}
                </div>
              )}

              {/* Payment Tabs */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center space-y-1.5 transition ${
                    paymentMethod === 'card'
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                      : isDark
                      ? 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Credit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center space-y-1.5 transition ${
                    paymentMethod === 'apple_pay'
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                      : isDark
                      ? 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Apple / Google Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('crypto')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center space-y-1.5 transition ${
                    paymentMethod === 'crypto'
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                      : isDark
                      ? 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  <span>USDC / Crypto</span>
                </button>
              </div>

              {/* Card Form */}
              {paymentMethod === 'card' && (
                <div className={`p-5 rounded-2xl border ${isDark ? 'bg-gradient-to-br from-[#181820] to-[#0d0d10] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-4`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold uppercase tracking-wider text-indigo-400">Card Details</span>
                    <span className={`text-[11px] font-mono ${isDark ? 'text-white/40' : 'text-slate-400'}`}>Test Mode Active (Any card works)</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>Card Number</label>
                    <div className="relative">
                      <CreditCard className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                      <input
                        type="text"
                        value={cardData.number}
                        onChange={(e) => setCardData({ ...cardData, number: e.target.value })}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border ${
                          isDark ? 'bg-white/5 border-white/10 text-white font-mono' : 'bg-white border-slate-200 text-slate-900 font-mono'
                        } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1.5">
                      <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>Expiry (MM/YY)</label>
                      <input
                        type="text"
                        value={cardData.expiry}
                        onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border ${
                          isDark ? 'bg-white/5 border-white/10 text-white font-mono' : 'bg-white border-slate-200 text-slate-900 font-mono'
                        } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={`block font-bold ${isDark ? 'text-white/70' : 'text-slate-700'}`}>CVC / CVV</label>
                      <input
                        type="text"
                        value={cardData.cvc}
                        onChange={(e) => setCardData({ ...cardData, cvc: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border ${
                          isDark ? 'bg-white/5 border-white/10 text-white font-mono' : 'bg-white border-slate-200 text-slate-900 font-mono'
                        } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'apple_pay' && (
                <div className={`p-6 rounded-2xl border text-center space-y-2 ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-xs font-bold">1-Click Express Checkout Ready</p>
                  <p className={`text-[11px] ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    Biometric authentication will confirm billing to {customer.email} instantly.
                  </p>
                </div>
              )}

              {paymentMethod === 'crypto' && (
                <div className={`p-6 rounded-2xl border text-center space-y-2 ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                  <QrCode className="w-8 h-8 mx-auto text-indigo-400" />
                  <p className="text-xs font-bold">Solana & EVM USDC Instant Settlement</p>
                  <p className={`text-[11px] font-mono ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    Simulated zero-gas smart contract escrow
                  </p>
                </div>
              )}

              {/* Order Total Overview */}
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-2 text-xs`}>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-white/60' : 'text-slate-500'}>Subtotal</span>
                  <span className="font-mono">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-white/60' : 'text-slate-500'}>Estimated Tax & Duties</span>
                  <span className="font-mono">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-white/60' : 'text-slate-500'}>Priority Shipping</span>
                  <span className="font-mono">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className={`pt-2 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} flex justify-between font-bold text-sm`}>
                  <span>Total Amount</span>
                  <span className="font-mono text-base font-black text-indigo-400">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className={`px-4 py-3.5 rounded-2xl border ${
                    isDark ? 'border-white/10 hover:bg-white/5 text-white/70' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  } transition text-xs font-bold flex items-center space-x-1.5`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handlePayNow}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition shadow-xl shadow-emerald-600/25"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authorize & Complete Payment (${total.toFixed(2)})</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Processing Animation */}
          {step === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin flex items-center justify-center" />
              <div className="space-y-1">
                <h3 className="text-base font-bold">Authorizing Payment & Recording Interactions...</h3>
                <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
                  Ingesting vector telemetry, updating collaborative filtering weights, and minting receipt.
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: Payment Complete Confirmation / Digital Receipt */}
          {(step === 'success' || currentOrderToDisplay) && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Success Badge */}
              <div className="text-center space-y-2">
                <div className="w-14 h-14 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black tracking-tight">Payment Complete & Verified!</h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-600'}`}>
                  Thank you for your order. A digital confirmation receipt has been issued and tracked.
                </p>
              </div>

              {/* Order Info Bar */}
              {(() => {
                const order = currentOrderToDisplay || activeOrderForReceipt;
                if (!order) return null;

                return (
                  <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-3`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                          Order Reference
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-black text-indigo-400">#{order.id}</span>
                          <button
                            onClick={() => handleCopyOrderId(order.id)}
                            className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white transition"
                          >
                            {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                          Delivery Tracking
                        </span>
                        <p className="text-xs font-mono font-bold text-emerald-400">{order.trackingNumber}</p>
                      </div>
                    </div>

                    <div className={`pt-3 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} grid grid-cols-2 md:grid-cols-3 gap-3 text-xs`}>
                      <div>
                        <span className={`text-[10px] uppercase font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} block`}>Customer</span>
                        <p className="font-bold">{order.customer.name}</p>
                        <p className={`text-[11px] ${isDark ? 'text-white/50' : 'text-slate-500'}`}>{order.customer.email}</p>
                      </div>

                      <div>
                        <span className={`text-[10px] uppercase font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} block`}>Destination</span>
                        <p className="font-bold">{order.customer.city}, {order.customer.state || 'CA'}</p>
                        <p className={`text-[11px] ${isDark ? 'text-white/50' : 'text-slate-500'}`}>{order.customer.country}</p>
                      </div>

                      <div>
                        <span className={`text-[10px] uppercase font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} block`}>Payment Method</span>
                        <p className="font-bold uppercase font-mono text-[11px]">{order.paymentDetails?.brand || order.paymentMethod}</p>
                        <p className={`text-[11px] ${isDark ? 'text-white/50' : 'text-slate-500'}`}>•••• {order.paymentDetails?.last4 || '4242'}</p>
                      </div>
                    </div>

                    {/* Itemized List */}
                    <div className={`pt-3 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} space-y-2`}>
                      <span className={`text-[10px] uppercase font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} block`}>
                        Purchased Items ({order.items.length})
                      </span>
                      {order.items.map((it) => (
                        <div key={it.item.id} className="flex items-center justify-between text-xs py-1">
                          <div className="flex items-center space-x-2.5">
                            <img
                              src={it.item.imageUrl}
                              alt={it.item.title}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-lg object-cover"
                            />
                            <div>
                              <p className="font-bold text-[11px]">{it.item.title}</p>
                              <p className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'}`}>Qty: {it.quantity}</p>
                            </div>
                          </div>
                          <span className="font-mono font-bold">${((it.item.price || 0) * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div className={`pt-3 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} flex justify-between items-center text-sm font-bold`}>
                      <span>Total Paid</span>
                      <span className="font-mono text-base font-black text-emerald-400">${order.total.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })()}

              {/* Recommendation engine feedback notice */}
              <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs">
                <Sparkles className="w-4 h-4 flex-shrink-0" />
                <span>
                  <strong>Engine Feedback Applied:</strong> Your user profile vectors and purchase affinities have been updated in real-time.
                </span>
              </div>

              {/* Receipt Action Buttons */}
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className={`flex-1 py-3 rounded-xl border ${
                    isDark ? 'border-white/10 hover:bg-white/5 text-white/80' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  } transition text-xs font-bold flex items-center justify-center space-x-2`}
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt / PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/25"
                >
                  <span>Continue Exploring</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
