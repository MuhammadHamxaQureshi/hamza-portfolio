import React, { useState } from 'react';
import {
  Search,
  Bell,
  Download,
  Calendar,
  Sparkles,
  Layers,
  BarChart3,
  Sliders,
  Globe,
  ShoppingCart,
  Heart,
  ChevronDown
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

interface TopBarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  title?: string;
}

export const RecommendaTopBar: React.FC<TopBarProps> = ({ currentView, onSelectView, title }) => {
  const {
    cart,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchModalOpen,
    currentUser,
    authSession,
    setIsAuthModalOpen
  } = useRecommendationStore();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [dateRange, setDateRange] = useState('May 12 – May 18, 2025');
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const isAnalyticsView = currentView === 'analytics' || currentView === 'reports';
  const isPreferencesView = currentView === 'preferences' || currentView === 'account';
  const isCategoriesView = currentView === 'categories';
  const isRecommendationsView = currentView === 'recommendations';
  const isSavedView = currentView === 'saved';
  const isRecentView = currentView === 'recent';
  const isLandingView = currentView === 'landing';
  const isHomeView = currentView === 'home' || currentView === 'discover' || currentView === 'storefront';

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Metric,Value,Uplift,Benchmark\n"
      + "Total Impressions,2.45M,+12.5%,2.18M\n"
      + "Click Through Rate,8.75%,+2.4%,8.54%\n"
      + "Conversion Rate,3.21%,+1.1%,3.17%\n"
      + "Engagement Score,68.4,+3.6%,66.0\n"
      + "Top Item 1,Sony WH-1000XM5,12.4% CTR,$349.99\n"
      + "Top Item 2,Canon EOS R7,11.7% CTR,$1499.00\n"
      + "Top Item 3,Apple Watch Series 9,10.2% CTR,$429.00\n";
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Recommenda_Analytics_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left Area: Title or Search Bar based on view */}
      <div className="flex items-center space-x-4 flex-1 max-w-2xl">
        {isAnalyticsView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Recommendation Analytics</h1>
          </div>
        ) : isPreferencesView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Profile & Preferences</h1>
          </div>
        ) : isCategoriesView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Product Categories</h1>
          </div>
        ) : isRecommendationsView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">AI Recommendation Engine</h1>
          </div>
        ) : isSavedView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Saved Items & Wishlist</h1>
          </div>
        ) : isRecentView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Recently Viewed Products</h1>
          </div>
        ) : isLandingView ? (
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Recommenda Platform & SDKs</h1>
          </div>
        ) : (
          <div className="relative w-full max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              readOnly
              onClick={() => setIsSearchModalOpen(true)}
              placeholder="Search for products, categories, or brands..."
              className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl pl-10 pr-12 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-0.5 pointer-events-none">
              <span className="text-[10px] font-semibold bg-white border border-slate-200 text-slate-500 px-1.5 py-0.5 rounded shadow-2xs font-mono">
                ⌘K
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right Area: View Actions, Date Range / Export, Notifications & Avatar */}
      <div className="flex items-center space-x-3">
        {/* Quick View Switchers for Easy Demoing */}
        <div className="hidden lg:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold space-x-0.5">
          <button
            onClick={() => onSelectView('home')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isHomeView
                ? 'bg-white text-blue-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onSelectView('landing')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isLandingView
                ? 'bg-white text-indigo-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Platform Overview
          </button>
          <button
            onClick={() => onSelectView('categories')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isCategoriesView
                ? 'bg-white text-blue-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Categories
          </button>
          <button
            onClick={() => onSelectView('recommendations')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isRecommendationsView
                ? 'bg-white text-blue-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AI Engine
          </button>
          <button
            onClick={() => onSelectView('saved')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isSavedView
                ? 'bg-white text-rose-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Saved ({wishlist.length})
          </button>
          <button
            onClick={() => onSelectView('recent')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isRecentView
                ? 'bg-white text-blue-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Recent
          </button>
          <button
            onClick={() => onSelectView('analytics')}
            className={`px-3 py-1.5 rounded-lg transition ${
              isAnalyticsView
                ? 'bg-white text-blue-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Analytics
          </button>
        </div>

        {/* Analytics Header Specific Controls: Date Range & Export */}
        {isAnalyticsView && (
          <div className="flex items-center space-x-2">
            {/* Date Range Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                className="flex items-center space-x-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 transition"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{dateRange}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isDatePickerOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="text-[11px] font-bold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                    Select Time Window
                  </div>
                  {['Today', 'Yesterday', 'May 12 – May 18, 2025', 'Last 7 Days', 'Last 30 Days', 'This Quarter'].map((range) => (
                    <button
                      key={range}
                      onClick={() => {
                        setDateRange(range);
                        setIsDatePickerOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        dateRange === range
                          ? 'bg-blue-50 text-blue-600 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Export Action */}
            <button
              onClick={handleExport}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
        )}

        {/* Wishlist Icon */}
        <button
          onClick={() => setIsWishlistOpen(true)}
          className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
          title="Saved Items"
        >
          <Heart className="w-4 h-4" />
          {wishlist.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {wishlist.length}
            </span>
          )}
        </button>

        {/* Cart Icon */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
          title="Shopping Cart"
        >
          <ShoppingCart className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => alert("Notifications:\n• Real-Time Vector Model updated 15m ago.\n• 14 new visitor interactions processed with +28.4% conversion lift.")}
          className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
        </button>

        {/* User Avatar matching screenshot "JS" */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center space-x-2 focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold ring-2 ring-slate-100 shadow-xs hover:ring-blue-400 transition">
              JS
            </div>
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <div className="text-xs font-bold text-slate-900">James Sullivan</div>
                <div className="text-[11px] text-slate-500">james.sullivan@techcorp.io</div>
                <div className="mt-1 flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span className="text-[10px] text-emerald-600 font-semibold">Active AI Profile</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectView('preferences');
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
              >
                <Sliders className="w-3.5 h-3.5 text-slate-500" />
                <span>Profile & Preferences</span>
              </button>

              <button
                onClick={() => {
                  onSelectView('analytics');
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
              >
                <BarChart3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Recommendation Analytics</span>
              </button>

              <button
                onClick={() => {
                  onSelectView('websites');
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-700 hover:bg-cyan-50 flex items-center space-x-2"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-600" />
                <span>1-Line Website CDN</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
