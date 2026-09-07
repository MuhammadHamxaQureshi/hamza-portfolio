import React from 'react';
import {
  Layers,
  Play,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Database,
  Trash2,
  Sparkles,
  Zap,
  Server
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const BatchJobManager: React.FC = () => {
  const { batchJobs, runBatchJob, currentOrg, clearCache, theme } = useRecommendationStore();
  const isDark = theme === 'dark';

  const jobsList = [
    {
      type: 'generate-item-embeddings' as const,
      title: 'Generate Item Vector Embeddings',
      description: 'Bulk generates 1536-dim semantic embeddings for all items in tenant catalogue using OpenAI/pgvector pipeline.',
      icon: Cpu,
      badge: 'Vector Math'
    },
    {
      type: 'generate-user-embeddings' as const,
      title: 'Update User Profile Centroids',
      description: 'Recomputes time-decayed preference centroids across all user interaction histories (30-day half-life).',
      icon: Database,
      badge: 'Centroid Math'
    },
    {
      type: 'daily-recommendations' as const,
      title: 'Pre-Compute Daily Recommendations',
      description: 'Generates and warms top-10 personalized recommendations into Redis / Cache for instant sub-20ms hits.',
      icon: Sparkles,
      badge: 'Cache Warming'
    },
    {
      type: 'popularity-update' as const,
      title: 'Recompute Popularity & Trending Decay',
      description: 'Calculates 24-hour interaction velocity against historical views and normalizes popularity scores.',
      icon: Zap,
      badge: 'Velocity Scoring'
    }
  ];

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 transition-colors`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className={`p-3.5 rounded-2xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h2 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Background Batch Pipelines
              </h2>
              <p className={`text-xs md:text-sm ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
                Execute asynchronous batch pipelines, vector embedding syncs, cache warming, and telemetry recalculations for {currentOrg?.name}.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => clearCache()}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase tracking-wider transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Flush Engine Cache</span>
            </button>
          </div>
        </div>
      </div>

      {/* Available Batch Pipelines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {jobsList.map(job => {
          const Icon = job.icon;
          const isRunning = batchJobs.some(j => j.type === job.type && j.status === 'RUNNING');

          return (
            <div
              key={job.type}
              className={`${
                isDark ? 'bg-[#0F0F12] border-white/10 hover:border-white/20' : 'bg-white border-slate-200 shadow-lg hover:border-indigo-200'
              } border rounded-2xl p-6 space-y-4 transition`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5 text-white border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
                    <Icon className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div>
                    <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{job.title}</h3>
                    <span className={`text-[10px] font-mono uppercase ${
                      isDark ? 'bg-white/5 text-white/40 border-white/10' : 'bg-slate-100 text-slate-500 border-slate-200'
                    } border px-2.5 py-0.5 rounded-full mt-1 inline-block font-bold`}>
                      {job.badge}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => runBatchJob(job.type)}
                  disabled={isRunning}
                  className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider shadow transition ${
                    isRunning
                      ? isDark ? 'bg-white/5 text-white/30 cursor-not-allowed' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : isDark ? 'bg-white hover:bg-white/90 text-black shadow-lg' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <RotateCw className="w-3 h-3 animate-spin" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Trigger Job</span>
                    </>
                  )}
                </button>
              </div>

              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-600'} leading-relaxed font-medium`}>
                {job.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Execution History & Progress Stream */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-5 transition-colors`}>
        <div className={`flex items-center justify-between border-b ${isDark ? 'border-white/10' : 'border-slate-200'} pb-4`}>
          <div className="flex items-center space-x-2">
            <Server className="w-4 h-4 text-indigo-500" />
            <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Recent Job Executions & Queue State
            </h3>
          </div>
          <span className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'} font-mono font-bold`}>
            {batchJobs.length} Jobs Executed
          </span>
        </div>

        <div className="space-y-4">
          {batchJobs.map((job) => (
            <div
              key={job.id}
              className={`${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-50 border-slate-200'} border rounded-2xl p-5 space-y-3 font-mono text-xs`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    job.status === 'COMPLETED'
                      ? isDark ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : job.status === 'RUNNING'
                      ? isDark ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30 animate-pulse' : 'bg-indigo-50 text-indigo-700 border-indigo-200 animate-pulse'
                      : isDark ? 'bg-rose-500/10 text-rose-300 border-rose-500/30' : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {job.status}
                  </span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{job.type}</span>
                  <span className={isDark ? 'text-white/40' : 'text-slate-400'}>({job.id})</span>
                </div>

                <div className={`${isDark ? 'text-white/40' : 'text-slate-500'} text-[11px] font-bold`}>
                  Processed {job.processed}/{job.total} records
                </div>
              </div>

              {/* Progress Bar */}
              <div className={`w-full ${isDark ? 'bg-white/10' : 'bg-slate-200'} rounded-full h-2 overflow-hidden`}>
                <div
                  className={`h-full transition-all duration-300 ${
                    job.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-indigo-600'
                  }`}
                  style={{ width: `${job.progress}%` }}
                />
              </div>

              {/* Real-time Logs Stream */}
              {job.logs && job.logs.length > 0 && (
                <div className={`${isDark ? 'bg-[#0F0F12] border-white/5' : 'bg-white border-slate-200 shadow-sm'} p-3 rounded-xl border text-[11px] space-y-1 max-h-24 overflow-y-auto no-scrollbar`}>
                  {job.logs.slice(-4).map((log, lIdx) => (
                    <div key={lIdx} className={`${isDark ? 'text-white/80' : 'text-slate-700'} font-mono`}>
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
