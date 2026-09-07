/**
 * Veyrivo PersonalizeAI - Autonomous Client-Side Personalization & Telemetry SDK (v1.0.0)
 * Tagline: Helping Businesses Know What Customers Want.
 * 
 * Usage:
 * <script src="https://cdn.veyrivo.com/personalize/v1/sdk.js" data-site-id="site_abc123" async></script>
 */
(function(window, document) {
  'use strict';

  // Prevent multiple initializations
  if ((window as any).Veyrivo && (window as any).Veyrivo.__initialized) {
    return;
  }

  // --- Constants & Config ---
  const STORAGE_KEYS = {
    VISITOR_ID: 'vy_vid',
    SESSION_ID: 'vy_sid',
    LAST_ACTIVE: 'vy_last_active',
    USER_ID: 'vy_uid',
    USER_TRAITS: 'vy_traits',
    RECENT_ITEMS: 'vy_recent_items',
    RECENT_CATEGORIES: 'vy_recent_cats',
    CACHE_PREFIX: 'vy_rec_cache_'
  };

  const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

  // Auto-detect current script tag configuration
  const currentScript: HTMLScriptElement | null = (document.currentScript as HTMLScriptElement) || (function() {
    const scripts = document.getElementsByTagName('script');
    for (let i = scripts.length - 1; i >= 0; i--) {
      const s = scripts[i];
      if (s.src && (s.src.includes('sdk.js') || s.src.includes('personalize') || s.hasAttribute('data-site-id'))) {
        return s as HTMLScriptElement;
      }
    }
    return null;
  })();

  const scriptSiteId = currentScript ? currentScript.getAttribute('data-site-id') : null;
  const scriptApiKey = currentScript ? currentScript.getAttribute('data-api-key') : null;
  const scriptHost = currentScript ? (currentScript.getAttribute('data-host') || (currentScript.src ? new URL(currentScript.src, window.location.href).origin : window.location.origin)) : window.location.origin;
  const scriptAutoTrack = currentScript ? currentScript.getAttribute('data-auto-track') !== 'false' : true;
  const scriptAutoWidget = currentScript ? currentScript.getAttribute('data-auto-widget') !== 'false' : true;

  // --- Storage Helper with Cookie Fallback ---
  const Storage = {
    get(key: string): string | null {
      try {
        const val = localStorage.getItem(key);
        if (val) return val;
      } catch (e) {}
      // Fallback to cookie
      const match = document.cookie.match(new RegExp('(^| )' + key + '=([^;]+)'));
      return match ? decodeURIComponent(match[2]) : null;
    },
    set(key: string, value: string, days: number = 365) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
      try {
        const expires = new Date(Date.now() + days * 864e5).toUTCString();
        document.cookie = `${key}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
      } catch (e) {}
    }
  };

  // --- Identity Management (Guest & Logged-In) ---
  function generateUUID(prefix: string = 'vy'): string {
    const randomHex = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
    const ts = Date.now().toString(36);
    return `${prefix}_${ts}_${randomHex()}${randomHex()}`;
  }

  function getOrCreateVisitorId(): string {
    let vid = Storage.get(STORAGE_KEYS.VISITOR_ID);
    if (!vid) {
      vid = generateUUID('vy_anon');
      Storage.set(STORAGE_KEYS.VISITOR_ID, vid, 365);
    }
    return vid;
  }

  function getOrCreateSessionId(): string {
    const now = Date.now();
    const lastActiveStr = Storage.get(STORAGE_KEYS.LAST_ACTIVE);
    const lastActive = lastActiveStr ? parseInt(lastActiveStr, 10) : 0;
    let sid = sessionStorage.getItem(STORAGE_KEYS.SESSION_ID);

    if (!sid || (now - lastActive > SESSION_TIMEOUT_MS)) {
      sid = generateUUID('vy_sess');
      try {
        sessionStorage.setItem(STORAGE_KEYS.SESSION_ID, sid);
      } catch (e) {}
    }

    Storage.set(STORAGE_KEYS.LAST_ACTIVE, now.toString(), 1);
    return sid;
  }

  // --- Core SDK Object ---
  const Veyrivo = {
    __initialized: true,
    version: '1.0.0',
    siteId: scriptSiteId || 'site_aura_store',
    apiKey: scriptApiKey || '',
    endpoint: scriptHost,
    visitorId: getOrCreateVisitorId(),
    sessionId: getOrCreateSessionId(),
    userId: Storage.get(STORAGE_KEYS.USER_ID) || null,
    userTraits: {},
    recentActivity: {
      items: [] as string[],
      categories: [] as string[]
    },
    listeners: {} as Record<string, Function[]>,

    /**
     * Initialize or re-configure SDK
     */
    init(config: { siteId?: string; apiKey?: string; endpoint?: string; autoTrack?: boolean; autoWidget?: boolean; userId?: string }) {
      if (config.siteId) this.siteId = config.siteId;
      if (config.apiKey) this.apiKey = config.apiKey;
      if (config.endpoint) this.endpoint = config.endpoint.replace(/\/$/, '');
      if (config.userId) this.identify(config.userId);
      this.visitorId = getOrCreateVisitorId();
      this.sessionId = getOrCreateSessionId();

      // Load cached recent items
      try {
        const storedItems = localStorage.getItem(STORAGE_KEYS.RECENT_ITEMS);
        if (storedItems) this.recentActivity.items = JSON.parse(storedItems);
        const storedCats = localStorage.getItem(STORAGE_KEYS.RECENT_CATEGORIES);
        if (storedCats) this.recentActivity.categories = JSON.parse(storedCats);
      } catch (e) {}

      if (config.autoTrack !== false) {
        this.setupAutoTracking();
      }
      if (config.autoWidget !== false) {
        this.scanAndRenderWidgets();
      }

      this.trigger('init', { siteId: this.siteId, visitorId: this.visitorId });
      return this;
    },

    /**
     * Identify a registered user and stitch guest history
     */
    async identify(userId: string, traits: Record<string, any> = {}) {
      const oldVisitorId = this.visitorId;
      this.userId = userId;
      this.userTraits = traits;
      Storage.set(STORAGE_KEYS.USER_ID, userId, 365);
      Storage.set(STORAGE_KEYS.USER_TRAITS, JSON.stringify(traits), 365);

      // Send identity stitching beacon to Veyrivo backend
      try {
        await this.post('/api/v1/sdk/identify', {
          siteId: this.siteId,
          visitorId: oldVisitorId,
          userId: userId,
          traits: traits,
          sessionId: this.sessionId,
          recentItems: this.recentActivity.items
        });
      } catch (e) {
        console.warn('[Veyrivo SDK] Identity merge queued:', e);
      }

      this.trigger('identify', { userId, traits });
    },

    /**
     * Track a custom or automated telemetry event
     */
    async track(eventType: string, properties: Record<string, any> = {}) {
      const payload = {
        siteId: this.siteId,
        visitorId: this.visitorId,
        userId: this.userId || undefined,
        sessionId: this.sessionId,
        eventType: eventType.toUpperCase(),
        itemId: properties.itemId || properties.productId || properties.id,
        category: properties.category,
        properties: {
          url: window.location.href,
          referrer: document.referrer,
          title: document.title,
          device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
          timeOfDay: new Date().getHours() < 12 ? 'morning' : (new Date().getHours() < 18 ? 'afternoon' : 'evening'),
          ...properties
        },
        timestamp: new Date().toISOString()
      };

      // Update local recent activity cache for instant real-time client-side boost
      if (payload.itemId && !this.recentActivity.items.includes(payload.itemId)) {
        this.recentActivity.items.unshift(payload.itemId);
        if (this.recentActivity.items.length > 20) this.recentActivity.items.pop();
        try { localStorage.setItem(STORAGE_KEYS.RECENT_ITEMS, JSON.stringify(this.recentActivity.items)); } catch(e){}
      }
      if (payload.category && !this.recentActivity.categories.includes(payload.category)) {
        this.recentActivity.categories.unshift(payload.category);
        if (this.recentActivity.categories.length > 10) this.recentActivity.categories.pop();
        try { localStorage.setItem(STORAGE_KEYS.RECENT_CATEGORIES, JSON.stringify(this.recentActivity.categories)); } catch(e){}
      }

      // Fire beacon / API
      try {
        if (navigator.sendBeacon && window.location.protocol.startsWith('http')) {
          const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
          navigator.sendBeacon(`${this.endpoint}/api/v1/sdk/events`, blob);
        } else {
          this.post('/api/v1/sdk/events', payload).catch(() => {});
        }
      } catch (e) {
        this.post('/api/v1/sdk/events', payload).catch(() => {});
      }

      this.trigger('track', payload);
      return payload;
    },

    /**
     * Headless API: Get raw recommendations JSON
     * For developers who want: "Just give me the recommendation data. I'll build the UI myself."
     */
    async getRecommendations(options: {
      type?: 'personalized' | 'similar' | 'popular' | 'trending';
      itemId?: string;
      category?: string;
      limit?: number;
      context?: Record<string, any>;
      recentBoost?: boolean;
    } = {}): Promise<any[]> {
      const type = options.type || 'personalized';
      const limit = options.limit || 4;
      const itemId = options.itemId || '';
      const category = options.category || '';

      const queryParams = new URLSearchParams({
        siteId: this.siteId,
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        type: type,
        limit: limit.toString(),
        device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
        recentItems: this.recentActivity.items.slice(0, 5).join(','),
        recentCategories: this.recentActivity.categories.slice(0, 3).join(',')
      });

      if (this.userId) queryParams.append('userId', this.userId);
      if (itemId) queryParams.append('itemId', itemId);
      if (category) queryParams.append('category', category);

      try {
        const res = await fetch(`${this.endpoint}/api/v1/sdk/recommendations?${queryParams.toString()}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'x-site-id': this.siteId
          }
        });
        const data = await res.json();
        if (data.success && Array.isArray(data.data?.recommendations)) {
          return data.data.recommendations;
        }
        return [];
      } catch (err) {
        console.error('[Veyrivo SDK] Failed to fetch recommendations:', err);
        return [];
      }
    },

    /**
     * Developer-Controlled UI API Namespace (Mode B)
     */
    recommendations: {
      personalized(options?: { limit?: number; context?: any }) {
        return (Veyrivo as any).getRecommendations({ type: 'personalized', ...(options || {}) });
      },
      similar(options?: { itemId: string; limit?: number }) {
        return (Veyrivo as any).getRecommendations({ type: 'similar', ...(options || {}) });
      },
      popular(options?: { limit?: number }) {
        return (Veyrivo as any).getRecommendations({ type: 'popular', ...(options || {}) });
      },
      trending(options?: { limit?: number }) {
        return (Veyrivo as any).getRecommendations({ type: 'trending', ...(options || {}) });
      }
    },

    /**
     * Programmatic or Automated Widget Renderer
     */
    async renderWidget(containerOrSelector: string | HTMLElement, options: {
      type?: 'personalized' | 'similar' | 'popular' | 'trending';
      title?: string;
      limit?: number;
      theme?: 'modern' | 'minimal' | 'dark' | 'cards';
      showPrice?: boolean;
      showRating?: boolean;
      showWhyThis?: boolean;
      customCss?: string;
      onItemClick?: (item: any) => void;
      onAddToCart?: (item: any) => void;
    } = {}) {
      const container = typeof containerOrSelector === 'string'
        ? document.querySelector(containerOrSelector) as HTMLElement
        : containerOrSelector;

      if (!container) return;

      const title = options.title || 'Recommended For You';
      const limit = options.limit || 4;
      const theme = options.theme || 'modern';
      const showPrice = options.showPrice !== false;
      const showRating = options.showRating !== false;
      const showWhyThis = options.showWhyThis !== false;

      // Show loading skeleton
      container.innerHTML = `
        <div class="vy-widget-root vy-theme-${theme}" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 24px 0;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
            <h3 style="font-size: 1.25rem; font-weight: 700; color: inherit; margin: 0;">${title}</h3>
            <span style="font-size: 0.75rem; font-weight: 600; padding: 2px 8px; border-radius: 9999px; background: rgba(99, 102, 241, 0.1); color: #6366f1;">Powered by Veyrivo AI</span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">
            ${Array.from({ length: limit }).map(() => `
              <div style="background: rgba(128, 128, 128, 0.08); border-radius: 12px; height: 260px; animation: vyPulse 1.5s infinite ease-in-out;"></div>
            `).join('')}
          </div>
        </div>
      `;

      // Fetch items
      const recs = await this.getRecommendations({
        type: options.type || 'personalized',
        limit: limit
      });

      if (!recs || recs.length === 0) {
        container.innerHTML = '';
        return;
      }

      // Render cards
      const isDark = theme === 'dark' || document.documentElement.classList.contains('dark');
      const cardBg = isDark ? '#1e293b' : '#ffffff';
      const cardBorder = isDark ? '#334155' : '#e2e8f0';
      const textColor = isDark ? '#f8fafc' : '#0f172a';
      const textMuted = isDark ? '#94a3b8' : '#64748b';

      const itemsHtml = recs.map((rec: any) => {
        const item = rec.item || rec;
        const scorePct = rec.score ? Math.round(rec.score * 100) : 95;
        const reason = rec.breakdown?.primaryReason || `High affinity match based on your recent activity`;

        return `
          <div class="vy-product-card" data-vy-item="${item.id}" data-vy-category="${item.category || ''}" style="background: ${cardBg}; border: 1px solid ${cardBorder}; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; position: relative;">
            ${rec.recentActivityBoost ? `
              <div style="position: absolute; top: 8px; left: 8px; z-index: 2; background: #f59e0b; color: #fff; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px; display: flex; align-items: center; gap: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                ⚡ Top Match (Recent Activity)
              </div>
            ` : `
              <div style="position: absolute; top: 8px; left: 8px; z-index: 2; background: rgba(99, 102, 241, 0.9); color: #fff; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px; display: flex; align-items: center; gap: 4px;">
                ✨ ${scorePct}% Match
              </div>
            `}
            
            <div style="width: 100%; height: 160px; background: #f1f5f9; position: relative; overflow: hidden;">
              <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80'}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s;" />
            </div>

            <div style="padding: 12px; display: flex; flex-direction: column; flex: 1;">
              <span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: #6366f1; margin-bottom: 4px;">${item.category || 'Featured'}</span>
              <h4 style="font-size: 13px; font-weight: 600; color: ${textColor}; margin: 0 0 6px 0; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; height: 36px;">${item.title}</h4>
              
              ${showWhyThis ? `
                <div style="font-size: 10px; color: ${textMuted}; background: ${isDark ? '#0f172a' : '#f8fafc'}; padding: 4px 6px; border-radius: 4px; margin-bottom: 8px; border-left: 2px solid #6366f1;">
                  💡 ${reason}
                </div>
              ` : ''}

              <div style="margin-top: auto; display: flex; align-items: center; justify-content: space-between; padding-top: 8px; border-top: 1px solid ${cardBorder};">
                ${showPrice ? `
                  <span style="font-size: 14px; font-weight: 700; color: ${textColor};">$${(item.price || 0).toFixed(2)}</span>
                ` : '<span></span>'}

                <button class="vy-btn-add" data-vy-track="add-to-cart" data-item-id="${item.id}" style="background: #6366f1; color: #ffffff; border: none; border-radius: 6px; padding: 6px 10px; font-size: 11px; font-weight: 600; cursor: pointer; transition: background 0.2s;">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="vy-widget-root vy-theme-${theme}" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 24px 0;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <h3 style="font-size: 1.25rem; font-weight: 700; color: ${textColor}; margin: 0;">${title}</h3>
              <span style="font-size: 0.7rem; font-weight: 600; background: #ecfdf5; color: #059669; padding: 2px 6px; border-radius: 4px; border: 1px solid #a7f3d0;">Live AI Personalized</span>
            </div>
            <span style="font-size: 0.75rem; font-weight: 600; color: ${textMuted};">Powered by Veyrivo</span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">
            ${itemsHtml}
          </div>
        </div>
      `;

      // Attach click handlers
      const cards = container.querySelectorAll('.vy-product-card');
      cards.forEach((card, idx) => {
        const item = (recs[idx].item || recs[idx]);
        card.addEventListener('click', (e: Event) => {
          const target = e.target as HTMLElement;
          if (target && target.closest('.vy-btn-add')) {
            e.stopPropagation();
            this.track('ADD_TO_CART', { itemId: item.id, itemTitle: item.title, price: item.price, category: item.category });
            if (options.onAddToCart) options.onAddToCart(item);
            target.textContent = '✓ Added!';
            (target as HTMLElement).style.background = '#10b981';
            setTimeout(() => {
              target.textContent = 'Add to Cart';
              (target as HTMLElement).style.background = '#6366f1';
            }, 2000);
            return;
          }
          this.track('CLICK', { itemId: item.id, itemTitle: item.title, category: item.category });
          if (options.onItemClick) options.onItemClick(item);
        });
      });
    },

    /**
     * Auto scan document for container elements like [data-vy-recommendations]
     */
    scanAndRenderWidgets() {
      const selectors = [
        '[data-veyrivo-recommendations]',
        '[data-vy-recommendations]',
        '[data-vy-widget]',
        '#veyrivo-recommendations',
        '#veyrivo-recs'
      ];
      document.querySelectorAll(selectors.join(',')).forEach((el) => {
        const container = el as HTMLElement;
        if (container.getAttribute('data-vy-rendered') === 'true') return;
        container.setAttribute('data-vy-rendered', 'true');

        const type = (container.getAttribute('data-veyrivo-recommendations') || container.getAttribute('data-type') || 'personalized') as any;
        const limit = parseInt(container.getAttribute('data-limit') || container.getAttribute('data-vy-limit') || '4', 10);
        const title = container.getAttribute('data-title') || 'Personalized Picks For You';
        const theme = (container.getAttribute('data-theme') || 'modern') as any;

        this.renderWidget(container, { type, limit, title, theme });
      });
    },

    /**
     * Set up autonomous event delegation across DOM
     */
    setupAutoTracking() {
      // 1. Page View
      this.track('PAGE_VIEW', {
        pathname: window.location.pathname,
        search: window.location.search
      });

      // 2. SPA Route Change Listener
      const pushState = history.pushState;
      history.pushState = function() {
        // @ts-ignore
        pushState.apply(history, arguments);
        Veyrivo.track('PAGE_VIEW', { pathname: window.location.pathname });
        setTimeout(() => Veyrivo.scanAndRenderWidgets(), 200);
      };
      window.addEventListener('popstate', () => {
        Veyrivo.track('PAGE_VIEW', { pathname: window.location.pathname });
        setTimeout(() => Veyrivo.scanAndRenderWidgets(), 200);
      });

      // 3. Autonomous Item View and Clicks on Elements with data attributes
      document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (!target) return;

        // Check if add to cart
        const cartBtn = target.closest('[data-vy-track="add-to-cart"], button[name="add"], .add-to-cart, .btn-add-cart');
        if (cartBtn) {
          const itemEl = target.closest('[data-vy-item], [data-product-id], [data-item-id]');
          const itemId = itemEl?.getAttribute('data-vy-item') || itemEl?.getAttribute('data-product-id') || itemEl?.getAttribute('data-item-id') || cartBtn.getAttribute('data-item-id');
          if (itemId) {
            this.track('ADD_TO_CART', { itemId });
            return;
          }
        }

        // Check if item click
        const itemCard = target.closest('[data-vy-item], [data-product-id], [data-item-id]');
        if (itemCard) {
          const itemId = itemCard.getAttribute('data-vy-item') || itemCard.getAttribute('data-product-id') || itemCard.getAttribute('data-item-id');
          const category = itemCard.getAttribute('data-vy-category');
          if (itemId) {
            this.track('CLICK', { itemId, category });
          }
        }
      }, true);
    },

    // --- Helpers ---
    async post(path: string, body: any) {
      const res = await fetch(`${this.endpoint}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-site-id': this.siteId,
          ...(this.apiKey ? { 'Authorization': `Bearer ${this.apiKey}` } : {})
        },
        body: JSON.stringify(body)
      });
      return await res.json();
    },

    on(event: string, fn: Function) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    },

    trigger(event: string, data: any) {
      if (this.listeners[event]) {
        this.listeners[event].forEach(fn => {
          try { fn(data); } catch (e) { console.error(e); }
        });
      }
    }
  };

  // Inject CSS keyframe for loading skeleton
  if (!document.getElementById('vy-sdk-styles')) {
    const style = document.createElement('style');
    style.id = 'vy-sdk-styles';
    style.textContent = `
      @keyframes vyPulse {
        0%, 100% { opacity: 0.6; }
        50% { opacity: 0.2; }
      }
      .vy-product-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.1);
      }
    `;
    document.head.appendChild(style);
  }

  // Mount to Global Window
  (window as any).Veyrivo = Veyrivo;

  // Auto-initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Veyrivo.init({}));
  } else {
    Veyrivo.init({});
  }

})(window, document);
