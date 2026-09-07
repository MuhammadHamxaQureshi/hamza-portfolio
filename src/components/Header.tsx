import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Search,
  ShoppingCart,
  Heart,
  Sun,
  Moon,
  UserCheck,
  User,
  LogIn,
  UserPlus,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Zap,
  Sliders,
  Check,
  Crown,
  FileText
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const Header: React.FC = () => {
  const {
    users,
    currentUserId,
    setUser,
    theme,
    toggleTheme,
    setActiveTab,
    cart,
    setIsCartOpen,
    wishlist,
    setIsWishlistOpen,
    setIsSearchModalOpen,
    setIsSimulatorOpen,
    setIsAuthModalOpen,
    authSession,
    logout,
    orders,
    isGuest,
    toggleGuestMode,
    setIsSubscriptionModalOpen,
    currentSubscription
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const totalCartCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Close account menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentUser = users.find(u => u.id === currentUserId) || authSession?.user;
  const isUserAdmin = authSession?.role === 'Admin' || currentUser?.attributes?.role === 'Admin' || currentUser?.email?.includes('admin');

  return (
    <header className={`w-full ${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-white border-slate-200'} border-b transition-colors duration-300 relative z-40`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-3 md:gap-6">
          
          {/* 1. BRAND LOGO */}
          <div
            id="brand-logo"
            className="flex items-center space-x-3 cursor-pointer select-none group shrink-0"
            onClick={() => setActiveTab('landing')}
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl overflow-hidden shadow-lg shadow-indigo-600/20 transition-transform group-hover:scale-105 duration-200 shrink-0 border border-indigo-500/30">
              <img src="/logo.svg" alt="Veyrivo PersonalizeAI Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`text-base sm:text-xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  VEYRIVO
                </span>
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                  PersonalizeAI
                </span>
              </div>
              <p className={`text-[10px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'} hidden md:block`}>
                Helping Businesses Know What Customers Want
              </p>
            </div>
          </div>

          {/* 2. SEARCH BAR */}
          <div className="flex-1 max-w-sm xl:max-w-md hidden md:block">
            <button
              id="global-search-trigger"
              onClick={() => setIsSearchModalOpen(true)}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-2xl text-xs font-medium border transition-all ${
                isDark
                  ? 'bg-[#121217] border-white/10 text-slate-400 hover:border-indigo-500/50 hover:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Search className="w-3.5 h-3.5 text-indigo-500" />
                <span>Search products & categories...</span>
              </div>
              <kbd className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border ${
                isDark ? 'bg-white/5 border-white/10 text-slate-400' : 'bg-slate-200/80 border-slate-300 text-slate-600'
              }`}>
                ⌘K
              </kbd>
            </button>
          </div>

          {/* 3. RIGHT CONTROLS - SIMPLE & GROUPED */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            
            {/* Mobile Search Icon */}
            <button
              id="mobile-search-btn"
              onClick={() => setIsSearchModalOpen(true)}
              className={`p-2 rounded-xl md:hidden border transition ${
                isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Guest vs User Mode Quick Toggle */}
            <button
              id="header-guest-toggle-btn"
              onClick={() => toggleGuestMode()}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                isGuest
                  ? 'bg-purple-600 text-white border-purple-500 shadow-purple-600/25'
                  : isDark
                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title={isGuest ? 'Currently testing as Anonymous Guest' : 'Currently testing as Logged-in User'}
            >
              {isGuest ? (
                <>
                  <Zap className="w-3.5 h-3.5 fill-current text-purple-200" />
                  <span className="text-[11px]">Guest Mode</span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[11px] hidden sm:inline">User Mode</span>
                </>
              )}
            </button>

            {/* Shopping Wishlist */}
            <button
              id="header-wishlist-btn"
              onClick={() => setIsWishlistOpen(true)}
              className={`relative p-2 rounded-xl border transition shadow-sm ${
                isDark
                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Wishlist"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Cart Bag */}
            <button
              id="header-cart-btn"
              onClick={() => setIsCartOpen(true)}
              className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border transition shadow-sm ${
                isDark
                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Shopping Bag"
            >
              <ShoppingCart className="w-4 h-4 text-indigo-500" />
              <span className="text-[11px] font-bold hidden sm:inline">Cart</span>
              {totalCartCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Architecture / Services PDF Download Button */}
            <a
              id="header-services-pdf-btn"
              href="/Veyrivo-PersonalizeAI-Services-Specification.pdf"
              download="Veyrivo-PersonalizeAI-Services-Specification.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border transition shadow-sm ${
                isDark
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
              }`}
              title="Download Services Specification PDF Document for Management"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-[11px] font-bold hidden sm:inline">Services PDF</span>
            </a>

            {/* Pricing & Plan Upgrade */}
            <button
              id="header-pricing-btn"
              onClick={() => setIsSubscriptionModalOpen(true)}
              className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border transition shadow-sm ${
                isDark
                  ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/20'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
              }`}
              title="Subscription Plans & Manual Payment"
            >
              <Crown className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-bold hidden sm:inline">
                {currentSubscription?.tier || 'Pricing'}
              </span>
            </button>

            {/* Dark/Light Theme Toggle */}
            <button
              id="header-theme-toggle-btn"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all ${
                isDark
                  ? 'bg-white/5 border-white/10 text-amber-400 hover:bg-white/10'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* User Account / Profile Menu */}
            <div className="relative" ref={accountMenuRef}>
              {authSession ? (
                <button
                  id="user-account-menu-trigger"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className={`flex items-center space-x-2 p-1 pl-1.5 rounded-xl border transition ${
                    isDark
                      ? 'bg-white/5 border-white/10 hover:border-indigo-500/50'
                      : 'bg-slate-50 border-slate-200 hover:border-indigo-400'
                  }`}
                >
                  <img
                    src={authSession.user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={authSession.user.name}
                    className="w-6 h-6 rounded-lg object-cover ring-1 ring-indigo-500/40"
                  />
                  <span className="text-xs font-bold hidden md:inline truncate max-w-[80px]">
                    {authSession.user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400 pr-0.5" />
                </button>
              ) : (
                <button
                  id="header-signin-btn"
                  onClick={() => setIsAuthModalOpen(true, 'signin')}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs transition ${
                    isDark
                      ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300 hover:bg-indigo-600 hover:text-white'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="text-xs">Sign In</span>
                </button>
              )}

              {/* User Account Dropdown */}
              {accountMenuOpen && authSession && (
                <div
                  id="user-account-dropdown"
                  className={`absolute right-0 mt-2 w-60 rounded-2xl border shadow-2xl p-2.5 space-y-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                    isDark ? 'bg-[#121217] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="text-xs font-bold truncate">{authSession.user.name}</div>
                    <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'} truncate`}>
                      {authSession.user.email}
                    </div>
                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {authSession.role}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {orders.length} orders
                      </span>
                    </div>
                  </div>

                  {/* Switch Persona Fast Select */}
                  <div className="space-y-1 pt-1">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-indigo-400 px-2">
                      Test With Persona
                    </div>
                    {users.slice(0, 3).map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          setUser(u.id);
                          setAccountMenuOpen(false);
                        }}
                        className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-left text-xs font-medium transition ${
                          u.id === currentUserId
                            ? isDark ? 'bg-indigo-600/20 text-indigo-300' : 'bg-indigo-50 text-indigo-600 font-bold'
                            : isDark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate flex-1">{u.name}</span>
                        {u.id === currentUserId && <Check className="w-3 h-3 text-indigo-400" />}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-white/5 pt-1 space-y-1">
                    <button
                      onClick={() => {
                        setActiveTab('admin');
                        setAccountMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-left text-xs font-medium transition ${
                        isDark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
                      <span>Catalog & Orders Panel</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-left text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
