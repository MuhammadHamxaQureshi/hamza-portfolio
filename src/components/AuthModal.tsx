import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Shield,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  LayoutDashboard,
  Crown,
  Laptop,
  Headphones,
  Palette
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authMode,
    setIsAuthModalOpen,
    login,
    signup,
    theme,
    setActiveTab
  } = useRecommendationStore();

  const isDark = theme === 'dark';

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(authMode === 'forgot_password' ? 'forgot' : (authMode || 'signin'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Customer' | 'Admin'>('Customer');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Computers & Workstations',
    'Audio & Acoustics'
  ]);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [forgotEmailSent, setForgotEmailSent] = useState(false);

  // Sync mode with store when opened
  React.useEffect(() => {
    if (authMode === 'forgot_password') {
      setMode('forgot');
    } else if (authMode) {
      setMode(authMode);
    }
    setErrorMessage(null);
    setSuccessMessage(null);
    setForgotEmailSent(false);
  }, [authMode, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) {
      setErrorMessage('Please provide your email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMessage('Successfully signed in!');
      if (email.toLowerCase().includes('admin')) {
        setActiveTab('admin');
      }
    } else {
      setErrorMessage(res.error || 'Failed to authenticate.');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      setErrorMessage('Please fill in both your full name and email.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const res = await signup(name, email, password, role, selectedCategories);
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMessage('Account created successfully!');
      if (role === 'Admin') {
        setActiveTab('admin');
      }
    } else {
      setErrorMessage(res.error || 'Failed to register account.');
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage('Please enter your email to receive recovery instructions.');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setForgotEmailSent(true);
      setSuccessMessage(`Password recovery link dispatched to ${email}`);
    }, 600);
  };

  const handleQuickLogin = (presetEmail: string, presetRole: 'Customer' | 'Admin' = 'Customer') => {
    setEmail(presetEmail);
    setPassword('demo-secure-pass');
    login(presetEmail, 'demo-secure-pass').then((res) => {
      if (res.success && presetRole === 'Admin') {
        setActiveTab('admin');
      }
    });
  };

  const toggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(selectedCategories.filter(c => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const availableCategories = [
    'Computers & Workstations',
    'Audio & Acoustics',
    'Desk & Peripherals',
    'Office & Furniture',
    'Travel & Bags',
    'AI & Engineering'
  ];

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        id="auth-modal-card"
        className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden my-8 transition-all duration-300 ${
          isDark
            ? 'bg-[#0E0E12] border-white/10 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header Ribbon */}
        <div className={`px-6 py-5 border-b flex items-center justify-between ${
          isDark ? 'border-white/10 bg-[#131318]' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-md shadow-indigo-600/30 border border-indigo-500/30 shrink-0">
              <img src="/logo.svg" alt="Veyrivo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">
                {mode === 'signin' ? 'Sign In to Veyrivo' : mode === 'signup' ? 'Create Your Account' : 'Reset Password'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-400'} font-medium`}>
                {mode === 'signin'
                  ? 'Access personalized recs & order history'
                  : mode === 'signup'
                  ? 'Start testing personalized vector rankings'
                  : 'We will send a secure verification code'}
              </p>
            </div>
          </div>

          <button
            id="auth-modal-close-btn"
            onClick={handleClose}
            aria-label="Close Auth Modal"
            className={`p-2 rounded-2xl border transition ${
              isDark
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white/70'
                : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector (Sign In vs Sign Up) */}
        {mode !== 'forgot' && (
          <div className={`p-2 border-b grid grid-cols-2 gap-2 ${
            isDark ? 'border-white/10 bg-[#0A0A0D]' : 'border-slate-100 bg-slate-100/60'
          }`}>
            <button
              id="auth-tab-signin"
              onClick={() => {
                setMode('signin');
                setErrorMessage(null);
              }}
              className={`py-2 rounded-2xl text-xs font-bold uppercase tracking-wider transition ${
                mode === 'signin'
                  ? isDark
                    ? 'bg-white text-black shadow-md'
                    : 'bg-white text-indigo-600 shadow-sm'
                  : isDark
                  ? 'text-white/50 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              id="auth-tab-signup"
              onClick={() => {
                setMode('signup');
                setErrorMessage(null);
              }}
              className={`py-2 rounded-2xl text-xs font-bold uppercase tracking-wider transition ${
                mode === 'signup'
                  ? isDark
                    ? 'bg-white text-black shadow-md'
                    : 'bg-white text-indigo-600 shadow-sm'
                  : isDark
                  ? 'text-white/50 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6 space-y-5">
          {/* Notifications */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* 1. SIGN IN FORM */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    id="signin-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. alex.chen@cybercore.io or admin@veyrivo.io"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                      isDark
                        ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    id="signin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password (or leave blank for demo)"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                      isDark
                        ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                id="signin-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2 select-none"
              >
                <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Fast 1-Click Persona Accounts */}
              <div className="pt-3">
                <div className={`text-[10px] font-extrabold uppercase tracking-widest text-center mb-2.5 ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                  Quick 1-Click Demo Accounts
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    id="quick-login-admin"
                    onClick={() => handleQuickLogin('admin@veyrivo.io', 'Admin')}
                    className={`flex items-center space-x-2.5 p-2.5 rounded-2xl border text-left transition ${
                      isDark
                        ? 'bg-[#16161E] border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/5'
                        : 'bg-amber-50/70 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                      <Crown className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className={`text-[11px] font-black leading-tight ${isDark ? 'text-amber-300' : 'text-amber-900'} truncate`}>
                        Admin Console
                      </div>
                      <div className="text-[9px] text-amber-500/80 font-mono">Full Access</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="quick-login-alex"
                    onClick={() => handleQuickLogin('alex.chen@cybercore.io', 'Customer')}
                    className={`flex items-center space-x-2.5 p-2.5 rounded-2xl border text-left transition ${
                      isDark
                        ? 'bg-[#16161E] border-white/10 hover:border-indigo-500/50 hover:bg-white/5'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                      <Laptop className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-[11px] font-black leading-tight truncate">Alex Chen</div>
                      <div className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} font-mono`}>Lead Architect</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="quick-login-sophia"
                    onClick={() => handleQuickLogin('sophia.taylor@studioacoustic.com', 'Customer')}
                    className={`flex items-center space-x-2.5 p-2.5 rounded-2xl border text-left transition ${
                      isDark
                        ? 'bg-[#16161E] border-white/10 hover:border-indigo-500/50 hover:bg-white/5'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <Headphones className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-[11px] font-black leading-tight truncate">Sophia Taylor</div>
                      <div className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} font-mono`}>Audiophile Pro</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="quick-login-marcus"
                    onClick={() => handleQuickLogin('marcus.vance@designgrid.co', 'Customer')}
                    className={`flex items-center space-x-2.5 p-2.5 rounded-2xl border text-left transition ${
                      isDark
                        ? 'bg-[#16161E] border-white/10 hover:border-indigo-500/50 hover:bg-white/5'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                      <Palette className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-[11px] font-black leading-tight truncate">Marcus Vance</div>
                      <div className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} font-mono`}>Designer & Ergonomics</div>
                    </div>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* 2. SIGN UP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Full Name
                </label>
                <div className="relative">
                  <User className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    id="signup-name-input"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Lee"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                      isDark
                        ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Work / Personal Email
                </label>
                <div className="relative">
                  <Mail className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    id="signup-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan.lee@domain.com"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                      isDark
                        ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Create Password
                </label>
                <div className="relative">
                  <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    id="signup-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a strong password"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                      isDark
                        ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Account Security Notice */}
              <div className={`p-3 rounded-2xl border flex items-center space-x-2.5 ${
                isDark ? 'bg-white/5 border-white/10 text-white/70' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}>
                <Shield className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="text-[11px]">
                  Standard Customer Account. Admin console credentials require server-side provisioning.
                </span>
              </div>

              {/* Initial Interests / Cold Start Preferences */}
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Your Primary Interests (Vector Cold-Start)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableCategories.map((cat) => {
                    const isSelected = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`text-[11px] font-bold px-3 py-1 rounded-full border transition ${
                          isSelected
                            ? isDark
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                              : 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : isDark
                            ? 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                            : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {isSelected && '✓ '}
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                id="signup-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2 select-none"
              >
                <span>{isSubmitting ? 'Registering Account...' : 'Complete Registration'}</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* 3. FORGOT PASSWORD FORM */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <p className={`text-xs ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                Enter your account email to receive an instant verification reset token.
              </p>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex.chen@cybercore.io"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-medium border transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                      isDark
                        ? 'bg-[#15151C] border-white/10 text-white placeholder:text-white/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || forgotEmailSent}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center space-x-2 select-none"
              >
                <span>{forgotEmailSent ? 'Reset Dispatched ✓' : isSubmitting ? 'Sending...' : 'Send Recovery Token'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('signin')}
                className="w-full text-center text-xs text-indigo-400 hover:underline font-bold"
              >
                ← Back to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
