import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  Building2,
  PhoneCall,
  Coins,
  FileText,
  Clock,
  ArrowRight,
  AlertCircle,
  Copy,
  Check,
  Upload,
  Lock,
  Zap,
  Crown
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { SubscriptionTier, PaymentMethodType } from '../types';

export const SubscriptionModal: React.FC = () => {
  const {
    isSubscriptionModalOpen,
    selectedTierForCheckout,
    setIsSubscriptionModalOpen,
    currentSubscription,
    submitManualPayment,
    pricingPlans,
    theme,
    authSession,
    setIsAuthModalOpen
  } = useRecommendationStore();

  const isDark = theme === 'dark';

  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(selectedTierForCheckout || 'STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('BANK_TRANSFER');
  const [step, setStep] = useState<'SELECT_PLAN' | 'PAYMENT_DETAILS' | 'SUBMIT_RECEIPT' | 'SUCCESS'>('SELECT_PLAN');

  // Form Fields
  const [transactionRef, setTransactionRef] = useState('');
  const [senderName, setSenderName] = useState(authSession?.user?.name || '');
  const [senderAccount, setSenderAccount] = useState('');
  const [receiptNotes, setReceiptNotes] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  React.useEffect(() => {
    if (selectedTierForCheckout) {
      setSelectedTier(selectedTierForCheckout);
      setStep('PAYMENT_DETAILS');
    }
  }, [selectedTierForCheckout, isSubscriptionModalOpen]);

  if (!isSubscriptionModalOpen) return null;

  const currentPlan = pricingPlans.find(p => p.tier === selectedTier) || pricingPlans[1];

  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleClose = () => {
    setIsSubscriptionModalOpen(false);
    setStep('SELECT_PLAN');
    setErrorMessage(null);
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authSession) {
      setIsAuthModalOpen(true, 'signin');
      return;
    }

    if (!transactionRef.trim()) {
      setErrorMessage('Please enter the Transaction ID / Reference Number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const res = await submitManualPayment({
      tier: selectedTier,
      paymentMethod,
      transactionReference: transactionRef.trim(),
      senderAccountName: senderName.trim(),
      senderAccountNumber: senderAccount.trim(),
      receiptNotes: receiptNotes.trim(),
      receiptUrl: receiptUrl.trim() || undefined
    });

    setIsSubmitting(false);

    if (res.success) {
      setStep('SUCCESS');
    } else {
      setErrorMessage(res.error || 'Failed to submit payment verification request.');
    }
  };

  return (
    <div
      id="subscription-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        id="subscription-modal-card"
        className={`w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden my-8 transition-all duration-300 ${
          isDark
            ? 'bg-[#0E0E12] border-white/10 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header Bar */}
        <div className={`px-6 py-5 border-b flex items-center justify-between ${
          isDark ? 'border-white/10 bg-[#131318]' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
              isDark
                ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400'
                : 'bg-indigo-50 border-indigo-200 text-indigo-600'
            }`}>
              <Crown className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">
                {step === 'SELECT_PLAN' && 'Upgrade Veyrivo PersonalizeAI Plan'}
                {step === 'PAYMENT_DETAILS' && `Manual Payment: ${currentPlan.name} Plan ($${currentPlan.price}/mo)`}
                {step === 'SUBMIT_RECEIPT' && 'Submit Payment Receipt & Transaction Proof'}
                {step === 'SUCCESS' && 'Payment Receipt Submitted for Verification'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-400'} font-medium`}>
                Manual verification with instant activation upon receipt approval
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            aria-label="Close Modal"
            className={`p-2 rounded-2xl border transition ${
              isDark
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white/70'
                : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Plan Selector */}
        {step === 'SELECT_PLAN' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pricingPlans.filter(p => p.tier !== 'FREE').map((plan) => {
                const isSelected = selectedTier === plan.tier;
                return (
                  <div
                    key={plan.tier}
                    onClick={() => setSelectedTier(plan.tier)}
                    className={`cursor-pointer rounded-2xl p-5 border-2 transition-all flex flex-col justify-between space-y-4 ${
                      isSelected
                        ? isDark
                          ? 'border-indigo-500 bg-indigo-500/10 shadow-lg'
                          : 'border-indigo-600 bg-indigo-50/50 shadow-md'
                        : isDark
                        ? 'border-white/10 bg-[#14141B] hover:border-white/20'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-indigo-500">
                          {plan.name}
                        </span>
                        {plan.popular && (
                          <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-black">
                            POPULAR
                          </span>
                        )}
                      </div>
                      <div className="mt-2 text-2xl font-black">
                        ${plan.price}
                        <span className="text-xs font-normal opacity-60">/mo</span>
                      </div>
                      <p className={`text-[11px] mt-1.5 leading-snug ${isDark ? 'text-white/60' : 'text-slate-500'}`}>
                        {plan.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/5 space-y-1.5">
                      <div className="text-[11px] font-bold text-emerald-500 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{(plan.quotaLimit / 1000).toLocaleString()}k Recs/mo</span>
                      </div>
                      <div className="text-[11px] font-bold flex items-center gap-1.5 opacity-80">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{plan.websiteLimit === 999 ? 'Unlimited Websites' : `${plan.websiteLimit} Connected Site(s)`}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className={`px-5 py-2.5 rounded-2xl border text-xs font-bold transition ${
                  isDark ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setStep('PAYMENT_DETAILS')}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/30 flex items-center space-x-2"
              >
                <span>Continue to Manual Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Payment Method Details & Bank Info */}
        {step === 'PAYMENT_DETAILS' && (
          <div className="p-6 space-y-6">
            {/* Method Tabs */}
            <div className="space-y-2">
              <label className={`block text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                Choose Payment Channel:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'BANK_TRANSFER' as const, label: 'Bank Wire / IBAN', icon: Building2 },
                  { id: 'EASYPAISA' as const, label: 'Easypaisa', icon: PhoneCall },
                  { id: 'JAZZCASH' as const, label: 'JazzCash', icon: PhoneCall },
                  { id: 'CRYPTO_USDT' as const, label: 'Crypto USDT (TRC20)', icon: Coins }
                ].map((method) => {
                  const Icon = method.icon;
                  const isSelected = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        isSelected
                          ? isDark
                            ? 'bg-indigo-600/20 border-indigo-500 text-white font-bold'
                            : 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold'
                          : isDark
                          ? 'bg-[#14141B] border-white/10 text-white/70 hover:border-white/20'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-2 ${isSelected ? 'text-indigo-500' : 'opacity-60'}`} />
                      <span className="text-[11px] leading-tight">{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Official Destination Account Box */}
            <div className={`p-5 rounded-2xl border ${
              isDark ? 'bg-[#15151F] border-indigo-500/30' : 'bg-indigo-50/70 border-indigo-200'
            } space-y-3.5`}>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-500">
                  Official Receiving Account Details
                </span>
                <span className="text-xs font-bold text-emerald-500">
                  Amount Due: ${currentPlan.price}.00 USD
                </span>
              </div>

              {paymentMethod === 'BANK_TRANSFER' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold opacity-60 block">Bank Name</span>
                    <span className="font-bold">Meezan Bank Ltd (Corporate AI Hub)</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold opacity-60 block">Account Title</span>
                    <span className="font-bold">Veyrivo AI Technologies (Pvt) Ltd</span>
                  </div>
                  <div className="sm:col-span-2 flex items-center justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
                    <div>
                      <span className="text-[10px] uppercase font-bold opacity-60 block">Account / IBAN</span>
                      <span className="font-mono font-bold text-indigo-400">PK82MEZN0001098234509123</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('PK82MEZN0001098234509123', 'iban')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold flex items-center gap-1"
                    >
                      {copiedField === 'iban' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedField === 'iban' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {paymentMethod === 'EASYPAISA' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
                    <div>
                      <span className="text-[10px] uppercase font-bold opacity-60 block">Easypaisa Mobile Account</span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">0300-1234567</span>
                      <span className="text-[10px] block opacity-70">Title: Veyrivo Technologies</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('03001234567', 'ep')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold flex items-center gap-1"
                    >
                      {copiedField === 'ep' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedField === 'ep' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {paymentMethod === 'JAZZCASH' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
                    <div>
                      <span className="text-[10px] uppercase font-bold opacity-60 block">JazzCash Mobile Account</span>
                      <span className="font-mono font-bold text-amber-400 text-sm">0321-7654321</span>
                      <span className="text-[10px] block opacity-70">Title: Veyrivo Technologies</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('03217654321', 'jc')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold flex items-center gap-1"
                    >
                      {copiedField === 'jc' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedField === 'jc' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {paymentMethod === 'CRYPTO_USDT' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
                    <div className="truncate pr-2">
                      <span className="text-[10px] uppercase font-bold opacity-60 block">USDT (TRC-20) Deposit Address</span>
                      <span className="font-mono font-bold text-indigo-400 text-xs truncate block">TX7yKqP9xLzM1234567890abcdefQWERTY</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('TX7yKqP9xLzM1234567890abcdefQWERTY', 'usdt')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold flex items-center gap-1 shrink-0"
                    >
                      {copiedField === 'usdt' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedField === 'usdt' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setStep('SELECT_PLAN')}
                className={`text-xs font-bold ${isDark ? 'text-white/60 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
              >
                ← Back to Plans
              </button>
              <button
                type="button"
                onClick={() => setStep('SUBMIT_RECEIPT')}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/30 flex items-center space-x-2"
              >
                <span>I Have Made The Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Submit Proof Form */}
        {step === 'SUBMIT_RECEIPT' && (
          <form onSubmit={handleSubmitProof} className="p-6 space-y-4">
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className={`p-3 rounded-2xl border text-xs flex items-center space-x-2.5 ${
              isDark ? 'bg-white/5 border-white/10 text-white/80' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Upgrading to <strong className="text-indigo-400">{currentPlan.name} Tier (${currentPlan.price}/mo)</strong>. Please provide your payment reference details.
              </span>
            </div>

            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                Transaction Reference ID / Transfer Hash *
              </label>
              <input
                type="text"
                required
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="e.g. TXN-9842109823 or 0x9f8c...3b1"
                className={`w-full px-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  isDark
                    ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Sender Account Name
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Alex Chen"
                  className={`w-full px-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                    isDark
                      ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Sender Account / Phone / Wallet
                </label>
                <input
                  type="text"
                  value={senderAccount}
                  onChange={(e) => setSenderAccount(e.target.value)}
                  placeholder="e.g. 0300-XXXXXXX or Account #"
                  className={`w-full px-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                    isDark
                      ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                Receipt Screenshot Image URL or Proof Link (Optional)
              </label>
              <input
                type="url"
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                placeholder="https://drive.google.com/... or https://i.imgur.com/..."
                className={`w-full px-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  isDark
                    ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                Additional Notes
              </label>
              <textarea
                rows={2}
                value={receiptNotes}
                onChange={(e) => setReceiptNotes(e.target.value)}
                placeholder="Transferred via mobile app at 3:30 PM..."
                className={`w-full px-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  isDark
                    ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setStep('PAYMENT_DETAILS')}
                className={`text-xs font-bold ${isDark ? 'text-white/60 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/30 flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting Receipt...' : 'Submit For Verification'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Success Message */}
        {step === 'SUCCESS' && (
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-black tracking-tight">
                Payment Submitted Successfully!
              </h3>
              <p className={`text-xs ${isDark ? 'text-white/60' : 'text-slate-600'} max-w-md mx-auto mt-2 leading-relaxed`}>
                Your payment receipt for <strong>{currentPlan.name} Plan</strong> has been dispatched to the admin review queue. Your subscription status is now <strong>PENDING_VERIFICATION</strong> and will be activated upon manual verification.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border text-left text-xs max-w-md mx-auto ${
              isDark ? 'bg-[#14141C] border-white/10' : 'bg-slate-50 border-slate-200'
            } space-y-2`}>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Transaction Ref:</span>
                <span className="font-mono font-bold text-indigo-400">{transactionRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Tier Requested:</span>
                <span className="font-bold">{currentPlan.name} (${currentPlan.price}/mo)</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Method:</span>
                <span className="font-bold">{paymentMethod}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-8 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition"
              >
                Close & Return
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
