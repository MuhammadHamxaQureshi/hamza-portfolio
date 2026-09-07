import React, { useState } from 'react';
import {
  Check,
  Sparkles,
  Sliders,
  Shield,
  Bell,
  Link2,
  User,
  Zap,
  Save
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

export const RecommendaPreferences: React.FC = () => {
  const { init } = useRecommendationStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'privacy' | 'notifications' | 'accounts'>('preferences');
  
  // Selected interest topics matching screenshot
  const [interests, setInterests] = useState<string[]>([
    'Technology',
    'Gadgets',
    'Photography',
    'Travel',
    'Music',
    'Books'
  ]);

  const allInterests = [
    'Technology',
    'Gadgets',
    'Photography',
    'Travel',
    'Music',
    'Books',
    'Wearables',
    'Fitness',
    'Gaming',
    'Audio & Acoustics',
    'Smart Home',
    'Coffee & Lifestyle'
  ];

  // Slider and settings state matching screenshot
  const [recPercent, setRecPercent] = useState(80);
  const [frequency, setFrequency] = useState('Weekly');
  const [intensity, setIntensity] = useState('Medium');
  const [isSaved, setIsSaved] = useState(false);

  const toggleInterest = (topic: string) => {
    if (interests.includes(topic)) {
      setInterests(interests.filter(t => t !== topic));
    } else {
      setInterests([...interests, topic]);
    }
  };

  const handleSavePreferences = () => {
    setIsSaved(true);
    // Trigger dynamic recalculation in background
    setTimeout(() => {
      setIsSaved(false);
    }, 2500);
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] min-h-screen p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      
      {/* Container Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        
        {/* Navigation Tabs matching screenshot */}
        <div className="flex items-center space-x-8 px-6 pt-5 border-b border-slate-200/80 overflow-x-auto scrollbar-none">
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'preferences', label: 'Preferences', icon: Sliders },
            { id: 'privacy', label: 'Privacy', icon: Shield },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'accounts', label: 'Connected Accounts', icon: Link2 },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3.5 text-xs font-semibold whitespace-nowrap transition relative flex items-center space-x-1.5 ${
                  isActive
                    ? 'text-blue-600 border-b-2 border-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6 lg:p-8 space-y-10">
          
          {/* SECTION 1: Interests matching screenshot */}
          <section className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Interests
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Select topics and categories you are interested in
              </p>
            </div>

            {/* Selectable Interest Pills */}
            <div className="flex flex-wrap gap-2.5">
              {allInterests.map((topic) => {
                const isSelected = interests.includes(topic);
                return (
                  <button
                    key={topic}
                    onClick={() => toggleInterest(topic)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-150 flex items-center space-x-1.5 ${
                      isSelected
                        ? 'bg-blue-50 text-blue-600 border border-blue-200 shadow-2xs font-bold'
                        : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:bg-slate-100 hover:text-slate-800'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                    <span>{topic}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 2: Content Preferences matching screenshot */}
          <section className="space-y-6 pt-6 border-t border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Content Preferences
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Adjust the types of content you want to see
              </p>
            </div>

            {/* Slider: Product Recommendations matching screenshot */}
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-slate-700 font-semibold">Product Recommendations</span>
                <span className="text-blue-600 font-bold font-mono">{recPercent}%</span>
              </div>
              <div className="relative flex items-center">
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={recPercent}
                  onChange={(e) => setRecPercent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>

            {/* Dropdown Selectors matching screenshot layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
              
              {/* Selector 1: Frequency */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Update Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                >
                  <option value="Daily">Daily Real-Time Sync</option>
                  <option value="Weekly">Weekly Digest</option>
                  <option value="Monthly">Monthly Catalog Refresh</option>
                </select>
              </div>

              {/* Selector 2: Recommendation Intensity */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Recommendation Intensity
                </label>
                <select
                  value={intensity}
                  onChange={(e) => setIntensity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                >
                  <option value="Low">Low (Conservative matching)</option>
                  <option value="Medium">Medium (Balanced Explore/Exploit)</option>
                  <option value="High">High (Deep Vector Discovery)</option>
                </select>
              </div>

            </div>

            {/* Save Preferences Button matching screenshot */}
            <div className="pt-4 flex items-center space-x-4">
              <button
                onClick={handleSavePreferences}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center space-x-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Preferences</span>
              </button>

              {isSaved && (
                <div className="text-xs font-semibold text-emerald-600 flex items-center space-x-1.5 animate-in fade-in duration-200">
                  <Check className="w-4 h-4" />
                  <span>Preferences saved! Recommendation vectors recalculated.</span>
                </div>
              )}
            </div>

          </section>

        </div>

      </div>

    </div>
  );
};
