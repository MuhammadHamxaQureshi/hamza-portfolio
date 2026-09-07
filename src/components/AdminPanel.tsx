import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Edit,
  Key,
  ShoppingBag,
  Package,
  Layers,
  Activity,
  CheckCircle2,
  Copy,
  Check,
  Search,
  Sliders,
  DollarSign,
  TrendingUp,
  Cpu,
  RefreshCw,
  ExternalLink,
  Eye,
  AlertCircle,
  X,
  CreditCard,
  Crown,
  FileCheck,
  Building2,
  PhoneCall,
  Coins,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  User,
  Zap,
  Lock,
  Users,
  MousePointerClick,
  Globe,
  Laptop,
  Smartphone,
  Tablet,
  Radio,
  Flame,
  ArrowUpRight,
  Sparkles,
  Play
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { useRecommendationStore } from '../store/useRecommendationStore';
import { Item, Order, ApiKey, ManualPayment, SubscriptionTier, ProductWatchAnalytics } from '../types';

export const AdminPanel: React.FC = () => {
  const {
    items,
    orders,
    apiKeys,
    currentOrg,
    organizations,
    setOrganization,
    addItem,
    updateItem,
    deleteItem,
    createApiKey,
    revokeApiKey,
    setActiveOrderForReceipt,
    algorithmsConfig,
    configureAlgorithms,
    clearCache,
    manualPayments,
    currentSubscription,
    reviewManualPayment,
    fetchManualPayments,
    fetchSubscriptionStatus,
    authSession,
    setIsAuthModalOpen,
    theme,
    shopTraffic,
    productEngagement,
    isLoadingTraffic,
    fetchShopTraffic,
    fetchProductEngagement,
    trackProductWatch
  } = useRecommendationStore();

  const isDark = theme === 'dark';
  const isAdmin = authSession?.role === 'Admin';

  const [activeAdminTab, setActiveAdminTab] = useState<'traffic' | 'inventory' | 'orders' | 'payments' | 'subscriptions' | 'apikeys' | 'algorithms' | 'telemetry'>('traffic');

  // Traffic & Product Watch Dashboard State
  const [productWatchSearch, setProductWatchSearch] = useState('');
  const [productWatchCategory, setProductWatchCategory] = useState<string>('ALL');
  const [productWatchSortBy, setProductWatchSortBy] = useState<'views' | 'watchers' | 'live' | 'cartRate' | 'buyRate' | 'dwell' | 'price'>('views');
  const [isSimulatingWatch, setIsSimulatingWatch] = useState<string | null>(null);

  useEffect(() => {
    fetchShopTraffic();
    fetchProductEngagement();
  }, [currentOrg?.id]);


  // Item Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Payments Search & Filter State
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [selectedPaymentForReview, setSelectedPaymentForReview] = useState<ManualPayment | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  // Add/Edit Item Modal State
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [itemFormData, setItemFormData] = useState({
    title: '',
    description: '',
    category: 'Electronics',
    price: 99.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    tags: 'audio, wireless, studio, premium'
  });

  // Create API Key Modal State
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [keyFormData, setKeyFormData] = useState({
    name: 'Production Ingestion Gateway',
    scopes: ['read:recommendations', 'write:events', 'read:items'],
    rpmLimit: 3000
  });

  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Revenue & Order KPIs
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingPaymentsCount = manualPayments.filter(p => p.status === 'PENDING').length;
  const approvedPaymentsRevenue = manualPayments
    .filter(p => p.status === 'APPROVED')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  // Categories list
  const categories = ['ALL', ...Array.from(new Set(items.map(i => i.category)))];

  const filteredItems = items.filter(i => {
    const matchesSearch = i.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = selectedCategory === 'ALL' || i.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const filteredPayments = manualPayments.filter(p => {
    const matchesStatus = paymentStatusFilter === 'ALL' || p.status === paymentStatusFilter;
    const matchesQuery = p.transactionReference.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                         p.userEmail.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                         p.userName.toLowerCase().includes(paymentSearch.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  // Filter and sort product engagement
  const fallbackProductEngagement: ProductWatchAnalytics[] = items.map((itm, idx) => ({
    itemId: itm.id,
    title: itm.title,
    category: itm.category,
    imageUrl: itm.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    price: itm.price || 49.99,
    totalViews: itm.viewCount || Math.max(12, 120 - idx * 9),
    uniqueWatchers: Math.round((itm.viewCount || Math.max(12, 120 - idx * 9)) * 0.78),
    cartAdditions: itm.clickCount || Math.max(2, 28 - idx * 2),
    purchases: itm.purchaseCount || Math.max(1, 10 - idx),
    viewToCartRate: 0.24,
    viewToPurchaseRate: 0.08,
    avgDwellTimeSeconds: 45 + (idx % 3) * 12,
    activeLiveWatchers: idx < 3 ? 2 : idx < 6 ? 1 : 0,
    inCartCount: Math.max(1, 6 - idx),
    trendingRank: idx + 1,
    momentumPercentage: Math.max(5, 25 - idx * 2),
    lastViewedAt: new Date(Date.now() - 1000 * 60 * (idx * 5 + 2)).toISOString()
  }));

  const activeProductEngagement = productEngagement.length > 0 ? productEngagement : fallbackProductEngagement;

  const filteredProductEngagement = activeProductEngagement.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(productWatchSearch.toLowerCase()) ||
                          item.category.toLowerCase().includes(productWatchSearch.toLowerCase());
    const matchesCat = productWatchCategory === 'ALL' || item.category === productWatchCategory;
    return matchesSearch && matchesCat;
  }).sort((a, b) => {
    if (productWatchSortBy === 'views') return b.totalViews - a.totalViews;
    if (productWatchSortBy === 'watchers') return b.uniqueWatchers - a.uniqueWatchers;
    if (productWatchSortBy === 'live') return b.activeLiveWatchers - a.activeLiveWatchers;
    if (productWatchSortBy === 'cartRate') return b.viewToCartRate - a.viewToCartRate;
    if (productWatchSortBy === 'buyRate') return b.viewToPurchaseRate - a.viewToPurchaseRate;
    if (productWatchSortBy === 'dwell') return b.avgDwellTimeSeconds - a.avgDwellTimeSeconds;
    if (productWatchSortBy === 'price') return b.price - a.price;
    return b.totalViews - a.totalViews;
  });

  const handleSimulateWatch = async (itemId: string) => {
    setIsSimulatingWatch(itemId);
    await trackProductWatch(itemId, 30);
    await fetchShopTraffic();
    await fetchProductEngagement();
    setTimeout(() => setIsSimulatingWatch(null), 1000);
  };


  const handleOpenAddItem = () => {
    setEditingItem(null);
    setItemFormData({
      title: '',
      description: '',
      category: categories[1] || 'Electronics',
      price: 99.99,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      tags: 'premium, trending, recommended'
    });
    setIsItemModalOpen(true);
  };

  const handleOpenEditItem = (item: Item) => {
    setEditingItem(item);
    setItemFormData({
      title: item.title,
      description: item.description,
      category: item.category,
      price: item.price || 49.99,
      imageUrl: item.imageUrl || '',
      tags: item.tags.join(', ')
    });
    setIsItemModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const tagsArray = itemFormData.tags.split(',').map(t => t.trim()).filter(Boolean);

    if (editingItem) {
      await updateItem(editingItem.id, {
        title: itemFormData.title,
        description: itemFormData.description,
        category: itemFormData.category,
        price: Number(itemFormData.price),
        imageUrl: itemFormData.imageUrl,
        tags: tagsArray
      });
    } else {
      await addItem({
        title: itemFormData.title,
        description: itemFormData.description,
        category: itemFormData.category,
        price: Number(itemFormData.price),
        imageUrl: itemFormData.imageUrl,
        tags: tagsArray
      });
    }
    setIsSaving(false);
    setIsItemModalOpen(false);
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await createApiKey(keyFormData.name, keyFormData.scopes, keyFormData.rpmLimit);
    setIsSaving(false);
    setIsKeyModalOpen(false);
  };

  const handleCopyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const handleReviewAction = async (action: 'APPROVE' | 'REJECT') => {
    if (!selectedPaymentForReview) return;
    setIsReviewing(true);
    await reviewManualPayment(selectedPaymentForReview.id, action, reviewNotes);
    setIsReviewing(false);
    setSelectedPaymentForReview(null);
    setReviewNotes('');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Top Header & Tenant Selector */}
      <div className={`p-6 md:p-8 rounded-3xl border ${
        isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
      } flex flex-col md:flex-row md:items-center justify-between gap-6`}>
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Enterprise Admin Console
                </h1>
                <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  isAdmin 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {isAdmin ? 'Admin Authenticated' : 'Customer View'}
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} font-medium`}>
                Multi-tenant tenant isolation, manual payment verification, algorithm weights, and API keys.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Tenant Switcher */}
        <div className="flex items-center space-x-3">
          <label className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
            Tenant Realm:
          </label>
          <select
            value={currentOrg?.id || 'org_ecommerce'}
            onChange={(e) => setOrganization(e.target.value)}
            aria-label="Select Tenant Realm"
            className={`px-4 py-2 rounded-2xl text-xs font-mono font-bold border ${
              isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
          >
            {organizations.map(org => (
              <option key={org.id} value={org.id} className={isDark ? 'bg-[#15151C]' : 'bg-white'}>
                {org.name} ({org.domain})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Admin Role Notice if not Admin */}
      {!isAdmin && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
          isDark ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'
        }`}>
          <div className="flex items-center space-x-3 text-xs">
            <Lock className="w-4 h-4 shrink-0 text-amber-500" />
            <span>
              <strong>RBAC Notice:</strong> You are browsing in Customer mode. Administrative operations (approving payments, editing inventory, minting API keys) require server-verified Admin credentials.
            </span>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(true, 'signin')}
            className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shrink-0 transition shadow"
          >
            Admin Sign In
          </button>
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className={`flex flex-wrap gap-2 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} pb-2`}>
        {[
          { id: 'traffic' as const, label: 'Visitors & Product Views', icon: Eye, liveBadge: shopTraffic?.activeLiveVisitors || 4 },
          { id: 'inventory' as const, label: 'Catalogue & Items', icon: Package },
          { id: 'payments' as const, label: 'Manual Payments Verification', icon: FileCheck, badge: pendingPaymentsCount },
          { id: 'subscriptions' as const, label: 'Subscription & Quotas', icon: Crown },
          { id: 'orders' as const, label: 'Store Orders', icon: ShoppingBag },
          { id: 'apikeys' as const, label: 'API Keys & Ingestion', icon: Key },
          { id: 'algorithms' as const, label: 'Ensemble Weights', icon: Sliders },
          { id: 'telemetry' as const, label: 'System Health', icon: Activity }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeAdminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveAdminTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all relative ${
                isActive
                  ? isDark
                    ? 'bg-white text-black shadow-md'
                    : 'bg-indigo-600 text-white shadow-md'
                  : isDark
                  ? 'text-white/60 hover:text-white hover:bg-white/5'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.liveBadge !== undefined && (
                <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  {tab.liveBadge} Live
                </span>
              )}
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white animate-pulse">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 0: Visitors & Product Views Intelligence */}
      {activeAdminTab === 'traffic' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'} flex items-center gap-2`}>
                <span>Shop Traffic & Product Watch Intelligence</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Real-Time Telemetry
                </span>
              </h2>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5`}>
                Live insight into total customer visits, guest shoppers, dwell time, and how many people watch each product.
              </p>
            </div>

            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => {
                  fetchShopTraffic();
                  fetchProductEngagement();
                }}
                disabled={isLoadingTraffic}
                className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center space-x-2 ${
                  isDark ? 'border-white/10 hover:bg-white/5 text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                } transition`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTraffic ? 'animate-spin' : ''}`} />
                <span>Sync Live Data</span>
              </button>
            </div>
          </div>

          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {/* Total Shop Visits */}
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} flex flex-col justify-between space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Total Shop Visits
                </span>
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {(shopTraffic?.totalVisits || 2514).toLocaleString()}
                </div>
                <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium mt-0.5`}>
                  Store pageviews
                </p>
              </div>
              <div className="pt-2 border-t border-white/5 text-[10px] flex items-center justify-between text-emerald-400 font-bold">
                <span className="flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> +14.2%</span>
                <span className="text-white/40 font-normal">vs last week</span>
              </div>
            </div>

            {/* Unique Visitors */}
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} flex flex-col justify-between space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Unique Visitors
                </span>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {(shopTraffic?.uniqueVisitors || 844).toLocaleString()}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-white/50 mt-0.5 font-mono">
                  <span>{shopTraffic?.registeredCustomerVisits || 322} Members</span>
                  <span>•</span>
                  <span>{shopTraffic?.guestVisits || 522} Guests</span>
                </div>
              </div>
              <div className="pt-2 border-t border-white/5 text-[10px] flex items-center justify-between text-purple-400 font-bold">
                <span>61.8% Guest Traffic</span>
              </div>
            </div>

            {/* Active Live Shoppers */}
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} flex flex-col justify-between space-y-2 relative overflow-hidden`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Live Online Now
                </span>
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Radio className="w-4 h-4 animate-pulse" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-emerald-400 flex items-center gap-2">
                  <span>{shopTraffic?.activeLiveVisitors || 4}</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                </div>
                <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium mt-0.5`}>
                  Shoppers currently browsing
                </p>
              </div>
              <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-300 font-mono font-bold flex items-center gap-1">
                <span>Active sessions within 10m</span>
              </div>
            </div>

            {/* Total Product Watches */}
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} flex flex-col justify-between space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Product Watches
                </span>
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <Flame className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {(shopTraffic?.totalProductViews || 4280).toLocaleString()}
                </div>
                <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium mt-0.5`}>
                  Product detail inspections
                </p>
              </div>
              <div className="pt-2 border-t border-white/5 text-[10px] text-amber-400 font-bold">
                <span>5.1 items viewed / visitor</span>
              </div>
            </div>

            {/* Avg Product Dwell Time */}
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} flex flex-col justify-between space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Avg Product Dwell
                </span>
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {shopTraffic?.avgDwellTimePerProduct || 52}s
                </div>
                <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium mt-0.5`}>
                  Average attention span
                </p>
              </div>
              <div className="pt-2 border-t border-white/5 text-[10px] text-cyan-400 font-bold">
                <span>High Engagement Quality</span>
              </div>
            </div>

            {/* Watch-to-Cart Conversion */}
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} flex flex-col justify-between space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Watch ➔ Cart Rate
                </span>
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
                  <MousePointerClick className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-rose-400">
                  24.6%
                </div>
                <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium mt-0.5`}>
                  Viewers adding to cart
                </p>
              </div>
              <div className="pt-2 border-t border-white/5 text-[10px] text-emerald-400 font-bold">
                <span>8.2% View-to-Buy Rate</span>
              </div>
            </div>
          </div>

          {/* Visual Traffic & Watch Timeline + Acquisition Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timeline Chart */}
            <div className={`lg:col-span-2 p-6 rounded-3xl border ${
              isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
            } space-y-4`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Shop Visits & Product Watch Timeline
                  </h3>
                  <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    Comparison of total shop visits, unique shoppers, product views, and cart additions over the past 7 days.
                  </p>
                </div>
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={shopTraffic?.timeline || []}>
                    <defs>
                      <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorProdViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorCarts" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#222' : '#eee'} />
                    <XAxis dataKey="timestamp" stroke={isDark ? '#777' : '#999'} fontSize={11} />
                    <YAxis stroke={isDark ? '#777' : '#999'} fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#141419' : '#fff',
                        borderColor: isDark ? '#333' : '#ddd',
                        borderRadius: '16px',
                        fontSize: '12px',
                        color: isDark ? '#fff' : '#000'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Area type="monotone" dataKey="visits" name="Shop Visits" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorVisits)" />
                    <Area type="monotone" dataKey="productViews" name="Product Views" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorProdViews)" />
                    <Area type="monotone" dataKey="cartAdditions" name="Added to Cart" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCarts)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Traffic Sources & Device Breakdown */}
            <div className={`p-6 rounded-3xl border ${
              isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
            } space-y-6 flex flex-col justify-between`}>
              <div>
                <h3 className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Traffic Channels & Referrers
                </h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5`}>
                  Where your store visitors originate from
                </p>

                <div className="space-y-3 mt-4">
                  {(shopTraffic?.trafficSources || [
                    { source: 'Direct URL / Bookmark', percentage: 38, visitors: 320 },
                    { source: 'Google Search / Organic', percentage: 29, visitors: 245 },
                    { source: 'Instagram / Social Media', percentage: 18, visitors: 152 },
                    { source: 'Email Newsletter', percentage: 9, visitors: 76 },
                    { source: 'Referral Partner Sites', percentage: 6, visitors: 51 }
                  ]).map((src, i) => (
                    <div key={src.source} className="space-y-1 text-xs">
                      <div className="flex justify-between font-bold">
                        <span className={isDark ? 'text-white/80' : 'text-slate-700'}>{src.source}</span>
                        <span className="font-mono text-indigo-400">{src.percentage}% ({src.visitors})</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                          style={{ width: `${src.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <span className={`text-[11px] font-bold uppercase tracking-wider block mb-3 ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Device Split
                </span>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className={`p-2.5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                    <Laptop className="w-4 h-4 mx-auto text-indigo-400 mb-1" />
                    <div className="text-xs font-black">{shopTraffic?.deviceBreakdown.desktop || 58}%</div>
                    <div className="text-[10px] text-white/40">Desktop</div>
                  </div>
                  <div className={`p-2.5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                    <Smartphone className="w-4 h-4 mx-auto text-emerald-400 mb-1" />
                    <div className="text-xs font-black">{shopTraffic?.deviceBreakdown.mobile || 34}%</div>
                    <div className="text-[10px] text-white/40">Mobile</div>
                  </div>
                  <div className={`p-2.5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                    <Tablet className="w-4 h-4 mx-auto text-purple-400 mb-1" />
                    <div className="text-xs font-black">{shopTraffic?.deviceBreakdown.tablet || 8}%</div>
                    <div className="text-[10px] text-white/40">Tablet</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* "HOW MANY PEOPLE WATCH DIFFERENT PRODUCTS" TABLE & LEADERBOARD */}
          <div className={`p-6 md:p-8 rounded-3xl border ${
            isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
          } space-y-6`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'} flex items-center gap-2`}>
                  <span>Product Watch & Customer Attention Leaderboard</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {filteredProductEngagement.length} Products Tracked
                  </span>
                </h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5`}>
                  Detailed breakdown of how many people watch each item, unique viewers, live watchers, dwell time, and conversions.
                </p>
              </div>

              {/* Search & Category Filter */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px]">
                  <Search className={`w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                  <input
                    type="text"
                    value={productWatchSearch}
                    onChange={(e) => setProductWatchSearch(e.target.value)}
                    placeholder="Search product watches..."
                    className={`w-full pl-9 pr-3.5 py-2 rounded-2xl text-xs border ${
                      isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>

                <select
                  value={productWatchCategory}
                  onChange={(e) => setProductWatchCategory(e.target.value)}
                  aria-label="Filter products by category"
                  className={`px-3 py-2 rounded-2xl text-xs font-bold border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none`}
                >
                  {categories.map(c => <option key={c} value={c} className={isDark ? 'bg-[#15151C]' : 'bg-white'}>{c}</option>)}
                </select>

                {/* Sort dropdown */}
                <select
                  value={productWatchSortBy}
                  onChange={(e) => setProductWatchSortBy(e.target.value as any)}
                  aria-label="Sort products by metric"
                  className={`px-3 py-2 rounded-2xl text-xs font-bold border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none`}
                >
                  <option value="views" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: Most Watched (Views)</option>
                  <option value="watchers" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: Unique Watchers</option>
                  <option value="live" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: Live Watching Now</option>
                  <option value="cartRate" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: Watch ➔ Cart Rate</option>
                  <option value="buyRate" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: View ➔ Buy Rate</option>
                  <option value="dwell" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: Attention Dwell Time</option>
                  <option value="price" className={isDark ? 'bg-[#15151C]' : 'bg-white'}>Sort: Price</option>
                </select>
              </div>
            </div>

            {/* Product Watch Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-200 text-slate-500'} font-bold uppercase tracking-wider text-[10px]`}>
                    <th className="py-3.5 px-4">Rank & Product</th>
                    <th className="py-3.5 px-4 text-center">Total Watches</th>
                    <th className="py-3.5 px-4 text-center">Unique People</th>
                    <th className="py-3.5 px-4 text-center">Live Watchers</th>
                    <th className="py-3.5 px-4 text-center">Avg Attention</th>
                    <th className="py-3.5 px-4 text-center">In Carts</th>
                    <th className="py-3.5 px-4">Conversion Funnel</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                  {filteredProductEngagement.map((item, idx) => (
                    <tr key={item.itemId} className={`${isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/80'} transition`}>
                      {/* Product details */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <span className={`font-mono text-[11px] font-bold w-5 text-center ${
                            idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-amber-600' : isDark ? 'text-white/40' : 'text-slate-400'
                          }`}>
                            #{idx + 1}
                          </span>
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-10 h-10 rounded-xl object-cover bg-black/20 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 max-w-[200px]">
                            <h4 className={`font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              {item.title}
                            </h4>
                            <div className="flex items-center space-x-2 text-[10px] mt-0.5">
                              <span className="font-bold text-indigo-400">{item.category}</span>
                              <span className="text-white/30">•</span>
                              <span className="font-mono text-emerald-400">${item.price.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Total Watches */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-3 py-1 rounded-xl text-xs font-mono font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 inline-flex items-center gap-1.5">
                          <Eye className="w-3 h-3" />
                          {item.totalViews.toLocaleString()}
                        </span>
                      </td>

                      {/* Unique People Watched */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        <div className={isDark ? 'text-white/90' : 'text-slate-800'}>
                          {item.uniqueWatchers.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-white/40 font-normal">
                          {Math.round((item.uniqueWatchers / Math.max(1, item.totalViews)) * 100)}% unique ratio
                        </div>
                      </td>

                      {/* Live Watchers Right Now */}
                      <td className="py-3.5 px-4 text-center">
                        {item.activeLiveWatchers > 0 ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            {item.activeLiveWatchers} Watching Now
                          </span>
                        ) : (
                          <span className="text-white/30 font-mono text-[11px]">—</span>
                        )}
                      </td>

                      {/* Avg Dwell Time */}
                      <td className="py-3.5 px-4 text-center font-mono text-xs">
                        <span className="text-cyan-400 font-bold flex items-center justify-center gap-1">
                          <Clock className="w-3 h-3 text-cyan-400" />
                          {item.avgDwellTimeSeconds}s
                        </span>
                      </td>

                      {/* In Carts */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        <span className="text-amber-400">
                          {item.inCartCount || item.cartAdditions}
                        </span>
                      </td>

                      {/* Conversion Funnel */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1 min-w-[140px]">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-rose-400">{Math.round(item.viewToCartRate * 100)}% Cart</span>
                            <span className="text-emerald-400">{Math.round(item.viewToPurchaseRate * 100)}% Buy</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden flex">
                            <div
                              className="h-full bg-rose-500 rounded-l-full"
                              style={{ width: `${Math.min(100, item.viewToCartRate * 100)}%` }}
                            />
                            <div
                              className="h-full bg-emerald-500 rounded-r-full"
                              style={{ width: `${Math.min(100, item.viewToPurchaseRate * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleSimulateWatch(item.itemId)}
                          disabled={isSimulatingWatch === item.itemId}
                          title="Simulate a customer watch event to test real-time incrementing"
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition inline-flex items-center space-x-1.5 ${
                            isSimulatingWatch === item.itemId
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : isDark
                              ? 'border-white/10 hover:bg-white/10 text-white/80 hover:text-white'
                              : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Play className="w-3 h-3" />
                          <span>{isSimulatingWatch === item.itemId ? 'Recorded!' : 'Simulate Watch (+1)'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* LIVE SHOPPER VISITOR SESSIONS FEED */}
          <div className={`p-6 md:p-8 rounded-3xl border ${
            isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
          } space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'} flex items-center gap-2`}>
                  <span>Live Shopper Sessions Feed</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                </h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5`}>
                  Real-time record of customers and guest shoppers navigating your store, devices, and products they are watching right now.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-white/10 text-white/50' : 'border-slate-200 text-slate-500'} font-bold uppercase tracking-wider text-[10px]`}>
                    <th className="py-3 px-4">Visitor / Customer</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Device & Browser</th>
                    <th className="py-3 px-4">Source Channel</th>
                    <th className="py-3 px-4">Products Watched</th>
                    <th className="py-3 px-4 text-center">Pages / Carts</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                  {(shopTraffic?.recentSessions || []).map(sess => (
                    <tr key={sess.id} className={`${isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/80'} transition`}>
                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${sess.isLive ? 'bg-emerald-400 animate-ping' : 'bg-white/20'}`} />
                          <div>
                            <div className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              {sess.customerName || sess.visitorId}
                            </div>
                            <div className="text-[10px] text-white/40">
                              {sess.userType === 'CUSTOMER' ? 'Registered Member' : 'Anonymous Guest'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <span className="flex items-center space-x-1 text-white/70">
                          <Globe className="w-3 h-3 text-indigo-400" />
                          <span>{sess.location}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-white/60">
                        <div className="capitalize">{sess.device}</div>
                        <div className="text-[10px] text-white/40 truncate max-w-[140px]">{sess.browser}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {sess.source}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {sess.itemsViewed && sess.itemsViewed.length > 0 ? (
                            sess.itemsViewed.slice(0, 3).map(itemId => {
                              const itm = items.find(i => i.id === itemId);
                              return (
                                <span key={itemId} className="px-2 py-0.5 rounded-lg text-[10px] font-mono bg-white/5 border border-white/10 text-white/80 truncate max-w-[110px]">
                                  {itm?.title || itemId}
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-white/30 text-[10px]">Browsed Home / Categories</span>
                          )}
                          {sess.itemsViewed && sess.itemsViewed.length > 3 && (
                            <span className="text-[10px] text-indigo-400 font-bold">+{sess.itemsViewed.length - 3} more</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono">
                        <div className="font-bold">{sess.pagesViewed} pages</div>
                        <div className="text-[10px] text-emerald-400">{sess.addedToCartCount} in cart</div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {sess.isLive ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            Live Now
                          </span>
                        ) : (
                          <span className="text-[10px] text-white/40 font-mono">
                            {new Date(sess.lastActiveAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: Inventory & Catalog Management */}

      {activeAdminTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search catalogue items by title, category, tags..."
                  className={`w-full pl-9 pr-4 py-2 rounded-2xl text-xs border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by Category"
                className={`px-3 py-2 rounded-2xl text-xs font-bold border ${
                  isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                } focus:outline-none`}
              >
                {categories.map(c => <option key={c} value={c} className={isDark ? 'bg-[#15151C]' : 'bg-white'}>{c}</option>)}
              </select>
            </div>

            <button
              onClick={handleOpenAddItem}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-2xl transition shadow-lg shadow-indigo-600/30 flex items-center space-x-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Item</span>
            </button>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredItems.map(item => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-[#0F0F12] border-white/10 hover:border-white/20' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                } flex flex-col justify-between space-y-4 transition`}
              >
                <div className="space-y-3">
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black/20 relative">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-white font-mono text-[10px] font-bold">
                      ${item.price?.toFixed(2)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500">
                      {item.category}
                    </span>
                    <h3 className={`text-sm font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {item.title}
                    </h3>
                    <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} line-clamp-2 mt-1`}>
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-mono opacity-50 truncate max-w-[120px]">
                    ID: {item.id}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleOpenEditItem(item)}
                      className={`p-2 rounded-xl border ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white' : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-800'} transition`}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-2 rounded-xl border border-rose-500/20 hover:bg-rose-500/10 text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Manual Payments Verification */}
      {activeAdminTab === 'payments' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} space-y-1`}>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Pending Verification Requests
              </span>
              <div className="text-3xl font-black text-rose-500 flex items-center gap-2">
                <span>{pendingPaymentsCount}</span>
                {pendingPaymentsCount > 0 && <span className="text-xs font-normal text-rose-400">(Needs Review)</span>}
              </div>
            </div>

            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} space-y-1`}>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Total Approved Subscription Revenue
              </span>
              <div className="text-3xl font-black text-emerald-500">
                ${approvedPaymentsRevenue.toLocaleString()}
              </div>
            </div>

            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} space-y-1`}>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Active Tier Status
              </span>
              <div className="text-2xl font-black text-indigo-500 flex items-center gap-1.5">
                <Crown className="w-5 h-5 text-amber-400" />
                <span>{currentSubscription?.tier || 'STANDARD'}</span>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-slate-400'}`} />
                <input
                  type="text"
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  placeholder="Search by transaction ref, customer email, sender..."
                  className={`w-full pl-9 pr-4 py-2 rounded-2xl text-xs border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="flex items-center space-x-1">
                {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setPaymentStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition ${
                      paymentStatusFilter === st
                        ? isDark ? 'bg-white text-black' : 'bg-indigo-600 text-white'
                        : isDark ? 'bg-white/5 text-white/50 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                fetchManualPayments();
                fetchSubscriptionStatus();
              }}
              className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center space-x-2 ${
                isDark ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Queue</span>
            </button>
          </div>

          {/* Payments Table */}
          <div className={`rounded-3xl border overflow-hidden ${
            isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-white/10 bg-white/5 text-white/60' : 'border-slate-200 bg-slate-50 text-slate-600'} font-bold uppercase text-[10px]`}>
                    <th className="p-4">Reference & Date</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Plan & Amount</th>
                    <th className="p-4">Channel / Sender</th>
                    <th className="p-4">Proof Notes</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center opacity-50">
                        No manual payment submissions found in this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((payment) => (
                      <tr key={payment.id} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50/50'}>
                        <td className="p-4">
                          <div className="font-mono font-bold text-indigo-400">{payment.transactionReference}</div>
                          <div className="text-[10px] opacity-50 mt-0.5">{new Date(payment.createdAt).toLocaleString()}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold">{payment.userName}</div>
                          <div className="text-[10px] opacity-60">{payment.userEmail}</div>
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-emerald-500">${payment.amount} USD</span>
                          <div className="text-[10px] font-bold text-indigo-400 uppercase">{payment.tier} Plan</div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold">{payment.paymentMethod}</div>
                          <div className="text-[10px] opacity-60">Sender: {payment.senderAccountName || 'N/A'}</div>
                        </td>
                        <td className="p-4 max-w-[180px]">
                          <div className="truncate text-xs">{payment.receiptNotes || 'No notes provided'}</div>
                          {payment.receiptUrl && (
                            <a
                              href={payment.receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>View Receipt URL</span>
                            </a>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            payment.status === 'APPROVED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : payment.status === 'REJECTED'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                          }`}>
                            {payment.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {payment.status === 'PENDING' ? (
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedPaymentForReview(payment);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] uppercase shadow transition"
                              >
                                Review & Verify
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] opacity-50 font-mono">
                              Verified {payment.reviewedAt ? new Date(payment.reviewedAt).toLocaleDateString() : ''}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Subscriptions & Quota Overview */}
      {activeAdminTab === 'subscriptions' && (
        <div className="space-y-6">
          <div className={`p-6 md:p-8 rounded-3xl border ${
            isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
          } space-y-6`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <h3 className="text-lg font-black tracking-tight">
                  Tenant Organization Subscription
                </h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} font-medium`}>
                  Real-time quota monitoring and automated rate limiter enforcement.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                  currentSubscription?.status === 'ACTIVE'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  Status: {currentSubscription?.status || 'ACTIVE (DEFAULT)'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <span className="text-[10px] uppercase tracking-wider font-bold opacity-60">Active Plan Tier</span>
                <div className="text-2xl font-black text-indigo-400 flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <span>{currentSubscription?.tier || 'STANDARD'}</span>
                </div>
                <p className="text-xs opacity-60">
                  Rate-limited according to Tier Quota Matrix.
                </p>
              </div>

              <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <span className="text-[10px] uppercase tracking-wider font-bold opacity-60">Monthly Quota Consumption</span>
                <div className="text-2xl font-black text-emerald-400">
                  {((currentSubscription?.usedQuota || 14200) / 1000).toFixed(1)}k / {((currentSubscription?.monthlyQuota || 1000000) / 1000).toFixed(0)}k
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden mt-1">
                  <div className="bg-emerald-500 h-full rounded-full w-[15%]" />
                </div>
              </div>

              <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <span className="text-[10px] uppercase tracking-wider font-bold opacity-60">Connected Store Limits</span>
                <div className="text-2xl font-black text-indigo-400">
                  {currentSubscription?.maxWebsites === 999 ? 'Unlimited' : `${currentSubscription?.maxWebsites || 5} Websites`}
                </div>
                <p className="text-xs opacity-60">
                  Embeddable via 1-Line CDN script.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Store Orders */}
      {activeAdminTab === 'orders' && (
        <div className={`rounded-3xl border overflow-hidden ${
          isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isDark ? 'border-white/10 bg-white/5 text-white/60' : 'border-slate-200 bg-slate-50 text-slate-600'} font-bold uppercase text-[10px]`}>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items Count</th>
                  <th className="p-4">Total ($)</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center opacity-50">No store orders recorded yet.</td>
                  </tr>
                ) : (
                  orders.map(order => (
                    <tr key={order.id} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                      <td className="p-4 font-mono font-bold text-indigo-400">#{order.id}</td>
                      <td className="p-4">
                        <div className="font-bold">{order.customer.name}</div>
                        <div className="text-[10px] opacity-60">{order.customer.email}</div>
                      </td>
                      <td className="p-4">{order.items.length} item(s)</td>
                      <td className="p-4 font-bold text-emerald-500">${order.total.toFixed(2)}</td>
                      <td className="p-4 font-mono uppercase">{order.paymentMethod}</td>
                      <td className="p-4 opacity-70">{new Date(order.createdAt).toLocaleString()}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setActiveOrderForReceipt(order)}
                          className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold text-[10px] uppercase"
                        >
                          View Slip
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: API Keys & Ingestion */}
      {activeAdminTab === 'apikeys' && (
        <div className={`p-6 md:p-8 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">API Ingestion Keys</h3>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Authenticate backend data pipelines, cURL streams, and external mobile applications.
              </p>
            </div>

            <button
              onClick={() => setIsKeyModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition shadow-lg shadow-indigo-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>Create API Key</span>
            </button>
          </div>

          <div className="space-y-3">
            {apiKeys.map(key => (
              <div
                key={key.id}
                className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'
                } flex flex-col md:flex-row md:items-center justify-between gap-4`}
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm">{key.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                      key.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {key.status}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 font-mono text-xs text-indigo-400">
                    <span>{key.key}</span>
                    <button
                      onClick={() => handleCopyKey(key.key, key.id)}
                      className="p-1 rounded hover:bg-white/10 text-white/50 hover:text-white transition"
                    >
                      {copiedKeyId === key.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {key.status === 'ACTIVE' && (
                  <button
                    onClick={() => revokeApiKey(key.id)}
                    className="px-3.5 py-2 rounded-xl border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 text-xs font-bold transition flex items-center space-x-1.5 self-start md:self-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Revoke</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: Algorithms Configuration */}
      {activeAdminTab === 'algorithms' && (
        <div className={`p-6 md:p-8 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Hybrid Ensemble Parameters</h3>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Dynamically adjust algorithmic influence weights in production without restarting servers.
              </p>
            </div>

            <button
              onClick={clearCache}
              className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center space-x-2 ${
                isDark ? 'border-white/10 hover:bg-white/10 text-white' : 'border-slate-200 hover:bg-slate-100 text-slate-800'
              } transition`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Purge Cache & Re-score</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-4`}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold">Collaborative Filtering Weight (CF)</span>
                <span className="font-mono font-bold text-indigo-400">
                  {((algorithmsConfig?.activeConfig?.cfWeight ?? 0.7) * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={algorithmsConfig?.activeConfig?.cfWeight ?? 0.7}
                onChange={(e) => configureAlgorithms({ cfWeight: parseFloat(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-4`}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold">Content-Based Vector Weight (CB)</span>
                <span className="font-mono font-bold text-indigo-400">
                  {((algorithmsConfig?.activeConfig?.cbWeight ?? 0.3) * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={algorithmsConfig?.activeConfig?.cbWeight ?? 0.3}
                onChange={(e) => configureAlgorithms({ cbWeight: parseFloat(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: System Health Telemetry */}
      {activeAdminTab === 'telemetry' && (
        <div className={`p-6 md:p-8 rounded-3xl border ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Inference Telemetry & Cluster Health</h3>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Cluster Operational (99.99%)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-1`}>
              <span className="text-[10px] uppercase font-bold opacity-50">p95 Vector Inference</span>
              <div className="text-2xl font-black text-indigo-400">38.4 ms</div>
            </div>
            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-1`}>
              <span className="text-[10px] uppercase font-bold opacity-50">Database Engine</span>
              <div className="text-2xl font-black text-emerald-400">pgvector (HNSW)</div>
            </div>
            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#141418] border-white/10' : 'bg-slate-50 border-slate-200'} space-y-1`}>
              <span className="text-[10px] uppercase font-bold opacity-50">Event Queue Stream</span>
              <div className="text-2xl font-black text-violet-400">BullMQ Active</div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Payment Review Modal */}
      {selectedPaymentForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className={`w-full max-w-lg rounded-3xl border ${
            isDark ? 'bg-[#0E0E12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
          } p-6 md:p-8 space-y-5`}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2.5">
                <FileCheck className="w-5 h-5 text-indigo-500" />
                <h3 className="text-base font-black">Verify Manual Payment Receipt</h3>
              </div>
              <button
                onClick={() => setSelectedPaymentForReview(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#14141C] border-white/5' : 'bg-slate-50 border-slate-200'} space-y-3 text-xs`}>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Transaction Reference:</span>
                <span className="font-mono font-bold text-indigo-400">{selectedPaymentForReview.transactionReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Customer:</span>
                <span className="font-bold">{selectedPaymentForReview.userName} ({selectedPaymentForReview.userEmail})</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Requested Plan:</span>
                <span className="font-bold text-emerald-400">{selectedPaymentForReview.tier} Tier (${selectedPaymentForReview.amount} USD)</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-60 font-bold">Payment Method:</span>
                <span className="font-bold">{selectedPaymentForReview.paymentMethod}</span>
              </div>
              {selectedPaymentForReview.senderAccountName && (
                <div className="flex justify-between">
                  <span className="opacity-60 font-bold">Sender Name & Account:</span>
                  <span>{selectedPaymentForReview.senderAccountName} ({selectedPaymentForReview.senderAccountNumber || 'N/A'})</span>
                </div>
              )}
              {selectedPaymentForReview.receiptUrl && (
                <div className="pt-2 border-t border-white/5">
                  <a
                    href={selectedPaymentForReview.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline flex items-center gap-1.5 font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Uploaded Payment Receipt Image</span>
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block font-bold">Admin Review Notes / Justification</label>
              <textarea
                rows={2}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="e.g. Verified transaction reference against bank statement. Approved."
                className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                  isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
            </div>

            <div className="pt-2 flex space-x-3 text-xs">
              <button
                type="button"
                disabled={isReviewing}
                onClick={() => handleReviewAction('REJECT')}
                className="flex-1 py-3 rounded-2xl border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 font-bold transition flex items-center justify-center space-x-2"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject Payment</span>
              </button>
              <button
                type="button"
                disabled={isReviewing}
                onClick={() => handleReviewAction('APPROVE')}
                className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Approve & Activate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className={`w-full max-w-lg rounded-3xl border ${
            isDark ? 'bg-[#0E0E12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
          } p-6 md:p-8 space-y-5`}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-black">
                {editingItem ? 'Edit Catalogue Item' : 'Add New Item to Catalogue'}
              </h3>
              <button onClick={() => setIsItemModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold">Item Title</label>
                <input
                  type="text"
                  required
                  value={itemFormData.title}
                  onChange={(e) => setItemFormData({ ...itemFormData, title: e.target.value })}
                  placeholder="e.g. Ultra Wireless ANC Headphones"
                  className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block font-bold">Category</label>
                  <input
                    type="text"
                    required
                    value={itemFormData.category}
                    onChange={(e) => setItemFormData({ ...itemFormData, category: e.target.value })}
                    placeholder="e.g. Audio"
                    className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                      isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-bold">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={itemFormData.price}
                    onChange={(e) => setItemFormData({ ...itemFormData, price: parseFloat(e.target.value) || 0 })}
                    className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                      isDark ? 'bg-white/5 border-white/10 text-white font-mono' : 'bg-slate-50 border-slate-200 text-slate-900 font-mono'
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold">Description</label>
                <textarea
                  rows={3}
                  required
                  value={itemFormData.description}
                  onChange={(e) => setItemFormData({ ...itemFormData, description: e.target.value })}
                  placeholder="Detailed description used to generate 1536-dim semantic embeddings..."
                  className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold">Image URL</label>
                <input
                  type="url"
                  value={itemFormData.imageUrl}
                  onChange={(e) => setItemFormData({ ...itemFormData, imageUrl: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-white font-mono' : 'bg-slate-50 border-slate-200 text-slate-900 font-mono'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={itemFormData.tags}
                  onChange={(e) => setItemFormData({ ...itemFormData, tags: e.target.value })}
                  placeholder="audio, premium, wireless, studio"
                  className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="pt-3 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className={`flex-1 py-3 rounded-2xl border ${
                    isDark ? 'border-white/10 hover:bg-white/5 text-white/70' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  } font-bold transition`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition shadow-lg shadow-indigo-600/25"
                >
                  {isSaving ? 'Processing & Embedding...' : editingItem ? 'Update Item' : 'Save & Vectorize'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate API Key Modal */}
      {isKeyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className={`w-full max-w-md rounded-3xl border ${
            isDark ? 'bg-[#0E0E12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
          } p-6 md:p-8 space-y-5`}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-black">Generate API Key</h3>
              <button onClick={() => setIsKeyModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateKey} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold">Key Name / Description</label>
                <input
                  type="text"
                  required
                  value={keyFormData.name}
                  onChange={(e) => setKeyFormData({ ...keyFormData, name: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold">Rate Limit (Requests / Minute)</label>
                <input
                  type="number"
                  value={keyFormData.rpmLimit}
                  onChange={(e) => setKeyFormData({ ...keyFormData, rpmLimit: parseInt(e.target.value, 10) || 1000 })}
                  className={`w-full px-3.5 py-2.5 rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-white font-mono' : 'bg-slate-50 border-slate-200 text-slate-900 font-mono'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              <div className="pt-3 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsKeyModalOpen(false)}
                  className={`flex-1 py-3 rounded-2xl border ${
                    isDark ? 'border-white/10 hover:bg-white/5 text-white/70' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  } font-bold transition`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition shadow-lg shadow-indigo-600/25"
                >
                  {isSaving ? 'Minting Key...' : 'Generate Key'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
