import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Cpu,
  BarChart3,
  FlaskConical,
  Terminal,
  Globe,
  ShoppingBag,
  ShieldCheck,
  Zap,
  RefreshCw,
  Copy,
  CheckCircle2,
  Database,
  Building2,
  Sun,
  Moon,
  ArrowUp,
  Activity,
  Lock,
  ExternalLink,
  Github,
  Twitter,
  Linkedin,
  Youtube,
  MessageSquare,
  Send,
  ShoppingCart,
  LayoutDashboard
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const Footer: React.FC = () => {
  const {
    setActiveTab,
    theme,
    toggleTheme,
    currentOrg,
    organizations,
    setOrganization,
    clearCache,
    isRefreshingRecs,
    fetchRecommendations,
    experiments,
    items,
    cart,
    setIsCartOpen
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [purgeSuccess, setPurgeSuccess] = useState(false);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCopyApi = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(`${window.location.origin}/api/v1/recommendations/personalized`);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handlePurgeCache = async () => {
    setIsPurging(true);
    try {
      await clearCache();
      setPurgeSuccess(true);
      setTimeout(() => setPurgeSuccess(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <footer className={`mt-auto border-t transition-colors duration-300 ${
      isDark ? 'bg-[#060608] border-white/10 text-white/70' : 'bg-slate-900 border-slate-800 text-slate-300'
    } relative z-20`}>
      
      {/* Top Diagnostics & Live Cluster Ribbon */}
      <div className={`border-b ${isDark ? 'border-white/5 bg-[#09090C]' : 'border-slate-800/80 bg-slate-950/60'} py-4 px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                Cluster Health: 100%
              </span>
            </div>

            <div className="flex items-center space-x-1.5 text-slate-400">
              <Database className="w-3.5 h-3.5 text-indigo-400" />
              <span>Vector HNSW:</span>
              <span className="text-white font-mono font-bold">1536-dim / Cosine</span>
            </div>

            <div className="hidden md:flex items-center space-x-1.5 text-slate-400">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Redis Hit Rate:</span>
              <span className="text-emerald-400 font-mono font-bold">99.8%</span>
            </div>

            <div className="hidden lg:flex items-center space-x-1.5 text-slate-400">
              <Activity className="w-3.5 h-3.5 text-violet-400" />
              <span>Current Tenant Items:</span>
              <span className="text-white font-mono font-bold">{items.length} Loaded</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handlePurgeCache}
              disabled={isPurging}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-mono transition ${
                purgeSuccess
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border border-white/10'
              }`}
              title="Purge Redis Cache and trigger dynamic warm-up"
            >
              <RefreshCw className={`w-3 h-3 ${isPurging ? 'animate-spin text-indigo-400' : ''}`} />
              <span>{isPurging ? 'Purging...' : purgeSuccess ? 'Cache Flushed' : 'Purge Cache'}</span>
            </button>

            <button
              onClick={scrollToTop}
              className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition"
              title="Back to Top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* Main Multi-Column Links Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          
          {/* Col 1 & 2: Brand Identity, Overview, Mission & Social Icons */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-lg shadow-indigo-600/30 border border-indigo-500/40 shrink-0">
                <img src="/logo.svg" alt="Veyrivo Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white">VEYRIVO</span>
                <span className="text-xs uppercase tracking-[0.25em] text-indigo-400 font-extrabold ml-2">
                  PersonalizeAI
                </span>
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  v2.4 Enterprise Vector Platform
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-medium max-w-sm">
              Universal multi-tenant recommendation engine powering personalized experiences across commerce, recruitment, media, and digital services.
            </p>

            {/* Social Media Links & Icons */}
            <div className="space-y-2 pt-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Connect With Us
              </div>
              <div className="flex items-center space-x-2.5">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-white text-slate-400 border border-white/10 transition-all hover:scale-105"
                  title="GitHub Community"
                >
                  <Github className="w-4 h-4" />
                </a>

                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-cyan-400 text-slate-400 border border-white/10 transition-all hover:scale-105"
                  title="Twitter / X (@VeyrivoAI)"
                >
                  <Twitter className="w-4 h-4" />
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-blue-400 text-slate-400 border border-white/10 transition-all hover:scale-105"
                  title="LinkedIn Enterprise"
                >
                  <Linkedin className="w-4 h-4" />
                </a>

                <a
                  href="https://discord.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-indigo-400 text-slate-400 border border-white/10 transition-all hover:scale-105"
                  title="Discord Developer Community"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>

                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-red-400 text-slate-400 border border-white/10 transition-all hover:scale-105"
                  title="YouTube Deep Dives"
                >
                  <Youtube className="w-4 h-4" />
                </a>

                <a
                  href="https://telegram.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-sky-400 text-slate-400 border border-white/10 transition-all hover:scale-105"
                  title="Telegram Tech Broadcast"
                >
                  <Send className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick API Copy Action */}
            <div className="pt-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                REST Endpoint (v1)
              </div>
              <div className="flex items-center space-x-2">
                <code className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono text-indigo-300 truncate max-w-xs">
                  /api/v1/recommendations/personalized
                </code>
                <button
                  onClick={handleCopyApi}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition"
                  title="Copy API Route"
                >
                  {copiedUrl ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Col 3: Platform Modules */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Platform Modules
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button
                  onClick={() => setActiveTab('storefront')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Live Storefront</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Panel & Orders</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Shopping Cart ({cart.length})</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('playground')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <Cpu className="w-3.5 h-3.5 text-violet-400" />
                  <span>Models & Weights</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Telemetry & KPIs</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('experiments')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-amber-400" />
                  <span>A/B Testing Lab</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('batch')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <Layers className="w-3.5 h-3.5 text-rose-400" />
                  <span>Batch Pipelines</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('api')}
                  className="hover:text-white transition flex items-center space-x-2 text-slate-400"
                >
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>API Explorer</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Pre-built Schemas */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Domain Adapters
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              {organizations.map((org) => (
                <li key={org.id}>
                  <button
                    onClick={() => setOrganization(org.id)}
                    className={`hover:text-white transition flex items-center justify-between w-full ${
                      currentOrg?.id === org.id ? 'text-indigo-400 font-bold' : 'text-slate-400'
                    }`}
                  >
                    <span>{org.name}</span>
                    <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
                      {org.industry}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Appearance
              </div>
              <button
                onClick={toggleTheme}
                className="flex items-center space-x-2 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition"
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
                <span>Theme: {isDark ? 'Dark (Active)' : 'Light (Active)'}</span>
              </button>
            </div>
          </div>

          {/* Col 5: Security & Compliance */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Enterprise Security
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start space-x-2.5 bg-white/5 p-3 rounded-2xl border border-white/5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white text-[11px]">SOC2 Type II & GDPR</div>
                  <div className="text-[10px] text-slate-400">Full data isolation per tenant partition.</div>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 bg-white/5 p-3 rounded-2xl border border-white/5">
                <Lock className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white text-[11px]">Encrypted Vector Embeddings</div>
                  <div className="text-[10px] text-slate-400">AES-256 at rest & TLS 1.3 in transit.</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-slate-400">SLA Availability:</span>
                <span className="font-mono font-bold text-emerald-400">99.99%</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Copyright & Tech Stack Ribbon */}
      <div className={`border-t ${isDark ? 'border-white/5 bg-[#040405]' : 'border-slate-800 bg-slate-950'} py-6 px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
          <div>
            © 2026 Veyrivo Technologies. All rights reserved. Version <span className="text-slate-300 font-mono font-bold">2.4.0-stable</span>.
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-[11px]">Engineered with TypeScript, pgvector, Redis, BullMQ & React</span>
          </div>
        </div>
      </div>

    </footer>
  );
};
