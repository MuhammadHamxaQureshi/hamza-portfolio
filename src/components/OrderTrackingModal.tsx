import React from 'react';
import {
  Truck,
  X,
  Package,
  CheckCircle2,
  Clock,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const OrderTrackingModal: React.FC = () => {
  const {
    isTrackingModalOpen,
    closeOrderTracking,
    trackingData,
    theme
  } = useRecommendationStore();

  if (!isTrackingModalOpen || !trackingData) return null;

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-md"
        onClick={closeOrderTracking}
      />

      <div
        className={`relative w-full max-w-2xl rounded-3xl ${
          isDark ? 'bg-[#0F0F12] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
        } border p-6 md:p-8 overflow-hidden z-10 space-y-6 max-h-[90vh] overflow-y-auto`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-2xl ${isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-black tracking-tight">Real-Time Delivery Tracker</h3>
                <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                  {trackingData.currentStatus}
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} font-mono`}>
                Tracking #: <strong>{trackingData.trackingNumber}</strong> • Carrier: {trackingData.carrier}
              </p>
            </div>
          </div>

          <button
            onClick={closeOrderTracking}
            className={`p-2 rounded-xl transition ${
              isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Estimated Delivery Banner */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-900'} flex items-center justify-between`}>
          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-indigo-500" />
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-75">Estimated Delivery</span>
              <h4 className="text-base font-black tracking-tight">{trackingData.estimatedDelivery}</h4>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-75">Destination</span>
            <p className="text-xs font-bold truncate max-w-[180px]">{trackingData.destination}</p>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div className="space-y-4 pt-2">
          <h4 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
            Carrier Checkpoints & Progress
          </h4>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-indigo-500/30">
            {trackingData.checkpoints?.map((cp: any, idx: number) => (
              <div key={idx} className="relative flex items-start space-x-4">
                <div
                  className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                    cp.completed
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/30'
                      : isDark
                      ? 'bg-[#0F0F12] border-white/20 text-white/30'
                      : 'bg-white border-slate-300 text-slate-300'
                  }`}
                >
                  {cp.completed ? <CheckCircle2 className="w-3 h-3 stroke-[3]" /> : <Clock className="w-2.5 h-2.5" />}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className={`text-sm font-bold ${cp.completed ? (isDark ? 'text-white' : 'text-slate-900') : (isDark ? 'text-white/40' : 'text-slate-400')}`}>
                      {cp.title}
                    </h5>
                    <span className={`text-[10px] font-mono ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                      {new Date(cp.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${cp.completed ? (isDark ? 'text-white/60' : 'text-slate-600') : (isDark ? 'text-white/30' : 'text-slate-400')}`}>
                    {cp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security & Verification Footer */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'} flex items-center justify-between text-xs`}>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className={isDark ? 'text-white/70' : 'text-slate-600'}>
              Protected by End-to-End Fulfilment SLA & Insurance
            </span>
          </div>
          <button
            onClick={closeOrderTracking}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
