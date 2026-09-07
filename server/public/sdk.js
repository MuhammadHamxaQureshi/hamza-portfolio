/**
 * Veyrivo PersonalizeAI - Autonomous Client-Side Personalization & Telemetry SDK (v1.0.0)
 * Tagline: Helping Businesses Know What Customers Want.
 * 
 * Production One-Line Embed:
 * <script src="https://cdn.veyrivo.com/personalize/v1/sdk.js" data-site-id="site_abc123" async></script>
 */
(function(window, document) {
  'use strict';

  if (window.Veyrivo && window.Veyrivo.__initialized) {
    return;
  }

  var STORAGE_KEYS = {
    VISITOR_ID: 'vy_vid',
    SESSION_ID: 'vy_sid',
    LAST_ACTIVE: 'vy_last_active',
    USER_ID: 'vy_uid',
    USER_TRAITS: 'vy_traits',
    RECENT_ITEMS: 'vy_recent_items',
    RECENT_CATEGORIES: 'vy_recent_cats'
  };

  var SESSION_TIMEOUT_MS = 30 * 60 * 1000;

  var currentScript = document.currentScript || (function() {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      var s = scripts[i];
      if (s.src && (s.src.indexOf('sdk.js') !== -1 || s.src.indexOf('personalize') !== -1 || s.hasAttribute('data-site-id'))) {
        return s;
      }
    }
    return null;
  })();

  var scriptSiteId = currentScript ? currentScript.getAttribute('data-site-id') : null;
  var scriptApiKey = currentScript ? currentScript.getAttribute('data-api-key') : null;
  var scriptHost = currentScript ? (currentScript.getAttribute('data-host') || (currentScript.src ? new URL(currentScript.src, window.location.href).origin : window.location.origin)) : window.location.origin;

  var Storage = {
    get: function(key) {
      try {
        var val = localStorage.getItem(key);
        if (val) return val;
      } catch (e) {}
      var match = document.cookie.match(new RegExp('(^| )' + key + '=([^;]+)'));
      return match ? decodeURIComponent(match[2]) : null;
    },
    set: function(key, value, days) {
      days = days || 365;
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
      try {
        var expires = new Date(Date.now() + days * 864e5).toUTCString();
        document.cookie = key + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/; SameSite=Lax';
      } catch (e) {}
    }
  };

  function generateUUID(prefix) {
    prefix = prefix || 'vy';
    var randomHex = function() {
      return Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
    };
    var ts = Date.now().toString(36);
    return prefix + '_' + ts + '_' + randomHex() + randomHex();
  }

  function getOrCreateVisitorId() {
    var vid = Storage.get(STORAGE_KEYS.VISITOR_ID);
    if (!vid) {
      vid = generateUUID('vy_anon');
      Storage.set(STORAGE_KEYS.VISITOR_ID, vid, 365);
    }
    return vid;
  }

  function getOrCreateSessionId() {
    var now = Date.now();
    var lastActiveStr = Storage.get(STORAGE_KEYS.LAST_ACTIVE);
    var lastActive = lastActiveStr ? parseInt(lastActiveStr, 10) : 0;
    var sid = null;
    try {
      sid = sessionStorage.getItem(STORAGE_KEYS.SESSION_ID);
    } catch (e) {}

    if (!sid || (now - lastActive > SESSION_TIMEOUT_MS)) {
      sid = generateUUID('vy_sess');
      try {
        sessionStorage.setItem(STORAGE_KEYS.SESSION_ID, sid);
      } catch (e) {}
    }

    Storage.set(STORAGE_KEYS.LAST_ACTIVE, now.toString(), 1);
    return sid;
  }

  var Veyrivo = {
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
      items: [],
      categories: []
    },
    listeners: {},

    init: function(config) {
      config = config || {};
      if (config.siteId) this.siteId = config.siteId;
      if (config.apiKey) this.apiKey = config.apiKey;
      if (config.endpoint) this.endpoint = config.endpoint.replace(/\/$/, '');
      if (config.userId) this.identify(config.userId);
      this.visitorId = getOrCreateVisitorId();
      this.sessionId = getOrCreateSessionId();

      try {
        var storedItems = localStorage.getItem(STORAGE_KEYS.RECENT_ITEMS);
        if (storedItems) this.recentActivity.items = JSON.parse(storedItems);
        var storedCats = localStorage.getItem(STORAGE_KEYS.RECENT_CATEGORIES);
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

    identify: function(userId, traits) {
      var self = this;
      var oldVisitorId = this.visitorId;
      this.userId = userId;
      this.userTraits = traits || {};
      Storage.set(STORAGE_KEYS.USER_ID, userId, 365);
      Storage.set(STORAGE_KEYS.USER_TRAITS, JSON.stringify(traits || {}), 365);

      return this.post('/api/v1/sdk/identify', {
        siteId: this.siteId,
        visitorId: oldVisitorId,
        userId: userId,
        traits: traits || {},
        sessionId: this.sessionId,
        recentItems: this.recentActivity.items
      }).then(function(res) {
        self.trigger('identify', { userId: userId, traits: traits });
        return res;
      }).catch(function(err) {
        console.warn('[Veyrivo SDK] Identity merge queued:', err);
      });
    },

    track: function(eventType, properties) {
      properties = properties || {};
      var payload = {
        siteId: this.siteId,
        visitorId: this.visitorId,
        userId: this.userId || undefined,
        sessionId: this.sessionId,
        eventType: (eventType || 'CLICK').toUpperCase(),
        itemId: properties.itemId || properties.productId || properties.id,
        category: properties.category,
        properties: Object.assign({
          url: window.location.href,
          referrer: document.referrer,
          title: document.title,
          device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
          timeOfDay: new Date().getHours() < 12 ? 'morning' : (new Date().getHours() < 18 ? 'afternoon' : 'evening')
        }, properties),
        timestamp: new Date().toISOString()
      };

      if (payload.itemId && this.recentActivity.items.indexOf(payload.itemId) === -1) {
        this.recentActivity.items.unshift(payload.itemId);
        if (this.recentActivity.items.length > 20) this.recentActivity.items.pop();
        try { localStorage.setItem(STORAGE_KEYS.RECENT_ITEMS, JSON.stringify(this.recentActivity.items)); } catch(e){}
      }
      if (payload.category && this.recentActivity.categories.indexOf(payload.category) === -1) {
        this.recentActivity.categories.unshift(payload.category);
        if (this.recentActivity.categories.length > 10) this.recentActivity.categories.pop();
        try { localStorage.setItem(STORAGE_KEYS.RECENT_CATEGORIES, JSON.stringify(this.recentActivity.categories)); } catch(e){}
      }

      try {
        if (navigator.sendBeacon && window.location.protocol.indexOf('http') === 0) {
          var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
          navigator.sendBeacon(this.endpoint + '/api/v1/sdk/events', blob);
        } else {
          this.post('/api/v1/sdk/events', payload).catch(function() {});
        }
      } catch (e) {
        this.post('/api/v1/sdk/events', payload).catch(function() {});
      }

      this.trigger('track', payload);
      return payload;
    },

    getRecommendations: function(options) {
      options = options || {};
      var type = options.type || 'personalized';
      var limit = options.limit || 4;
      var itemId = options.itemId || '';
      var category = options.category || '';

      var queryParams = new URLSearchParams({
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

      return fetch(this.endpoint + '/api/v1/sdk/recommendations?' + queryParams.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-site-id': this.siteId
        }
      }).then(function(res) {
        return res.json();
      }).then(function(data) {
        if (data.success && Array.isArray(data.data && data.data.recommendations)) {
          return data.data.recommendations;
        }
        return [];
      }).catch(function(err) {
        console.error('[Veyrivo SDK] Recs error:', err);
        return [];
      });
    },

    recommendations: {
      personalized: function(options) {
        return Veyrivo.getRecommendations(Object.assign({ type: 'personalized' }, options || {}));
      },
      similar: function(options) {
        return Veyrivo.getRecommendations(Object.assign({ type: 'similar' }, options || {}));
      },
      popular: function(options) {
        return Veyrivo.getRecommendations(Object.assign({ type: 'popular' }, options || {}));
      },
      trending: function(options) {
        return Veyrivo.getRecommendations(Object.assign({ type: 'trending' }, options || {}));
      }
    },

    renderWidget: function(containerOrSelector, options) {
      var self = this;
      options = options || {};
      var container = typeof containerOrSelector === 'string'
        ? document.querySelector(containerOrSelector)
        : containerOrSelector;

      if (!container) return Promise.resolve();

      var title = options.title || 'Recommended For You';
      var limit = options.limit || 4;
      var theme = options.theme || 'modern';
      var showPrice = options.showPrice !== false;
      var showRating = options.showRating !== false;
      var showWhyThis = options.showWhyThis !== false;

      var isDark = theme === 'dark' || document.documentElement.classList.contains('dark');
      var cardBg = isDark ? '#1e293b' : '#ffffff';
      var cardBorder = isDark ? '#334155' : '#e2e8f0';
      var textColor = isDark ? '#f8fafc' : '#0f172a';
      var textMuted = isDark ? '#94a3b8' : '#64748b';

      return this.getRecommendations({
        type: options.type || 'personalized',
        limit: limit,
        itemId: options.itemId,
        category: options.category
      }).then(function(recs) {
        if (!recs || recs.length === 0) {
          container.innerHTML = '';
          return;
        }

        var itemsHtml = recs.map(function(rec) {
          var item = rec.item || rec;
          var scorePct = rec.score ? Math.round(rec.score * 100) : 95;
          var reason = (rec.breakdown && rec.breakdown.primaryReason) || 'High affinity match based on your recent activity';

          return [
            '<div class="vy-product-card" data-vy-item="' + item.id + '" data-vy-category="' + (item.category || '') + '" style="background: ' + cardBg + '; border: 1px solid ' + cardBorder + '; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; position: relative;">',
            rec.recentActivityBoost
              ? '<div style="position: absolute; top: 8px; left: 8px; z-index: 2; background: #f59e0b; color: #fff; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px; display: flex; align-items: center; gap: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">⚡ Top Match (Recent Activity)</div>'
              : '<div style="position: absolute; top: 8px; left: 8px; z-index: 2; background: rgba(99, 102, 241, 0.9); color: #fff; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px;">✨ ' + scorePct + '% Match</div>',
            '<div style="width: 100%; height: 160px; background: #f1f5f9; position: relative; overflow: hidden;">',
            '<img src="' + (item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80') + '" alt="' + item.title + '" style="width: 100%; height: 100%; object-fit: cover;" />',
            '</div>',
            '<div style="padding: 12px; display: flex; flex-direction: column; flex: 1;">',
            '<span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: #6366f1; margin-bottom: 4px;">' + (item.category || 'Featured') + '</span>',
            '<h4 style="font-size: 13px; font-weight: 600; color: ' + textColor + '; margin: 0 0 6px 0; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; height: 36px;">' + item.title + '</h4>',
            showWhyThis ? '<div style="font-size: 10px; color: ' + textMuted + '; background: ' + (isDark ? '#0f172a' : '#f8fafc') + '; padding: 4px 6px; border-radius: 4px; margin-bottom: 8px; border-left: 2px solid #6366f1;">💡 ' + reason + '</div>' : '',
            '<div style="margin-top: auto; display: flex; align-items: center; justify-content: space-between; padding-top: 8px; border-top: 1px solid ' + cardBorder + ';">',
            showPrice ? '<span style="font-size: 14px; font-weight: 700; color: ' + textColor + ';">$' + (item.price || 0).toFixed(2) + '</span>' : '<span></span>',
            '<button class="vy-btn-add" data-vy-track="add-to-cart" data-item-id="' + item.id + '" style="background: #6366f1; color: #ffffff; border: none; border-radius: 6px; padding: 6px 10px; font-size: 11px; font-weight: 600; cursor: pointer; transition: background 0.2s;">Add to Cart</button>',
            '</div>',
            '</div>',
            '</div>'
          ].join('');
        }).join('');

        container.innerHTML = [
          '<div class="vy-widget-root vy-theme-' + theme + '" style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif; margin: 24px 0;">',
          '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">',
          '<div style="display: flex; align-items: center; gap: 8px;">',
          '<h3 style="font-size: 1.25rem; font-weight: 700; color: ' + textColor + '; margin: 0;">' + title + '</h3>',
          '<span style="font-size: 0.7rem; font-weight: 600; background: #ecfdf5; color: #059669; padding: 2px 6px; border-radius: 4px; border: 1px solid #a7f3d0;">Live AI Personalized</span>',
          '</div>',
          '<span style="font-size: 0.75rem; font-weight: 600; color: ' + textMuted + ';">Powered by Veyrivo</span>',
          '</div>',
          '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">',
          itemsHtml,
          '</div>',
          '</div>'
        ].join('');

        var cards = container.querySelectorAll('.vy-product-card');
        cards.forEach(function(card, idx) {
          var item = recs[idx].item || recs[idx];
          card.addEventListener('click', function(e) {
            var target = e.target;
            if (target && target.closest('.vy-btn-add')) {
              e.stopPropagation();
              self.track('ADD_TO_CART', { itemId: item.id, itemTitle: item.title, price: item.price, category: item.category });
              if (options.onAddToCart) options.onAddToCart(item);
              var btn = target.closest('.vy-btn-add');
              btn.textContent = '✓ Added!';
              btn.style.background = '#10b981';
              setTimeout(function() {
                btn.textContent = 'Add to Cart';
                btn.style.background = '#6366f1';
              }, 2000);
              return;
            }
            self.track('CLICK', { itemId: item.id, itemTitle: item.title, category: item.category });
            if (options.onItemClick) options.onItemClick(item);
          });
        });
      });
    },

    scanAndRenderWidgets: function() {
      var self = this;
      var selectors = [
        '[data-veyrivo-recommendations]',
        '[data-vy-recommendations]',
        '[data-vy-widget]',
        '#veyrivo-recommendations',
        '#veyrivo-recs'
      ];
      document.querySelectorAll(selectors.join(',')).forEach(function(el) {
        if (el.getAttribute('data-vy-rendered') === 'true') return;
        el.setAttribute('data-vy-rendered', 'true');

        var type = el.getAttribute('data-veyrivo-recommendations') || el.getAttribute('data-type') || 'personalized';
        var limit = parseInt(el.getAttribute('data-limit') || el.getAttribute('data-vy-limit') || '4', 10);
        var title = el.getAttribute('data-title') || 'Personalized Picks For You';
        var theme = el.getAttribute('data-theme') || 'modern';

        self.renderWidget(el, { type: type, limit: limit, title: title, theme: theme });
      });
    },

    setupAutoTracking: function() {
      var self = this;
      this.track('PAGE_VIEW', { pathname: window.location.pathname });

      var pushState = history.pushState;
      if (pushState) {
        history.pushState = function() {
          pushState.apply(history, arguments);
          self.track('PAGE_VIEW', { pathname: window.location.pathname });
          setTimeout(function() { self.scanAndRenderWidgets(); }, 200);
        };
      }
      window.addEventListener('popstate', function() {
        self.track('PAGE_VIEW', { pathname: window.location.pathname });
        setTimeout(function() { self.scanAndRenderWidgets(); }, 200);
      });

      document.addEventListener('click', function(e) {
        var target = e.target;
        if (!target) return;

        var cartBtn = target.closest('[data-vy-track="add-to-cart"], button[name="add"], .add-to-cart, .btn-add-cart');
        if (cartBtn) {
          var itemEl = target.closest('[data-vy-item], [data-product-id], [data-item-id]');
          var itemId = (itemEl && (itemEl.getAttribute('data-vy-item') || itemEl.getAttribute('data-product-id') || itemEl.getAttribute('data-item-id'))) || cartBtn.getAttribute('data-item-id');
          if (itemId) {
            self.track('ADD_TO_CART', { itemId: itemId });
            return;
          }
        }

        var itemCard = target.closest('[data-vy-item], [data-product-id], [data-item-id]');
        if (itemCard) {
          var id = itemCard.getAttribute('data-vy-item') || itemCard.getAttribute('data-product-id') || itemCard.getAttribute('data-item-id');
          var cat = itemCard.getAttribute('data-vy-category');
          if (id) {
            self.track('CLICK', { itemId: id, category: cat });
          }
        }
      }, true);
    },

    post: function(path, body) {
      return fetch(this.endpoint + path, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-site-id': this.siteId
        },
        body: JSON.stringify(body)
      }).then(function(res) {
        return res.json();
      });
    },

    on: function(event, fn) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    },

    trigger: function(event, data) {
      if (this.listeners[event]) {
        this.listeners[event].forEach(function(fn) {
          try { fn(data); } catch (e) { console.error(e); }
        });
      }
    }
  };

  if (!document.getElementById('vy-sdk-styles')) {
    var style = document.createElement('style');
    style.id = 'vy-sdk-styles';
    style.textContent = '@keyframes vyPulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 0.2; } } .vy-product-card:hover { transform: translateY(-4px); box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.1); }';
    document.head.appendChild(style);
  }

  window.Veyrivo = Veyrivo;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { Veyrivo.init({}); });
  } else {
    Veyrivo.init({});
  }

})(window, document);
