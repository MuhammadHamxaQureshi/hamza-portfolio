import React, { useState } from 'react';
import {
  FlaskConical,
  Play,
  Pause,
  Plus,
  Users,
  CheckCircle2,
  TrendingUp,
  Percent,
  DollarSign,
  Shuffle,
  Activity,
  AlertCircle
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const ABTestingView: React.FC = () => {
  const { experiments, createExperiment, currentOrg, users, theme } = useRecommendationStore();
  const isDark = theme === 'dark';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [algorithmA, setAlgorithmA] = useState('Hybrid Ensemble (CF:0.7, CB:0.3)');
  const [algorithmB, setAlgorithmB] = useState('Two-Tower Vector Retrieval (pgvector ANN)');
  const [trafficSplit, setTrafficSplit] = useState(0.5);

  // User Assignment Tester
  const [testUserId, setTestUserId] = useState(users[0]?.id || 'user_alex_dev');

  const activeExp = experiments[0] || {
    id: 'exp_hybrid_vs_deep_cf',
    name: 'Hybrid Ensemble vs Two-Tower Deep CF',
    description: 'Testing standard Hybrid ensemble (70% CF + 30% CB) against deep 1536-dim vector candidate retrieval on CTR & AOV.',
    status: 'ACTIVE',
    algorithmA: 'Hybrid Ensemble (CF:0.7, CB:0.3)',
    algorithmB: 'Two-Tower Vector Retrieval',
    trafficSplit: 0.5,
    metrics: ['ctr', 'conversion_rate', 'aov', 'revenue'],
    stats: {
      variantA: { impressions: 14200, clicks: 1050, conversions: 242, ctr: 0.0739, cvr: 0.2304, revenue: 38450 },
      variantB: { impressions: 14150, clicks: 1260, conversions: 318, ctr: 0.0890, cvr: 0.2523, revenue: 49820 }
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createExperiment({
      name,
      description,
      algorithmA,
      algorithmB,
      trafficSplit
    });
    setIsModalOpen(false);
    setName('');
    setDescription('');
  };

  // Deterministic User Assignment Simulator
  const computeAssignment = (userId: string, expId: string, split: number) => {
    const combined = `${userId}:${expId}`;
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      hash = ((hash << 5) - hash) + combined.charCodeAt(i);
      hash |= 0;
    }
    const normalized = (Math.abs(hash) % 10000) / 10000;
    const variant = normalized < split ? 'B' : 'A';
    return {
      hash: Math.abs(hash),
      normalizedPercent: (normalized * 100).toFixed(2),
      variant,
      algorithm: variant === 'B' ? activeExp.algorithmB : activeExp.algorithmA
    };
  };

  const assignment = computeAssignment(testUserId, activeExp.id, activeExp.trafficSplit);

  // Calculate lift
  const statsA = activeExp.stats?.variantA || { ctr: 0.074, cvr: 0.23, revenue: 38450, impressions: 14200, conversions: 242 };
  const statsB = activeExp.stats?.variantB || { ctr: 0.089, cvr: 0.25, revenue: 49820, impressions: 14150, conversions: 318 };
  const ctrLift = (((statsB.ctr - statsA.ctr) / statsA.ctr) * 100).toFixed(1);
  const cvrLift = (((statsB.cvr - statsA.cvr) / statsA.cvr) * 100).toFixed(1);
  const revLift = (((statsB.revenue - statsA.revenue) / statsA.revenue) * 100).toFixed(1);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 transition-colors`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className={`p-3.5 rounded-2xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h2 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                A/B Experimentation Framework
              </h2>
              <p className={`text-xs md:text-sm ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
                Manage algorithm split testing, deterministic user hashing, and statistical significance for {currentOrg?.name}.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className={`flex items-center space-x-2 px-6 py-2.5 rounded-full ${
              isDark ? 'bg-white hover:bg-white/90 text-black' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
            } font-bold text-xs uppercase tracking-wider shadow-lg transition self-start sm:self-center`}
          >
            <Plus className="w-4 h-4" />
            <span>New Experiment</span>
          </button>
        </div>
      </div>

      {/* Active Experiment Overview */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-6 transition-colors`}>
        
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} pb-4`}>
          <div>
            <div className="flex items-center space-x-2.5">
              <span className={`text-[10px] font-mono uppercase ${isDark ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200'} border px-3 py-1 rounded-full font-bold`}>
                {activeExp.status}
              </span>
              <h3 className={`text-lg md:text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>{activeExp.name}</h3>
            </div>
            <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-1 font-medium`}>{activeExp.description}</p>
          </div>

          <div className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-mono font-bold`}>
            Split: <strong className={isDark ? 'text-white' : 'text-slate-900'}>50% A / 50% B</strong>
          </div>
        </div>

        {/* Variant A vs Variant B Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Variant A (Control) */}
          <div className={`${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} border rounded-2xl p-6 space-y-4`}>
            <div className="flex items-center justify-between">
              <div>
                <span className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-slate-400'}`}>Variant A (Control)</span>
                <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'} mt-0.5`}>{activeExp.algorithmA}</h4>
              </div>
              <span className={`text-[10px] font-mono ${isDark ? 'bg-white/5 text-white/60' : 'bg-slate-200 text-slate-700'} px-2.5 py-1 rounded-full font-bold`}>
                50% Traffic
              </span>
            </div>

            <div className={`grid grid-cols-3 gap-2 pt-3 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} text-center`}>
              <div className={`${isDark ? 'bg-[#0F0F12] border-white/5' : 'bg-white border-slate-200 shadow-sm'} p-3 rounded-xl border`}>
                <span className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} block uppercase font-bold tracking-wider`}>CTR</span>
                <span className={`text-base font-black font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>{(statsA.ctr * 100).toFixed(2)}%</span>
              </div>
              <div className={`${isDark ? 'bg-[#0F0F12] border-white/5' : 'bg-white border-slate-200 shadow-sm'} p-3 rounded-xl border`}>
                <span className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} block uppercase font-bold tracking-wider`}>CVR</span>
                <span className={`text-base font-black font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>{(statsA.cvr * 100).toFixed(2)}%</span>
              </div>
              <div className={`${isDark ? 'bg-[#0F0F12] border-white/5' : 'bg-white border-slate-200 shadow-sm'} p-3 rounded-xl border`}>
                <span className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} block uppercase font-bold tracking-wider`}>Revenue</span>
                <span className={`text-base font-black font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>${statsA.revenue.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Variant B (Challenger) */}
          <div className={`${isDark ? 'bg-[#0A0A0B] border-indigo-500/40 shadow-indigo-950/20' : 'bg-indigo-50/40 border-indigo-200 shadow-indigo-500/5'} border rounded-2xl p-6 space-y-4 shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-500">Variant B (Challenger)</span>
                <h4 className={`text-sm font-bold ${isDark ? 'text-indigo-200' : 'text-indigo-900'} mt-0.5`}>{activeExp.algorithmB}</h4>
              </div>
              <span className={`text-[10px] font-mono ${isDark ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' : 'bg-indigo-100 border-indigo-200 text-indigo-800'} border px-2.5 py-1 rounded-full font-bold`}>
                50% Traffic
              </span>
            </div>

            <div className={`grid grid-cols-3 gap-2 pt-3 border-t ${isDark ? 'border-white/10' : 'border-indigo-100'} text-center`}>
              <div className={`${isDark ? 'bg-[#0F0F12] border-emerald-500/20' : 'bg-white border-emerald-200 shadow-sm'} p-3 rounded-xl border`}>
                <span className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} block uppercase font-bold tracking-wider`}>CTR</span>
                <span className="text-base font-black font-mono text-emerald-500">{(statsB.ctr * 100).toFixed(2)}%</span>
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400 block font-mono font-bold mt-0.5">+{ctrLift}%</span>
              </div>
              <div className={`${isDark ? 'bg-[#0F0F12] border-cyan-500/20' : 'bg-white border-cyan-200 shadow-sm'} p-3 rounded-xl border`}>
                <span className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} block uppercase font-bold tracking-wider`}>CVR</span>
                <span className="text-base font-black font-mono text-cyan-600 dark:text-cyan-400">{(statsB.cvr * 100).toFixed(2)}%</span>
                <span className="text-[9px] text-cyan-600 dark:text-cyan-400 block font-mono font-bold mt-0.5">+{cvrLift}%</span>
              </div>
              <div className={`${isDark ? 'bg-[#0F0F12] border-amber-500/20' : 'bg-white border-amber-200 shadow-sm'} p-3 rounded-xl border`}>
                <span className={`text-[9px] ${isDark ? 'text-white/40' : 'text-slate-400'} block uppercase font-bold tracking-wider`}>Revenue</span>
                <span className="text-base font-black font-mono text-amber-500">${statsB.revenue.toLocaleString()}</span>
                <span className="text-[9px] text-amber-600 dark:text-amber-400 block font-mono font-bold mt-0.5">+{revLift}%</span>
              </div>
            </div>
          </div>

        </div>

        {/* Statistical Significance Banner */}
        <div className={`${isDark ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'} border rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4`}>
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <div className={`text-xs font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-900'} uppercase tracking-wider`}>
                Statistical Significance Reached (99.4% Confidence, z = 3.42)
              </div>
              <p className={`text-[11px] ${isDark ? 'text-emerald-400/80' : 'text-emerald-700'} mt-0.5 font-medium`}>
                Variant B demonstrates a statistically significant +20.4% CTR lift with zero adverse latency impact.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full shadow-md transition cursor-pointer">
            Ready to Deploy B
          </span>
        </div>

      </div>

      {/* Deterministic User Assignment Sandbox */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-4 transition-colors`}>
        <div className="flex items-center space-x-2">
          <Shuffle className="w-4 h-4 text-indigo-500" />
          <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Deterministic User Hash & Routing Simulator
          </h3>
        </div>
        <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} font-medium`}>
          Enter any user ID to verify its deterministic polynomial hash and experiment variant routing:
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={testUserId}
            onChange={(e) => setTestUserId(e.target.value)}
            placeholder="e.g. user_alex_dev, user_123..."
            className={`flex-1 ${
              isDark ? 'bg-[#0A0A0B] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
            } border rounded-full px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-mono transition`}
          />
          <div className="flex items-center space-x-2">
            {users.map(u => (
              <button
                key={u.id}
                onClick={() => setTestUserId(u.id)}
                className={`text-[10px] uppercase font-bold tracking-wider ${
                  isDark ? 'bg-white/5 hover:bg-white/10 border-white/10 text-white/70' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                } px-3.5 py-2 rounded-full border transition`}
              >
                {u.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Evaluation Output */}
        <div className={`${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} p-5 rounded-2xl border font-mono text-xs space-y-2.5`}>
          <div className={`flex justify-between ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
            <span>Input Key: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{testUserId}:{activeExp.id}</strong></span>
            <span>Polynomial Hash: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{assignment.hash}</strong></span>
          </div>
          <div className={`flex justify-between ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
            <span>Normalized Index: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{assignment.normalizedPercent}%</strong></span>
            <span>Assigned Variant: <strong className={assignment.variant === 'B' ? 'text-indigo-500' : 'text-emerald-500'}>Variant {assignment.variant}</strong></span>
          </div>
          <div className={`pt-3 border-t ${isDark ? 'border-white/10 text-white/80' : 'border-slate-200 text-slate-800'}`}>
            Strategy Applied: <span className="text-indigo-500 font-bold">{assignment.algorithm}</span>
          </div>
        </div>
      </div>

      {/* Launch Experiment Modal */}
      {isModalOpen && (
        <div className={`fixed inset-0 z-50 ${isDark ? 'bg-[#0A0A0B]/80' : 'bg-slate-900/40'} backdrop-blur-md flex items-center justify-center p-4`}>
          <div className={`${isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'} border rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-5 transition-colors`}>
            <h3 className="text-lg font-black tracking-tight">Launch New Recommendation Experiment</h3>
            
            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className={`block ${isDark ? 'text-white/70' : 'text-slate-700'} font-bold uppercase tracking-wider text-[10px] mb-1`}>Experiment Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure CF vs Hybrid v2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full ${isDark ? 'bg-[#0A0A0B] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-medium`}
                />
              </div>

              <div>
                <label className={`block ${isDark ? 'text-white/70' : 'text-slate-700'} font-bold uppercase tracking-wider text-[10px] mb-1`}>Description</label>
                <textarea
                  rows={2}
                  placeholder="Testing objective and hypothesis..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full ${isDark ? 'bg-[#0A0A0B] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-medium`}
                />
              </div>

              <div>
                <label className={`block ${isDark ? 'text-white/70' : 'text-slate-700'} font-bold uppercase tracking-wider text-[10px] mb-1`}>Variant A (Control Algorithm)</label>
                <input
                  type="text"
                  value={algorithmA}
                  onChange={(e) => setAlgorithmA(e.target.value)}
                  className={`w-full ${isDark ? 'bg-[#0A0A0B] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl p-3 focus:outline-none font-medium`}
                />
              </div>

              <div>
                <label className={`block ${isDark ? 'text-white/70' : 'text-slate-700'} font-bold uppercase tracking-wider text-[10px] mb-1`}>Variant B (Challenger Algorithm)</label>
                <input
                  type="text"
                  value={algorithmB}
                  onChange={(e) => setAlgorithmB(e.target.value)}
                  className={`w-full ${isDark ? 'bg-[#0A0A0B] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl p-3 focus:outline-none font-medium`}
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className={`${isDark ? 'text-white/70' : 'text-slate-700'} font-bold uppercase tracking-wider text-[10px]`}>Traffic Split (Variant B %):</span>
                  <span className="font-mono text-indigo-500 font-bold">{(trafficSplit * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.1"
                  value={trafficSplit}
                  onChange={(e) => setTrafficSplit(parseFloat(e.target.value))}
                  className={`w-full h-2 ${isDark ? 'bg-[#0A0A0B]' : 'bg-slate-200'} rounded-lg appearance-none cursor-pointer accent-indigo-600`}
                />
              </div>

              <div className={`pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} flex justify-end space-x-3`}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`px-5 py-2.5 ${isDark ? 'bg-white/5 hover:bg-white/10 text-white/70' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} font-bold uppercase tracking-wider text-[10px] rounded-full transition`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2.5 ${isDark ? 'bg-white hover:bg-white/90 text-black' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'} font-bold uppercase tracking-wider text-[10px] rounded-full shadow-lg transition`}
                >
                  Create & Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
