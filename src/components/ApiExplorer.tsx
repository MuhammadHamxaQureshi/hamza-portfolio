import React, { useState } from 'react';
import {
  Terminal,
  Play,
  Copy,
  Check,
  Code2,
  Send,
  Sparkles,
  Lock,
  Layers
} from 'lucide-react';
import { useRecommendationStore } from '../store/useRecommendationStore';

interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  category: 'Recommendations' | 'Events' | 'User Profiles' | 'CDN SDK & Third-Party' | 'Admin';
  description: string;
  queryParams?: Record<string, string>;
  bodyParams?: Record<string, any>;
}

export const ApiExplorer: React.FC = () => {
  const { currentOrgId, currentUserId, items, theme, websites } = useRecommendationStore();
  const isDark = theme === 'dark';
  const currentSiteId = websites[0]?.id || 'site_demo_store';

  const endpoints: ApiEndpoint[] = [
    {
      id: 'sdk_recs',
      method: 'GET',
      path: '/api/v1/sdk/recommendations',
      category: 'CDN SDK & Third-Party',
      description: 'Fetch real-time recommendations for third-party sites using visitorId or userId with instant activity boost.',
      queryParams: {
        siteId: currentSiteId,
        visitorId: 'vis_guest_8921a',
        type: 'personalized',
        limit: '4',
        recentItems: items[0]?.id || 'prod_01',
        recentCategories: 'Computers & Workstations'
      }
    },
    {
      id: 'sdk_events',
      method: 'POST',
      path: '/api/v1/sdk/events',
      category: 'CDN SDK & Third-Party',
      description: 'Ingest client telemetry events from 1-line CDN SDK with automatic category & item affinity learning.',
      bodyParams: {
        siteId: currentSiteId,
        visitorId: 'vis_guest_8921a',
        eventType: 'CLICK',
        itemId: items[0]?.id || 'prod_01',
        category: 'Computers & Workstations'
      }
    },
    {
      id: 'sdk_identify',
      method: 'POST',
      path: '/api/v1/sdk/identify',
      category: 'CDN SDK & Third-Party',
      description: 'Identity stitching: Merge guest visitor activity into a logged-in user profile seamlessly.',
      bodyParams: {
        siteId: currentSiteId,
        visitorId: 'vis_guest_8921a',
        userId: 'user_alex_dev',
        traits: { email: 'alex@company.io', name: 'Alex Rivera' }
      }
    },
    {
      id: 'rec_pers',
      method: 'GET',
      path: '/api/v1/recommendations/personalized',
      category: 'Recommendations',
      description: 'Fetch personalized hybrid recommendations (CF + Vector Embeddings + Popularity).',
      queryParams: {
        userId: currentUserId || 'user_alex_dev',
        limit: '5',
        device: 'desktop'
      }
    },
    {
      id: 'rec_sim',
      method: 'GET',
      path: '/api/v1/recommendations/similar',
      category: 'Recommendations',
      description: 'Fetch similar items via 1536-dim vector cosine similarity and attribute matching.',
      queryParams: {
        itemId: items[0]?.id || 'prod_01',
        limit: '4'
      }
    },
    {
      id: 'rec_trend',
      method: 'GET',
      path: '/api/v1/recommendations/trending',
      category: 'Recommendations',
      description: 'Fetch trending items using 24-hour interaction velocity decay.',
      queryParams: {
        timeRange: 'day',
        limit: '5'
      }
    },
    {
      id: 'rec_pop',
      method: 'GET',
      path: '/api/v1/recommendations/popular',
      category: 'Recommendations',
      description: 'Fetch most popular items across the organization.',
      queryParams: {
        timeRange: 'week',
        limit: '5'
      }
    },
    {
      id: 'rec_recent',
      method: 'GET',
      path: '/api/v1/recommendations/recent',
      category: 'Recommendations',
      description: 'Fetch recently viewed or interacted items for user session.',
      queryParams: {
        userId: currentUserId || 'user_alex_dev',
        limit: '5'
      }
    },
    {
      id: 'rec_explain',
      method: 'POST',
      path: '/api/v1/recommendations/explain',
      category: 'Recommendations',
      description: 'Retrieve score breakdown and explainability metadata for a recommendation.',
      bodyParams: {
        recommendationId: 'rec_pers_01',
        userId: currentUserId || 'user_alex_dev'
      }
    },
    {
      id: 'evt_track',
      method: 'POST',
      path: '/api/v1/events',
      category: 'Events',
      description: 'Ingest single real-time user interaction event.',
      bodyParams: {
        userId: currentUserId || 'user_alex_dev',
        itemId: items[0]?.id || 'prod_01',
        eventType: 'purchase',
        metadata: { value: 399.99 }
      }
    },
    {
      id: 'user_prof',
      method: 'GET',
      path: `/api/v1/users/${currentUserId || 'user_alex_dev'}/profile`,
      category: 'User Profiles',
      description: 'Get full user profile, preferences, affinities, and interaction history.'
    },
    {
      id: 'user_prefs',
      method: 'POST',
      path: `/api/v1/users/${currentUserId || 'user_alex_dev'}/preferences`,
      category: 'User Profiles',
      description: 'Update explicit user category and tag preferences.',
      bodyParams: {
        favoriteCategories: ['Computers & Workstations', 'Audio & Acoustics'],
        preferredTags: ['developer', 'noise-canceling']
      }
    },
    {
      id: 'adm_algos',
      method: 'GET',
      path: '/api/v1/admin/algorithms',
      category: 'Admin',
      description: 'Get active algorithm configuration and deployed models.'
    },
    {
      id: 'adm_ana',
      method: 'GET',
      path: '/api/v1/admin/analytics',
      category: 'Admin',
      description: 'Fetch aggregate telemetry, CTR, conversion rates, and latency rollups.'
    }
  ];

  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpoint>(endpoints[0]);
  const [queryParams, setQueryParams] = useState<Record<string, string>>(endpoints[0].queryParams || {});
  const [bodyParamsText, setBodyParamsText] = useState<string>(
    endpoints[0].bodyParams ? JSON.stringify(endpoints[0].bodyParams, null, 2) : ''
  );
  const [responseJson, setResponseJson] = useState<any>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSelect = (ep: ApiEndpoint) => {
    setSelectedEndpoint(ep);
    setQueryParams(ep.queryParams || {});
    setBodyParamsText(ep.bodyParams ? JSON.stringify(ep.bodyParams, null, 2) : '');
    setResponseJson(null);
  };

  const constructUrl = () => {
    let url = selectedEndpoint.path;
    const searchParams = new URLSearchParams();
    searchParams.append('organizationId', currentOrgId);
    Object.entries(queryParams).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        searchParams.append(k, String(v));
      }
    });
    return `${url}?${searchParams.toString()}`;
  };

  const constructCurl = () => {
    const fullUrl = `${window.location.origin}${constructUrl()}`;
    if (selectedEndpoint.method === 'GET') {
      return `curl -X GET "${fullUrl}" \\\n  -H "x-organization-id: ${currentOrgId}" \\\n  -H "Authorization: Bearer <JWT_TOKEN>"`;
    } else {
      return `curl -X POST "${fullUrl}" \\\n  -H "x-organization-id: ${currentOrgId}" \\\n  -H "Content-Type: application/json" \\\n  -H "Authorization: Bearer <JWT_TOKEN>" \\\n  -d '${bodyParamsText || '{}'}'`;
    }
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    try {
      const fullUrl = constructUrl();
      const options: RequestInit = {
        method: selectedEndpoint.method,
        headers: {
          'x-organization-id': currentOrgId,
          'Content-Type': 'application/json'
        }
      };

      if (selectedEndpoint.method === 'POST' && bodyParamsText) {
        options.body = bodyParamsText;
      }

      const res = await fetch(fullUrl, options);
      const data = await res.json();
      setResponseJson(data);
    } catch (err: any) {
      setResponseJson({ error: err.message });
    } finally {
      setIsExecuting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(constructCurl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 transition-colors`}>
        <div className="flex items-center space-x-4">
          <div className={`p-3.5 rounded-2xl ${isDark ? 'bg-white/5 text-indigo-400 border-white/10' : 'bg-indigo-50 text-indigo-600 border-indigo-100'} border`}>
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h2 className={`text-xl md:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              REST API & cURL Explorer
            </h2>
            <p className={`text-xs md:text-sm ${isDark ? 'text-white/50' : 'text-slate-500'} mt-0.5 font-medium`}>
              Test versioned endpoints under <code className="text-indigo-500 font-mono font-bold">/api/v1</code> with live payload execution and cURL generation.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left List of Endpoints */}
        <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-5 space-y-3 transition-colors`}>
          <div className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-white/40' : 'text-slate-400'} px-2`}>
            Available Endpoints
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 no-scrollbar">
            {endpoints.map((ep) => {
              const isSelected = selectedEndpoint.id === ep.id;
              return (
                <button
                  key={ep.id}
                  onClick={() => handleSelect(ep)}
                  className={`w-full text-left p-3.5 rounded-2xl transition flex flex-col space-y-1.5 ${
                    isSelected
                      ? isDark
                        ? 'bg-[#0A0A0B] border border-indigo-500/50 shadow-lg shadow-indigo-950/20'
                        : 'bg-indigo-50/80 border border-indigo-200 shadow-sm'
                      : isDark
                        ? 'hover:bg-white/5 border border-transparent'
                        : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      ep.method === 'GET'
                        ? isDark ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isDark ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    }`}>
                      {ep.method}
                    </span>
                    <span className={`text-xs font-mono font-bold ${isDark ? 'text-white' : 'text-slate-900'} truncate`}>
                      {ep.path}
                    </span>
                  </div>
                  <span className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-500'} line-clamp-1 font-medium`}>
                    {ep.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Runner & Request Console */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Endpoint Details */}
          <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-6 transition-colors`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2.5">
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                    selectedEndpoint.method === 'GET'
                      ? isDark ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : isDark ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  }`}>
                    {selectedEndpoint.method}
                  </span>
                  <span className={`text-sm md:text-base font-mono font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {selectedEndpoint.path}
                  </span>
                </div>
                <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'} mt-1 font-medium`}>
                  {selectedEndpoint.description}
                </p>
              </div>

              <button
                onClick={handleExecute}
                disabled={isExecuting}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-full ${
                  isDark ? 'bg-white hover:bg-white/90 text-black' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                } font-bold text-xs uppercase tracking-wider shadow-lg transition self-start`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isExecuting ? 'Executing...' : 'Send Request'}</span>
              </button>
            </div>

            {/* Parameters Editor */}
            {selectedEndpoint.queryParams && (
              <div className={`space-y-3 pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-white/40' : 'text-slate-400'} tracking-widest block`}>
                  Query Parameters
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                  {Object.entries(queryParams).map(([key, val]) => (
                    <div key={key} className="space-y-1">
                      <label className={`text-[10px] ${isDark ? 'text-white/50' : 'text-slate-600'} block font-sans font-bold uppercase tracking-wider`}>{key}</label>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setQueryParams({ ...queryParams, [key]: e.target.value })}
                        className={`w-full ${
                          isDark ? 'bg-[#0A0A0B] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        } border rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 text-xs font-mono transition`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedEndpoint.method === 'POST' && (
              <div className={`space-y-3 pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-white/40' : 'text-slate-400'} tracking-widest block`}>
                  JSON Request Body
                </span>
                <textarea
                  rows={4}
                  value={bodyParamsText}
                  onChange={(e) => setBodyParamsText(e.target.value)}
                  className={`w-full ${
                    isDark ? 'bg-[#0A0A0B] border-white/10 text-white/90' : 'bg-slate-50 border-slate-200 text-slate-900'
                  } border rounded-2xl p-4 font-mono text-xs focus:outline-none focus:border-indigo-500 transition`}
                />
              </div>
            )}

            {/* Generated cURL Snippet */}
            <div className={`space-y-3 pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-white/40' : 'text-slate-400'} tracking-widest flex items-center space-x-1.5`}>
                  <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>cURL Command</span>
                </span>
                <button
                  onClick={copyToClipboard}
                  className={`flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider ${
                    isDark ? 'text-white/50 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                  } transition`}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className={`${
                isDark ? 'bg-[#0A0A0B] border-white/10 text-white/70' : 'bg-slate-900 border-slate-800 text-slate-200'
              } border p-4 rounded-2xl text-[11px] font-mono overflow-x-auto leading-relaxed`}>
                {constructCurl()}
              </pre>
            </div>
          </div>

          {/* Response Inspector */}
          {responseJson && (
            <div className={`${isDark ? 'bg-[#0F0F12] border-white/10' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'} border rounded-3xl p-6 md:p-8 space-y-3 transition-colors`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">
                  Response 200 OK
                </span>
                <span className={`text-[10px] font-mono ${isDark ? 'text-white/40' : 'text-slate-400'} font-bold uppercase`}>
                  application/json
                </span>
              </div>
              <pre className={`${
                isDark ? 'bg-[#0A0A0B] border-white/10 text-emerald-400' : 'bg-slate-900 border-slate-800 text-emerald-400'
              } border p-5 rounded-2xl text-xs font-mono overflow-x-auto max-h-96 leading-relaxed`}>
                {JSON.stringify(responseJson, null, 2)}
              </pre>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
