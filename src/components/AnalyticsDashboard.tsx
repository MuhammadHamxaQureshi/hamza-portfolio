import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Percent,
  DollarSign,
  Zap,
  Activity,
  Clock,
  PieChart as PieIcon,
  Sparkles,
  Layers,
  Award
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
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const AnalyticsDashboard: React.FC = () => {
  const { analytics, currentOrg, theme } = useRecommendationStore();
  const isDark = theme === 'dark';

  const summary = analytics?.summary || {
    totalRequests: 48500,
    impressions: 48500,
    clicks: 3840,
    conversions: 890,
    ctr: 0.0792,
    conversionRate: 0.2318,
    revenue: 146850,
    aov: 165,
    engagementScore: 0.88,
    latency: { p50: 38, p95: 114, p99: 185 },
    cacheHitRate: 0.86,
    diversityScore: 0.91,
    noveltyScore: 0.78
  };

  const historical = analytics?.historical || [];

  // Algorithm comparison data
  const algorithmData = [
    { name: 'Hybrid Ensemble', ctr: 7.9, cvr: 23.2, latency: 42 },
    { name: 'Two-Tower ANN', ctr: 8.9, cvr: 25.2, latency: 68 },
    { name: 'Collaborative Filter', ctr: 6.4, cvr: 18.5, latency: 35 },
    { name: 'Trending Velocity', ctr: 6.8, cvr: 19.1, latency: 22 }
  ];

  // Category Affinity distribution
  const categoryData = Object.entries(analytics?.categoryAffinities || {
    'Computers & Tech': 38,
    'Audio & Acoustics': 32,
    'Desk & Peripherals': 18,
    'Office & Ergonomics': 12
  }).map(([subject, value]) => ({
    subject,
    affinity: value,
    fullMark: 50
  }));

  const chartGridStroke = isDark ? '#27272a' : '#e2e8f0';
  const chartAxisStroke = isDark ? '#71717a' : '#94a3b8';
  const tooltipBg = isDark ? '#0A0A0B' : '#FFFFFF';
  const tooltipBorder = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const tooltipColor = isDark ? '#FFFFFF' : '#0F172A';

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 transition-colors`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className={`p-3.5 rounded-2xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h2 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Telemetry & Performance Analytics
              </h2>
              <p className={`text-xs md:text-sm ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
                Real-time attribution, conversion lift, latency percentiles, and algorithm benchmarking for {currentOrg?.name}.
              </p>
            </div>
          </div>

          <div className={`flex items-center space-x-2 text-xs font-mono ${isDark ? 'bg-[#0A0A0B] border-white/10 text-white/70' : 'bg-slate-100 border-slate-200 text-slate-700'} px-3.5 py-2 rounded-full border shadow-sm`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-1"></span>
            <span className="font-bold uppercase tracking-wider text-[10px]">Live Ingestion</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CTR */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-lg shadow-slate-200/40'} border rounded-2xl p-6 space-y-2 transition-colors`}>
          <div className={`flex items-center justify-between ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
            <span className="text-[10px] font-bold uppercase tracking-widest">Click-Through Rate</span>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>
          <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-mono tracking-tight`}>
            {(summary.ctr * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] text-emerald-500 flex items-center space-x-1 font-bold">
            <span>+1.4% vs baseline random</span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-lg shadow-slate-200/40'} border rounded-2xl p-6 space-y-2 transition-colors`}>
          <div className={`flex items-center justify-between ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
            <span className="text-[10px] font-bold uppercase tracking-widest">Conversion Rate</span>
            <Percent className="w-4 h-4 text-cyan-500" />
          </div>
          <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-mono tracking-tight`}>
            {(summary.conversionRate * 100).toFixed(2)}%
          </div>
          <div className="text-[11px] text-cyan-600 dark:text-cyan-400 flex items-center space-x-1 font-bold">
            <span>{summary.conversions} attributed orders</span>
          </div>
        </div>

        {/* Revenue Attribution */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-lg shadow-slate-200/40'} border rounded-2xl p-6 space-y-2 transition-colors`}>
          <div className={`flex items-center justify-between ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
            <span className="text-[10px] font-bold uppercase tracking-widest">Attributed Revenue</span>
            <DollarSign className="w-4 h-4 text-amber-500" />
          </div>
          <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-mono tracking-tight`}>
            ${summary.revenue.toLocaleString()}
          </div>
          <div className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} flex items-center space-x-1 font-medium`}>
            <span>AOV: ${summary.aov}</span>
          </div>
        </div>

        {/* Latency p95 */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-lg shadow-slate-200/40'} border rounded-2xl p-6 space-y-2 transition-colors`}>
          <div className={`flex items-center justify-between ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
            <span className="text-[10px] font-bold uppercase tracking-widest">Latency (p95)</span>
            <Zap className="w-4 h-4 text-purple-500" />
          </div>
          <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} font-mono tracking-tight`}>
            {summary.latency?.p95 || 114}<span className={`text-sm font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} ml-1`}>ms</span>
          </div>
          <div className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} flex items-center space-x-2 font-mono font-medium`}>
            <span>p50: {summary.latency?.p50 || 38}ms</span>
            <span>•</span>
            <span>p99: {summary.latency?.p99 || 185}ms</span>
          </div>
        </div>

      </div>

      {/* Secondary Metrics Pill Strip */}
      <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 ${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} border p-5 rounded-2xl text-xs transition-colors`}>
        <div className={`flex items-center justify-between px-3 ${isDark ? 'border-white/10' : 'border-slate-200'} border-r`}>
          <span className={`${isDark ? 'text-white/40' : 'text-slate-500'} uppercase tracking-wider text-[10px] font-bold`}>Cache Hit Rate:</span>
          <strong className="text-indigo-500 font-mono font-bold text-sm">{(summary.cacheHitRate * 100).toFixed(1)}%</strong>
        </div>
        <div className={`flex items-center justify-between px-3 ${isDark ? 'border-white/10' : 'border-slate-200'} border-r`}>
          <span className={`${isDark ? 'text-white/40' : 'text-slate-500'} uppercase tracking-wider text-[10px] font-bold`}>Diversity Score:</span>
          <strong className="text-cyan-500 font-mono font-bold text-sm">{(summary.diversityScore * 100).toFixed(0)}/100</strong>
        </div>
        <div className={`flex items-center justify-between px-3 ${isDark ? 'border-white/10' : 'border-slate-200'} border-r`}>
          <span className={`${isDark ? 'text-white/40' : 'text-slate-500'} uppercase tracking-wider text-[10px] font-bold`}>Novelty Score:</span>
          <strong className="text-purple-500 font-mono font-bold text-sm">{(summary.noveltyScore * 100).toFixed(0)}/100</strong>
        </div>
        <div className="flex items-center justify-between px-3">
          <span className={`${isDark ? 'text-white/40' : 'text-slate-500'} uppercase tracking-wider text-[10px] font-bold`}>Max Target:</span>
          <strong className={`font-mono font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>10k req/s</strong>
        </div>
      </div>

      {/* Charts Row 1: Historical Requests & Revenue Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Historical Ingestion & Requests */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-4 transition-colors`}>
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
              14-Day Inference Queries
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Total recommendation requests vs cached hits.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historical}>
                <defs>
                  <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} />
                <XAxis dataKey="date" stroke={chartAxisStroke} fontSize={10} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke={chartAxisStroke} fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipColor, borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="totalRequests" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorReq)" name="Inference Requests" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue & Conversion Lift */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-4 transition-colors`}>
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Attributed Revenue Trend ($ USD)
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Revenue generated from recommendation conversions.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historical}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} />
                <XAxis dataKey="date" stroke={chartAxisStroke} fontSize={10} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke={chartAxisStroke} fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipColor, borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" name="Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Charts Row 2: Algorithm Performance & Category Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Performance by Algorithm */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-4 transition-colors`}>
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Algorithm Benchmark (CTR vs CVR %)
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Comparison across Collaborative, Vector Cosine, Hybrid, and Trending strategies.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={algorithmData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} />
                <XAxis dataKey="name" stroke={chartAxisStroke} fontSize={10} interval={0} />
                <YAxis stroke={chartAxisStroke} fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipColor, borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="ctr" fill="#6366f1" name="CTR (%)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cvr" fill="#06b6d4" name="CVR (%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Affinity Radar */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-4 transition-colors`}>
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Category Affinity Distribution
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Engagement density across top categories in {currentOrg?.name}.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={categoryData}>
                <PolarGrid stroke={chartGridStroke} />
                <PolarAngleAxis dataKey="subject" stroke={chartAxisStroke} fontSize={10} />
                <PolarRadiusAxis stroke={chartAxisStroke} fontSize={9} />
                <Radar name="Affinity Density" dataKey="affinity" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipColor, borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
