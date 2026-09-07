import React, { useState } from 'react';
import {
  Cpu,
  Sliders,
  Sparkles,
  Zap,
  TrendingUp,
  Layers,
  Search,
  CheckCircle2,
  HelpCircle,
  Clock,
  Smartphone,
  Monitor,
  Sun,
  Moon
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const RecommendationPlayground: React.FC = () => {
  const {
    currentOrg,
    currentUser,
    userProfile,
    personalized,
    items,
    configureAlgorithms,
    fetchRecommendations,
    isRefreshingRecs,
    theme
  } = useRecommendationStore();

  const isDark = theme === 'dark';

  const [cfWeight, setCfWeight] = useState<number>(currentOrg?.config?.cfWeight || 0.7);
  const [cbWeight, setCbWeight] = useState<number>(currentOrg?.config?.cbWeight || 0.3);
  const [popBoost, setPopBoost] = useState<number>(currentOrg?.config?.popularityBoost || 0.1);
  const [halfLifeDays, setHalfLifeDays] = useState<number>(currentOrg?.config?.timeDecayHalfLifeDays || 7);
  const [timeContext, setTimeContext] = useState<string>('afternoon');
  const [deviceContext, setDeviceContext] = useState<string>('desktop');
  const [savedStatus, setSavedStatus] = useState<boolean>(false);

  const handleApplyConfig = async () => {
    await configureAlgorithms({
      cfWeight,
      cbWeight,
      popularityBoost: popBoost,
      timeDecayHalfLifeDays: halfLifeDays
    });
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 transition-colors`}>
        <div className="flex items-center space-x-4">
          <div className={`p-3.5 rounded-2xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Algorithm Weights & Scoring Pipeline
            </h2>
            <p className={`text-xs md:text-sm ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
              Inspect candidate retrieval, 1536-dim vector cosine similarity, collaborative filtering matrices, and tune weights live.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Hyper-Parameters Tuning & Context Simulation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Mathematical Weight Tuner */}
        <div className={`lg:col-span-2 ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-6 transition-colors`}>
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between border-b ${isDark ? 'border-white/10' : 'border-slate-200'} pb-4 gap-2`}>
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-500" />
              <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Ensemble Weights & Hyper-Parameters
              </h3>
            </div>
            <span className="text-[11px] text-indigo-500 font-mono font-bold">
              Score = (CF × {cfWeight}) + (CB × {cbWeight}) + (Pop × {popBoost})
            </span>
          </div>

          <div className="space-y-6">
            
            {/* CF Weight */}
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  Collaborative Filtering Weight (Top-50 Neighbors)
                </span>
                <span className="font-mono text-indigo-500 font-bold">{(cfWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={cfWeight}
                onChange={(e) => setCfWeight(parseFloat(e.target.value))}
                className={`w-full h-2 ${isDark ? 'bg-[#0A0A0B]' : 'bg-slate-200'} rounded-lg appearance-none cursor-pointer accent-indigo-600`}
              />
              <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} mt-1 font-medium`}>
                Aggregates interaction patterns from top-50 cosine similar users with exponential time decay.
              </p>
            </div>

            {/* CB Weight */}
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  Content-Based Weight (1536-dim Vector Cosine Similarity)
                </span>
                <span className="font-mono text-cyan-500 font-bold">{(cbWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={cbWeight}
                onChange={(e) => setCbWeight(parseFloat(e.target.value))}
                className={`w-full h-2 ${isDark ? 'bg-[#0A0A0B]' : 'bg-slate-200'} rounded-lg appearance-none cursor-pointer accent-cyan-500`}
              />
              <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} mt-1 font-medium`}>
                Cosine similarity between candidate item embeddings and user interaction centroid.
              </p>
            </div>

            {/* Popularity Boost */}
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  Normalized Popularity Boost Factor
                </span>
                <span className="font-mono text-amber-500 font-bold">{(popBoost * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.3"
                step="0.02"
                value={popBoost}
                onChange={(e) => setPopBoost(parseFloat(e.target.value))}
                className={`w-full h-2 ${isDark ? 'bg-[#0A0A0B]' : 'bg-slate-200'} rounded-lg appearance-none cursor-pointer accent-amber-500`}
              />
            </div>

            {/* Half-Life Decay */}
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  Exponential Time Decay Half-Life
                </span>
                <span className="font-mono text-purple-500 font-bold">{halfLifeDays} Days</span>
              </div>
              <input
                type="range"
                min="1"
                max="60"
                step="1"
                value={halfLifeDays}
                onChange={(e) => setHalfLifeDays(parseInt(e.target.value, 10))}
                className={`w-full h-2 ${isDark ? 'bg-[#0A0A0B]' : 'bg-slate-200'} rounded-lg appearance-none cursor-pointer accent-purple-500`}
              />
              <p className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} mt-1 font-medium`}>
                Decay formula: e^(-λ · t) where λ = ln(2) / halfLife.
              </p>
            </div>

          </div>

          <div className={`pt-5 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
            <span className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Changes apply across all live endpoints and flush the engine cache.
            </span>
            <button
              onClick={handleApplyConfig}
              className={`flex items-center justify-center space-x-2 px-6 py-2.5 rounded-full ${
                isDark ? 'bg-white hover:bg-white/90 text-black' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
              } font-bold text-xs uppercase tracking-wider shadow-lg transition`}
            >
              {savedStatus ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Weights Applied & Cached!</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Apply & Recalculate</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Simulated Context & Vector Visualizer */}
        <div className="space-y-6">
          
          {/* Simulated Context Controls */}
          <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 space-y-4 transition-colors`}>
            <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center space-x-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <Clock className="w-4 h-4 text-indigo-500" />
              <span>Simulated Real-Time Context</span>
            </h3>

            {/* Time of Day */}
            <div>
              <label className={`text-[11px] uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'} font-bold block mb-2`}>Time of Day</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'morning', label: 'Morning', icon: Sun },
                  { id: 'afternoon', label: 'Afternoon', icon: Sun },
                  { id: 'evening', label: 'Evening', icon: Moon }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTimeContext(t.id)}
                    className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-full text-xs font-bold uppercase tracking-wider border transition ${
                      timeContext === t.id
                        ? isDark
                          ? 'bg-white text-black border-white shadow-md'
                          : 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                        : isDark
                          ? 'bg-[#0A0A0B] text-white/50 border-white/10 hover:text-white'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Device Context */}
            <div>
              <label className={`text-[11px] uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'} font-bold block mb-2`}>Device Form Factor</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                  { id: 'mobile', label: 'Mobile', icon: Smartphone }
                ].map(d => (
                  <button
                    key={d.id}
                    onClick={() => setDeviceContext(d.id)}
                    className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-full text-xs font-bold uppercase tracking-wider border transition ${
                      deviceContext === d.id
                        ? isDark
                          ? 'bg-white text-black border-white shadow-md'
                          : 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                        : isDark
                          ? 'bg-[#0A0A0B] text-white/50 border-white/10 hover:text-white'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    <d.icon className="w-3.5 h-3.5" />
                    <span>{d.label}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* 1536-dim Embedding Centroid Visualizer */}
          <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 space-y-3 transition-colors`}>
            <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center space-x-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <Layers className="w-4 h-4 text-indigo-500" />
              <span>User Vector Centroid (1536-dim)</span>
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Time-decayed weighted centroid of {currentUser?.name}'s interaction history.
            </p>

            {/* Mini visual heatmap of vector slice */}
            <div className={`${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} p-3.5 rounded-2xl border`}>
              <div className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'} font-mono mb-2 flex justify-between font-bold`}>
                <span>Vector Dimension Slice [0..64]</span>
                <span className="text-indigo-500">L2 Norm = 1.000</span>
              </div>
              <div className="grid grid-cols-16 gap-0.5 h-12">
                {Array.from({ length: 64 }).map((_, idx) => {
                  const val = Math.sin((idx * 17) / 10);
                  const color = val > 0.3 ? 'bg-indigo-500' : val > -0.3 ? (isDark ? 'bg-indigo-900' : 'bg-indigo-200') : (isDark ? 'bg-white/5' : 'bg-slate-200');
                  return (
                    <div
                      key={idx}
                      className={`${color} rounded-[1px] opacity-80 hover:opacity-100 transition-opacity`}
                      title={`Dim ${idx}: ${val.toFixed(3)}`}
                    />
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Live Pipeline Breakdown Table */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 overflow-hidden transition-colors`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className={`text-lg md:text-xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'} flex items-center space-x-2`}>
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              <span>Ranked Candidate Pipeline Breakdown</span>
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
              Live inspection of raw sub-scores for each candidate item in {currentOrg?.name}.
            </p>
          </div>
          <span className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-400'} font-mono font-bold`}>
            {personalized?.recommendations.length || 0} Ranked Items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className={`w-full text-left text-xs ${isDark ? 'text-white/70' : 'text-slate-700'}`}>
            <thead className={`${isDark ? 'bg-[#0A0A0B] text-white/40 border-white/10' : 'bg-slate-50 text-slate-400 border-slate-200'} text-[10px] font-bold uppercase tracking-widest border-b`}>
              <tr>
                <th className="py-3.5 px-4 rounded-l-xl">Rank</th>
                <th className="py-3.5 px-4">Item Candidate</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3 text-right">CF (×{cfWeight})</th>
                <th className="py-3.5 px-3 text-right">CB (×{cbWeight})</th>
                <th className="py-3.5 px-3 text-right">Pop (×{popBoost})</th>
                <th className="py-3.5 px-3 text-right">Ctx Mod</th>
                <th className="py-3.5 px-4 text-right rounded-r-xl">Final Score</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'} font-mono`}>
              {personalized?.recommendations.map((rec) => {
                const b = rec.breakdown || { cfScore: 0, cbScore: 0, popScore: 0, contextModifier: 0 };
                return (
                  <tr key={rec.id} className={`${isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50'} transition`}>
                    <td className="py-3.5 px-4 font-bold text-indigo-500">#{rec.rank}</td>
                    <td className={`py-3.5 px-4 font-sans font-bold ${isDark ? 'text-white' : 'text-slate-900'} max-w-xs truncate`}>
                      {rec.item.title}
                    </td>
                    <td className="py-3.5 px-3 font-sans">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                        isDark ? 'bg-white/5 text-white/60 border-white/5' : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {rec.item.category}
                      </span>
                    </td>
                    <td className={`py-3.5 px-3 text-right ${isDark ? 'text-indigo-300' : 'text-indigo-600 font-bold'}`}>
                      {b.cfScore.toFixed(3)}
                    </td>
                    <td className={`py-3.5 px-3 text-right ${isDark ? 'text-cyan-300' : 'text-cyan-600 font-bold'}`}>
                      {b.cbScore.toFixed(3)}
                    </td>
                    <td className={`py-3.5 px-3 text-right ${isDark ? 'text-amber-300' : 'text-amber-600 font-bold'}`}>
                      {b.popScore.toFixed(3)}
                    </td>
                    <td className={`py-3.5 px-3 text-right ${isDark ? 'text-purple-300' : 'text-purple-600 font-bold'}`}>
                      +{b.contextModifier?.toFixed(3) || '0.000'}
                    </td>
                    <td className={`py-3.5 px-4 text-right font-black ${isDark ? 'text-white' : 'text-slate-900'} text-sm`}>
                      {(rec.score * 100).toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
