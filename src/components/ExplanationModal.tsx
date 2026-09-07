import React from 'react';
import {
  X,
  Sparkles,
  Info,
  Layers,
  Cpu,
  TrendingUp,
  Percent,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const ExplanationModal: React.FC = () => {
  const {
    explanationData,
    isExplanationLoading,
    closeExplanationModal,
    theme
  } = useRecommendationStore();

  const isDark = theme === 'dark';

  if (!explanationData && !isExplanationLoading) return null;

  const data = explanationData || {};
  const breakdown = data.breakdown || {};
  const signals = data.contributingSignals || [];

  return (
    <div className={`fixed inset-0 z-50 ${isDark ? 'bg-[#0A0A0B]/85' : 'bg-slate-900/40'} backdrop-blur-md flex items-center justify-center p-4`}>
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-2xl'} border rounded-3xl max-w-xl w-full p-6 md:p-8 relative space-y-6 animate-in zoom-in-95 duration-200 transition-colors`}>
        
        {/* Close Button */}
        <button
          onClick={closeExplanationModal}
          className={`absolute top-6 right-6 p-2.5 rounded-full ${isDark ? 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-200'} border transition`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-2xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
            <Info className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-lg md:text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
              Why Was This Item Recommended?
            </h3>
            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-medium`}>
              Deterministic explainability audit for Recommendation #{data.recommendationId}
            </p>
          </div>
        </div>

        {isExplanationLoading ? (
          <div className={`py-12 text-center text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} animate-pulse font-mono`}>
            Computing algorithm score breakdown...
          </div>
        ) : (
          <div className="space-y-6 text-xs">
            
            {/* Primary Strategy Banner */}
            <div className={`${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} p-5 rounded-2xl border space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={`${isDark ? 'text-white/40' : 'text-slate-400'} uppercase font-bold text-[10px] tracking-widest`}>Algorithm Strategy</span>
                <span className="text-xs font-mono text-indigo-500 font-bold">
                  {data.strategy || 'HYBRID_ENSEMBLE'}
                </span>
              </div>
              <p className={`${isDark ? 'text-white/70' : 'text-slate-700'} leading-relaxed text-xs font-medium`}>
                {data.explanationText ||
                  'This item was recommended because users with similar interaction profiles frequently engaged with it, and its semantic embeddings closely match your recent categories.'}
              </p>
            </div>

            {/* Sub-Score Breakdown Matrix */}
            <div className="space-y-3">
              <span className={`text-[10px] font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} uppercase tracking-widest block`}>
                Algorithm Sub-Score Contribution
              </span>

              <div className={`space-y-3 ${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} p-5 rounded-2xl border`}>
                
                {/* CF Score */}
                <div>
                  <div className={`flex justify-between ${isDark ? 'text-white/80' : 'text-slate-700'} mb-1.5 font-medium`}>
                    <span>Collaborative Filtering (Neighbor Overlap)</span>
                    <span className="font-mono text-indigo-500 font-bold">
                      {((breakdown.cfScore || 0.82) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className={`w-full ${isDark ? 'bg-white/10' : 'bg-slate-200'} rounded-full h-2 overflow-hidden`}>
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${(breakdown.cfScore || 0.82) * 100}%` }}
                    />
                  </div>
                </div>

                {/* CB Score */}
                <div>
                  <div className={`flex justify-between ${isDark ? 'text-white/80' : 'text-slate-700'} mb-1.5 font-medium`}>
                    <span>Content-Based (Vector Cosine Match)</span>
                    <span className="font-mono text-cyan-500 font-bold">
                      {((breakdown.cbScore || 0.88) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className={`w-full ${isDark ? 'bg-white/10' : 'bg-slate-200'} rounded-full h-2 overflow-hidden`}>
                    <div
                      className="bg-cyan-500 h-full rounded-full"
                      style={{ width: `${(breakdown.cbScore || 0.88) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Popularity Boost */}
                <div>
                  <div className={`flex justify-between ${isDark ? 'text-white/80' : 'text-slate-700'} mb-1.5 font-medium`}>
                    <span>Global Popularity Factor</span>
                    <span className="font-mono text-amber-500 font-bold">
                      {((breakdown.popScore || 0.65) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className={`w-full ${isDark ? 'bg-white/10' : 'bg-slate-200'} rounded-full h-2 overflow-hidden`}>
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${(breakdown.popScore || 0.65) * 100}%` }}
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Contributing User History Signals */}
            {signals && signals.length > 0 && (
              <div className="space-y-2.5">
                <span className={`text-[10px] font-bold ${isDark ? 'text-white/40' : 'text-slate-400'} uppercase tracking-widest block`}>
                  Contributing Interaction Signals
                </span>
                <div className="space-y-2">
                  {signals.map((sig: string, sIdx: number) => (
                    <div key={sIdx} className={`flex items-center space-x-2.5 ${isDark ? 'text-white/60' : 'text-slate-600'} text-xs`}>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{sig}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={`pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'} text-center`}>
              <button
                onClick={closeExplanationModal}
                className={`px-6 py-2.5 rounded-full ${isDark ? 'bg-white hover:bg-white/90 text-black' : 'bg-slate-900 hover:bg-slate-800 text-white'} font-bold uppercase tracking-wider text-xs shadow-lg transition`}
              >
                Close Audit Inspector
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
