import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Clock, Zap, Layers } from 'lucide-react';
import { RecommendationResponse } from '../types';
import { ItemCard } from './ItemCard';
import { useRecommendationStore } from '../store/useRecommendationStore';

interface RecommendationSectionProps {
  title: string;
  subtitle?: string;
  response: RecommendationResponse | null;
  isLoading?: boolean;
  strategyBadge?: string;
  emptyMessage?: string;
}

export const RecommendationSection: React.FC<RecommendationSectionProps> = ({
  title,
  subtitle,
  response,
  isLoading = false,
  strategyBadge,
  emptyMessage = 'No recommendations available for this segment.'
}) => {
  const { theme } = useRecommendationStore();
  const isDark = theme === 'dark';

  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 5;

  if (isLoading) {
    return (
      <section className="mb-10 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-2">
            <div className={`h-6 w-48 ${isDark ? 'bg-white/10' : 'bg-slate-200'} rounded-lg`}></div>
            <div className={`h-4 w-72 ${isDark ? 'bg-white/5' : 'bg-slate-100'} rounded-lg`}></div>
          </div>
          <div className={`h-8 w-24 ${isDark ? 'bg-white/10' : 'bg-slate-200'} rounded-full`}></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((idx) => (
            <div key={idx} className={`h-72 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'} rounded-2xl border`}></div>
          ))}
        </div>
      </section>
    );
  }

  if (!response || !response.recommendations || response.recommendations.length === 0) {
    return null; // Hide itself when empty
  }

  const recommendations = response.recommendations;
  const totalPages = Math.ceil(recommendations.length / itemsPerPage);
  const currentItems = recommendations.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePrev = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  return (
    <section className={`mb-10 ${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200/80 shadow-xl shadow-slate-200/40'} border rounded-3xl p-6 md:p-8 transition-all duration-300`}>
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {title}
            </h3>
            {strategyBadge && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full border ${
                isDark ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
              }`}>
                {strategyBadge}
              </span>
            )}
            {response.experiment && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full border ${
                isDark ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                A/B: Var {response.experiment.variant}
              </span>
            )}
          </div>
          {subtitle && (
            <p className={`text-xs md:text-sm ${isDark ? 'text-white/50' : 'text-slate-500'} mt-1 font-medium`}>
              {subtitle}
            </p>
          )}
        </div>

        {/* Navigation & Telemetry Stats */}
        <div className="flex items-center space-x-3 self-end md:self-center">
          
          {/* Latency & Cache Pill */}
          <div className={`flex items-center space-x-2 text-[11px] font-mono ${
            isDark ? 'text-white/60 bg-[#0A0A0B] border-white/10' : 'text-slate-600 bg-slate-100 border-slate-200'
          } px-3.5 py-1.5 rounded-full border shadow-sm`}>
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3 text-indigo-500" />
              <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{response.latencyMs}ms</span>
            </span>
            <span className={isDark ? 'text-white/20' : 'text-slate-300'}>•</span>
            <span className={response.cached ? 'text-indigo-500 font-bold' : (isDark ? 'text-white/40' : 'text-slate-400')}>
              {response.cached ? 'HIT' : 'REALTIME'}
            </span>
          </div>

          {/* Carousel Arrows */}
          {totalPages > 1 && (
            <div className={`flex items-center space-x-1.5 ${isDark ? 'bg-[#0A0A0B] border-white/10' : 'bg-slate-100 border-slate-200'} p-1 rounded-full border shadow-sm`}>
              <button
                onClick={handlePrev}
                aria-label="Previous page"
                className={`p-1.5 rounded-full ${isDark ? 'text-white/60 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-white'} transition`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className={`text-xs px-1 font-mono font-bold ${isDark ? 'text-white/80' : 'text-slate-700'}`}>
                {currentPage + 1}/{totalPages}
              </span>
              <button
                onClick={handleNext}
                aria-label="Next page"
                className={`p-1.5 rounded-full ${isDark ? 'text-white/60 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-white'} transition`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Items Grid Carousel (5 items per page) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {currentItems.map((rec) => (
          <ItemCard
            key={rec.id}
            item={rec.item}
            recommendation={rec}
            variant="carousel"
          />
        ))}
      </div>

      {/* Dot Indicators */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-1.5 mt-6">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              className={`h-1.5 rounded-full transition-all ${
                currentPage === idx
                  ? 'w-6 bg-indigo-600'
                  : isDark ? 'w-2 bg-white/10 hover:bg-white/20' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
              aria-label={`Go to page ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
