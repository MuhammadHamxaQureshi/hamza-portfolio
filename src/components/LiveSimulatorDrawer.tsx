import React, { useState } from 'react';
import {
  Activity,
  X,
  Zap,
  Play,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const LiveSimulatorDrawer: React.FC = () => {
  const {
    isSimulatorOpen,
    setIsSimulatorOpen,
    simulateLiveStream,
    isRefreshingRecs,
    items,
    currentUser,
    userProfile,
    theme
  } = useRecommendationStore();

  const [isSimulating, setIsSimulating] = useState(false);
  const [streamLog, setStreamLog] = useState<string[]>([
    'Vector engine initialized at 1536 dimensions',
    'Real-time streaming pipeline ready for event ingress'
  ]);

  if (!isSimulatorOpen) return null;

  const isDark = theme === 'dark';

  const handleRunSimulation = async (batchCount: number) => {
    setIsSimulating(true);
    setStreamLog(prev => [
      `▶ Dispatched batch of ${batchCount} simulated user interactions`,
      ...prev.slice(0, 10)
    ]);

    await simulateLiveStream(batchCount);

    setStreamLog(prev => [
      `✓ Vector centroid recalculated for "${currentUser?.name}"`,
      `✓ Dynamic ranker weights adjusted & cache updated`,
      ...prev.slice(0, 10)
    ]);
    setIsSimulating(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsSimulatorOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          className={`w-screen max-w-md ${
            isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
          } border-l flex flex-col`}
        >
          {/* Header */}
          <div className={`p-6 border-b ${isDark ? 'border-white/10' : 'border-slate-200'} flex items-center justify-between`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-2xl ${isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'}`}>
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Live Event Simulator</h3>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                  Simulate realtime event streams & observe vector re-ranking
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsSimulatorOpen(false)}
              className={`p-2 rounded-xl transition ${
                isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Active User Vector Summary */}
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
              <span className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                Target Persona
              </span>
              <h4 className="font-bold text-sm mt-0.5">{currentUser?.name}</h4>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-1`}>
                Interactions logged: <strong>{userProfile?.interactionCount || 0}</strong>
              </p>
            </div>

            {/* Simulation Controls */}
            <div className="space-y-3">
              <h4 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                Trigger Ingress Stream
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleRunSimulation(3)}
                  disabled={isSimulating || isRefreshingRecs}
                  className="p-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex flex-col items-center justify-center space-y-2 shadow-lg shadow-indigo-600/20 transition disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>3 Micro-Events</span>
                </button>

                <button
                  onClick={() => handleRunSimulation(10)}
                  disabled={isSimulating || isRefreshingRecs}
                  className="p-4 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs uppercase tracking-wider flex flex-col items-center justify-center space-y-2 shadow-lg shadow-violet-600/20 transition disabled:opacity-50"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>10 Burst Stream</span>
                </button>
              </div>
            </div>

            {/* Realtime Event Logs Stream */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                  Ingress Log Stream
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className={`p-4 rounded-2xl font-mono text-[11px] leading-relaxed space-y-2 border ${
                isDark ? 'bg-black/60 border-white/10 text-indigo-300' : 'bg-slate-900 border-slate-800 text-emerald-400'
              } max-h-60 overflow-y-auto`}>
                {streamLog.map((log, idx) => (
                  <div key={idx} className="truncate">
                    <span className="opacity-40 mr-1.5">[{new Date().toLocaleTimeString()}]</span>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className={`p-6 border-t ${isDark ? 'border-white/10 bg-[#0A0A0B]' : 'border-slate-200 bg-slate-50'}`}>
            <button
              onClick={() => setIsSimulatorOpen(false)}
              className="w-full py-3 rounded-xl border border-slate-200 dark:border-white/10 font-bold text-xs uppercase tracking-wider hover:bg-slate-100 dark:hover:bg-white/5 transition"
            >
              Close Simulator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
