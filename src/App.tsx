/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useRecommendationStore } from './store/useRecommendationStore';
import { RecommendaSidebar } from './components/RecommendaSidebar';
import { RecommendaTopBar } from './components/RecommendaTopBar';
import { RecommendaHome } from './components/RecommendaHome';
import { RecommendaAnalytics } from './components/RecommendaAnalytics';
import { RecommendaPreferences } from './components/RecommendaPreferences';
import { WebsiteManagement } from './components/WebsiteManagement';
import { ABTestingView } from './components/ABTestingView';
import { BatchJobManager } from './components/BatchJobManager';
import { ApiExplorer } from './components/ApiExplorer';
import { AdminPanel } from './components/AdminPanel';
import { LiveStorefront } from './components/LiveStorefront';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { LandingPage } from './components/LandingPage';

import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ExplanationModal } from './components/ExplanationModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CompareModal } from './components/CompareModal';
import { SearchModal } from './components/SearchModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { LiveSimulatorDrawer } from './components/LiveSimulatorDrawer';
import { AuthModal } from './components/AuthModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const {
    init,
    isLoading,
    error,
    activeTab,
    setActiveTab,
    lastEventToast
  } = useRecommendationStore();

  const [currentView, setCurrentView] = useState<string>('home');

  useEffect(() => {
    init();
  }, [init]);

  const handleSelectView = (view: string) => {
    setCurrentView(view);
    if (view === 'home' || view === 'discover' || view === 'categories' || view === 'recommendations' || view === 'saved' || view === 'recent') {
      setActiveTab('storefront');
    } else if (view === 'landing') {
      setActiveTab('landing');
    } else if (view === 'analytics' || view === 'reports') {
      setActiveTab('analytics');
    } else if (view === 'websites') {
      setActiveTab('websites');
    } else if (view === 'experiments') {
      setActiveTab('experiments');
    } else if (view === 'content') {
      setActiveTab('admin');
    } else if (view === 'api') {
      setActiveTab('api');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex antialiased selection:bg-blue-600 selection:text-white">
      
      {/* Left Dark Sidebar Navigation matching screenshot */}
      <RecommendaSidebar
        currentView={currentView}
        onSelectView={handleSelectView}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        
        {/* Top Header matching screenshot */}
        <RecommendaTopBar
          currentView={currentView}
          onSelectView={handleSelectView}
        />

        {/* Dynamic Center View */}
        <main className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-lg flex items-center justify-center animate-pulse">
                <Sparkles className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
              <div className="text-sm font-bold text-slate-900 tracking-tight">
                Loading Recommenda Engine...
              </div>
              <p className="text-xs text-slate-400">
                Synchronizing real-time personalization vectors
              </p>
            </div>
          ) : error ? (
            <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto mt-16 shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Connection Error</h3>
              <p className="text-xs text-rose-600">{error}</p>
              <button
                onClick={() => init()}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* Center View: Storefront / Home / Categories / Recommendations / Saved / Recent */}
              {(currentView === 'home' || currentView === 'discover' || currentView === 'categories' || currentView === 'recommendations' || currentView === 'saved' || currentView === 'recent') && (
                <RecommendaHome currentView={currentView} onSelectView={handleSelectView} />
              )}

              {/* Platform Landing & SDK Overview */}
              {currentView === 'landing' && (
                <LandingPage />
              )}

              {/* Left View: Recommendation Analytics */}
              {(currentView === 'analytics' || currentView === 'reports') && (
                <RecommendaAnalytics />
              )}

              {/* Right View: Profile & Preferences */}
              {(currentView === 'preferences' || currentView === 'account') && (
                <RecommendaPreferences />
              )}

              {/* Enterprise Subviews */}
              {currentView === 'websites' && <WebsiteManagement />}
              {currentView === 'experiments' && <ABTestingView />}
              {currentView === 'content' && <AdminPanel />}
              {currentView === 'users' && <AnalyticsDashboard />}
              {currentView === 'segments' && <AnalyticsDashboard />}
              {currentView === 'batch' && <BatchJobManager />}
              {currentView === 'api' && <ApiExplorer />}
            </>
          )}
        </main>
      </div>

      {/* Real-time Ingestion Toast */}
      {lastEventToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-2xl flex items-center space-x-3 text-xs shadow-2xl animate-in slide-in-from-bottom-5 duration-300">
          <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">Real-Time Ingestion:</span>{' '}
            <span className="font-medium text-slate-200 ml-1">{lastEventToast.message}</span>
          </div>
        </div>
      )}

      {/* Global Interactive Drawers & Modals */}
      <CartDrawer />
      <CheckoutModal />
      <ItemDetailModal />
      <ExplanationModal />
      <WishlistDrawer />
      <CompareModal />
      <SearchModal />
      <OrderTrackingModal />
      <LiveSimulatorDrawer />
      <AuthModal />
      <SubscriptionModal />
    </div>
  );
}
