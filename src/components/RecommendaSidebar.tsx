import React from 'react';
import {
  Home,
  Compass,
  LayoutGrid,
  Sparkles,
  Bookmark,
  Clock,
  Cpu,
  BarChart3,
  Users,
  Package,
  Layers,
  FlaskConical,
  FileText,
  Globe,
  UserCircle,
  Settings,
  HelpCircle,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
}

export const RecommendaSidebar: React.FC<SidebarProps> = ({ currentView, onSelectView }) => {
  const { wishlist, setIsAuthModalOpen, logout, authSession } = useRecommendationStore();

  const mainNav = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'landing', label: 'Platform Overview (Classic)', icon: Sparkles, badge: 'Veyrivo' },
    { id: 'categories', label: 'Categories', icon: LayoutGrid },
    { id: 'recommendations', label: 'AI Recommendations', icon: Cpu },
    { id: 'saved', label: 'Saved Items', icon: Bookmark, badge: wishlist.length > 0 ? `${wishlist.length}` : undefined },
    { id: 'recent', label: 'Recently Viewed', icon: Clock },
  ];

  const adminNav = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'content', label: 'Content', icon: Package },
    { id: 'segments', label: 'Segments', icon: Layers },
    { id: 'experiments', label: 'A/B Testing', icon: FlaskConical },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'websites', label: 'Connect Website', icon: Globe, highlight: true },
  ];

  return (
    <aside className="w-64 bg-[#0D131F] text-slate-300 flex flex-col shrink-0 min-h-screen border-r border-slate-800/80 select-none z-30">
      {/* Brand Logo matching screenshot */}
      <div className="h-16 px-6 flex items-center border-b border-slate-800/60">
        <button
          onClick={() => onSelectView('home')}
          className="flex items-center space-x-2.5 group text-left focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
            <Sparkles className="w-4 h-4 fill-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-base text-white tracking-tight font-sans">Recommenda</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">by Veyrivo AI</span>
          </div>
        </button>
      </div>

      {/* Navigation Scrollable Area */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {/* Main Consumer Navigation */}
        <div>
          <div className="space-y-1">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id || (item.id === 'home' && currentView === 'storefront');
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Platform & Analytics Navigation (Left Screen in screenshot) */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Intelligence & ML
            </span>
          </div>
          <div className="space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : item.highlight
                      ? 'text-cyan-400 hover:bg-cyan-500/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.id === 'recommendations' && (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  {item.highlight && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                      1-Line
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section matching screenshot */}
      <div className="p-3 border-t border-slate-800/80 space-y-1 bg-[#090E17]">
        <button
          onClick={() => onSelectView('preferences')}
          className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
            currentView === 'preferences'
              ? 'bg-blue-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <UserCircle className="w-4 h-4" />
          <span>Account & Preferences</span>
        </button>

        <button
          onClick={() => onSelectView('preferences')}
          className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>

        <button
          onClick={() => alert("Recommenda v2.4 Enterprise ML Engine\nNeed help? Email support@veyrivo.com or visit docs.")}
          className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Help & Support</span>
        </button>

        <button
          onClick={() => {
            if (authSession) {
              logout();
            } else {
              setIsAuthModalOpen(true, 'signin');
            }
          }}
          className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400/90 hover:text-rose-300 hover:bg-rose-500/10 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>{authSession ? 'Sign Out' : 'Sign In / Switch User'}</span>
        </button>
      </div>
    </aside>
  );
};
