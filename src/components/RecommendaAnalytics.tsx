import React from 'react';
import {
  TrendingUp,
  Download,
  Calendar,
  Layers,
  Sparkles,
  Zap,
  ArrowUpRight,
  HelpCircle,
  Clock,
  ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const performanceData = [
  { day: 'May 12', impressions: 380000, clicks: 140000 },
  { day: 'May 13', impressions: 430000, clicks: 180000 },
  { day: 'May 14', impressions: 390000, clicks: 160000 },
  { day: 'May 15', impressions: 460000, clicks: 210000 },
  { day: 'May 16', impressions: 420000, clicks: 195000 },
  { day: 'May 17', impressions: 510000, clicks: 230000 },
  { day: 'May 18', impressions: 580000, clicks: 275000 },
];

const topRecommendations = [
  { rank: 1, title: 'Wireless Headphones', ctr: '12.4%' },
  { rank: 2, title: 'Smart Watch Series 8', ctr: '11.7%' },
  { rank: 3, title: 'Running Shoes', ctr: '10.2%' },
  { rank: 4, title: 'Coffee Maker', ctr: '9.8%' },
  { rank: 5, title: 'DSLR Camera', ctr: '8.9%' },
];

const engagementData = [
  { name: 'Viewed', value: 42, color: '#2563EB' },
  { name: 'Clicked', value: 28, color: '#06B6D4' },
  { name: 'Added to Cart', value: 18, color: '#10B981' },
  { name: 'Purchased', value: 12, color: '#F59E0B' },
];

export const RecommendaAnalytics: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F8FAFC] min-h-screen p-6 lg:p-8 space-y-8 max-w-[1400px] mx-auto">
      
      {/* Top Performance Overview 4 KPI Cards matching screenshot */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Performance Overview
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Total Impressions */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Total Impressions</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 font-mono">
              2.45M
            </div>
            <div className="flex items-center space-x-1.5 mt-2">
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                +12.5%
              </span>
              <span className="text-[11px] text-slate-400 font-medium">vs last 7 days</span>
            </div>
          </div>

          {/* Card 2: Click Through Rate */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Click Through Rate</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 font-mono">
              8.75%
            </div>
            <div className="flex items-center space-x-1.5 mt-2">
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                +2.4%
              </span>
              <span className="text-[11px] text-slate-400 font-medium">vs last 7 days</span>
            </div>
          </div>

          {/* Card 3: Conversion Rate */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Conversion Rate</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 font-mono">
              3.21%
            </div>
            <div className="flex items-center space-x-1.5 mt-2">
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                +1.1%
              </span>
              <span className="text-[11px] text-slate-400 font-medium">vs last 7 days</span>
            </div>
          </div>

          {/* Card 4: Engagement Score */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Engagement Score</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mt-1 font-mono">
              68.4
            </div>
            <div className="flex items-center space-x-1.5 mt-2">
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                +3.6%
              </span>
              <span className="text-[11px] text-slate-400 font-medium">vs last 7 days</span>
            </div>
          </div>

        </div>
      </section>

      {/* Recommendation Performance Graph matching screenshot */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Recommendation Performance
            </h2>
          </div>

          {/* Chart Legend matching screenshot */}
          <div className="flex items-center space-x-4 text-xs font-medium">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-0.5 bg-blue-600 rounded-full"></span>
              <span className="text-slate-600">Impressions</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-0.5 bg-cyan-500 rounded-full"></span>
              <span className="text-slate-600">Clicks</span>
            </div>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="h-[280px] w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
                tickFormatter={(val) => (val === 0 ? '0' : `${val / 1000}K`)}
                domain={[0, 600000]}
                ticks={[0, 150000, 300000, 450000, 600000]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderRadius: '12px',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                }}
                formatter={(value: any) => [Number(value).toLocaleString(), '']}
              />
              <Line
                type="monotone"
                dataKey="impressions"
                name="Impressions"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="clicks"
                name="Clicks"
                stroke="#06B6D4"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#06B6D4', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Split: Top Performing Recommendations & User Engagement */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Top Performing Recommendations (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Top Performing Recommendations
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              By Click Through Rate
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {topRecommendations.map((item) => (
                <div
                  key={item.rank}
                  className="py-3 flex items-center justify-between group hover:bg-slate-50 px-2 rounded-xl transition"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-slate-400 font-mono w-4">
                      {item.rank}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition">
                      {item.title}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 font-mono">
                    {item.ctr}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-2 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Aggregated across 1536-dim vector ANN index</span>
            <span className="text-emerald-600 font-bold">+28.4% Lift</span>
          </div>
        </div>

        {/* Right Column: User Engagement Donut Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              User Engagement
            </h2>

            {/* Donut Chart with central 42% */}
            <div className="relative h-[200px] w-full flex items-center justify-center mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={engagementData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {engagementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderRadius: '8px',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '11px'
                    }}
                    formatter={(val) => [`${val}%`, 'Engagement Share']}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Central Metric */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900 font-mono">
                  42%
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                  Viewed
                </span>
              </div>
            </div>
          </div>

          {/* Legend below donut */}
          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 text-xs">
            {engagementData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 font-medium">{item.name}</span>
                <span className="text-slate-400 font-mono text-[11px]">({item.value}%)</span>
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
};
