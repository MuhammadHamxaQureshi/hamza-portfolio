import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  Cpu,
  BarChart3,
  FlaskConical,
  Layers,
  Terminal,
  Globe,
  Menu,
  X,
  Zap,
  Sparkles,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Code2,
  Sliders,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, experiments, theme, batchJobs, orders, websites } = useRecommendationStore();
  const isDark = theme === 'dark';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeExp = experiments.find((e) => e.status === 'ACTIVE');
  const runningJobs = batchJobs.filter((j) => j.status === 'RUNNING' || j.status === 'QUEUED');

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Primary Main Tabs for simple understanding
  const primaryTabs = [
    {
      id: 'landing' as const,
      label: 'Overview & Specs',
      badge: 'Platform',
      badgeColor: 'indigo',
      icon: Sparkles,
      description: 'Platform overview, architecture, benchmarks & pricing'
    },
    {
      id: 'storefront' as const,
      label: 'Live Store Demo',
      badge: 'Live Shop',
      badgeColor: 'emerald',
      icon: ShoppingBag,
      description: 'See live AI recommendations & test guest click tracking'
    },
    {
      id: 'websites' as const,
      label: 'Connect Website',
      badge: '1-Line CDN',
      badgeColor: 'indigo',
      icon: Zap,
      description: 'Install Veyrivo on your own website in 60 seconds'
    },
    {
      id: 'analytics' as const,
      label: 'Analytics & Lift',
      badge: 'Real-time',
      badgeColor: 'emerald',
      icon: BarChart3,
      description: 'Track CTR, conversion lift, and customer interaction logs'
    },
    {
      id: 'admin' as const,
      label: 'Catalog & Orders',
      badge: `${orders.length} Orders`,
      badgeColor: 'amber',
      icon: LayoutDashboard,
      description: 'Manage store products, customer checkouts & API keys'
    }
  ];

  // Secondary Tools (Grouped in simple dropdown)
  const toolTabs = [
    {
      id: 'playground' as const,
      label: 'Algorithm Weights',
      icon: Sliders,
      desc: 'Tune collaborative, content & popularity weights'
    },
    {
      id: 'experiments' as const,
      label: 'A/B Testing Lab',
      icon: FlaskConical,
      desc: 'Test recommendation models against baseline'
    },
    {
      id: 'api' as const,
      label: 'REST API & cURL',
      icon: Terminal,
      desc: 'Interactive endpoint tester with JSON responses'
    },
    {
      id: 'batch' as const,
      label: 'Background Pipelines',
      icon: Layers,
      desc: 'Offline embeddings and catalog indexing sync'
    }
  ];

  const isToolActive = ['playground', 'experiments', 'batch', 'api'].includes(activeTab);

  const handleTabClick = (tabId: any) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
  };

  return (
    <nav className={`sticky top-0 z-30 ${
      isDark ? 'bg-[#0A0A0B]/95 border-white/10' : 'bg-white/95 border-slate-200/90 shadow-sm'
    } backdrop-blur-xl border-b transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between h-14">
          
          {/* Desktop Primary Navigation Links */}
          <div className="hidden md:flex items-center space-x-2 py-1">
            {primaryTabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all duration-200 whitespace-nowrap select-none ${
                    isActive
                      ? isDark
                        ? 'bg-white text-black shadow-lg shadow-white/10'
                        : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                      : isDark
                        ? 'text-white/70 hover:text-white hover:bg-white/5'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  title={item.description}
                >
                  <Icon className={`w-4 h-4 ${
                    isActive
                      ? isDark ? 'text-black' : 'text-white'
                      : isDark ? 'text-indigo-400' : 'text-indigo-500'
                  }`} />
                  <span className="text-xs font-bold">
                    {item.label}
                  </span>

                  {item.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive
                        ? isDark ? 'bg-black/15 text-black' : 'bg-white/20 text-white'
                        : isDark
                        ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                        : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* AI & Developer Tools Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                  isToolActive
                    ? isDark
                      ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-500/40'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-300'
                    : isDark
                    ? 'text-white/60 hover:text-white hover:bg-white/5'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>AI & Dev Tools</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {toolsDropdownOpen && (
                <div className={`absolute left-0 mt-2 w-64 rounded-2xl border shadow-2xl p-2 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                  isDark ? 'bg-[#121217] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                }`}>
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                    Advanced AI Tuning & APIs
                  </div>
                  {toolTabs.map((tool) => {
                    const ToolIcon = tool.icon;
                    const isSelected = activeTab === tool.id;
                    return (
                      <button
                        key={tool.id}
                        onClick={() => handleTabClick(tool.id)}
                        className={`w-full flex items-start space-x-2.5 px-3 py-2 rounded-xl text-left transition ${
                          isSelected
                            ? isDark
                              ? 'bg-white/10 text-indigo-300 font-bold'
                              : 'bg-indigo-50 text-indigo-700 font-bold'
                            : isDark
                            ? 'text-white/70 hover:bg-white/5 hover:text-white'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <ToolIcon className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-semibold">{tool.label}</div>
                          <div className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                            {tool.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Help & Easy Status Indicator */}
          <div className="hidden lg:flex items-center space-x-3 text-xs">
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${
              isDark ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-[11px]">AI Engine Online</span>
            </div>
          </div>

          {/* Mobile Tab Title & Hamburger Toggle */}
          <div className="flex md:hidden items-center justify-between w-full">
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-400'}`}>
                Viewing:
              </span>
              <span className={`text-xs font-black uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                {primaryTabs.find((n) => n.id === activeTab)?.label || toolTabs.find((t) => t.id === activeTab)?.label || 'Veyrivo'}
              </span>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl border ${
                isDark
                  ? 'bg-[#0F0F12] border-white/10 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              } transition`}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className={`md:hidden py-3 border-t ${
            isDark ? 'border-white/10 bg-[#0A0A0B]' : 'border-slate-200 bg-white'
          } space-y-2 animate-in slide-in-from-top-2 duration-200`}>
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 px-4 pt-1">
              Core Pages
            </div>
            {primaryTabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-left transition ${
                    isActive
                      ? isDark
                        ? 'bg-white text-black font-black'
                        : 'bg-indigo-600 text-white font-black'
                      : isDark
                        ? 'text-white/70 hover:bg-white/5'
                        : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? (isDark ? 'text-black' : 'text-white') : 'text-indigo-500'}`} />
                    <div>
                      <div className="text-xs font-bold">{item.label}</div>
                      <div className={`text-[10px] ${isActive ? (isDark ? 'text-black/60' : 'text-white/80') : (isDark ? 'text-white/40' : 'text-slate-400')}`}>
                        {item.description}
                      </div>
                    </div>
                  </div>

                  {item.badge && (
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? isDark ? 'bg-black/20 text-black' : 'bg-white/20 text-white'
                        : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 px-4 pt-2 border-t border-white/5">
              AI Tuning & Developer Tools
            </div>
            {toolTabs.map((tool) => {
              const ToolIcon = tool.icon;
              const isSelected = activeTab === tool.id;
              return (
                <button
                  key={tool.id}
                  onClick={() => handleTabClick(tool.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2 rounded-xl text-left transition ${
                    isSelected
                      ? isDark
                        ? 'bg-indigo-950 text-indigo-300 font-bold'
                        : 'bg-indigo-50 text-indigo-700 font-bold'
                      : isDark
                      ? 'text-white/70 hover:bg-white/5'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <ToolIcon className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <div className="text-xs font-medium">{tool.label}</div>
                    <div className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'}`}>{tool.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

      </div>
    </nav>
  );
};
