// SBP Information PWA service worker: fast app-shell caching + Web Push.
// Build refresh: automatic winter, spring, summer and autumn atmosphere (2027-01-03).
const CACHE_NAME = 'sbp-shell-20270102-snow-crystals-v4';
const CACHE_PREFIX = 'sbp-shell-';
// Precache HTML only once. Navigation fallbacks still support both root and index.html.
const CORE_ASSETS = [
  './index.html',
  './schedule-summary.js?v=20261017-admin-tap-v1',
  './admin-drawer.js?v=20261017-admin-tap-v1',
  './redesign.js?v=20261102-schedule-theme-v1',
  './home-overview.js?v=20261103-class-hour-v1',
  './schedule-dates.js?v=20261017-admin-tap-v1',
  './group-tools.js?v=20261102-fast-start-v1',
  './group-tools-data.js?v=20261017-admin-tap-v1',
  './action-history.js?v=20261102-fast-start-v1',
  './release-notes.js?v=20261103-class-hour-v1',
  './release-data.js?v=20261103-class-hour-v1',
  './app.js?v=20261103-class-hour-v1',
  './firebase.js?v=20261102-fast-start-v1',
  './utils.js?v=20261102-lab-v1',
  './storage.js?v=20261017-admin-tap-v1',
  './schedule.js?v=20261102-fast-start-v1',
  './i18n.js?v=20261102-ios-install-v1',
  './performance.js?v=20261102-pwa-reliability-v1',
  './notification-center.js?v=20261102-push-reminders-v1',
  './push-worker-config.js?v=20261101-cloudflare-live-v2',
  './notification-state.js?v=20261017-admin-tap-v1',
  './support-state.js?v=20261017-admin-tap-v1',
  './tailwind-local.css?v=20261101-no-violet-v1',
  './sbp-core.css?v=20261102-schedule-theme-v1',
  './sbp-ui.css?v=20261102-schedule-theme-v1',
  './seasonal-theme.js?v=20270103-four-seasons-v1',
  './manifest.webmanifest?v=20261102-brand-launch-v1',
  './sbp-icon-32.png?v=20261031-icons-v1',
  './sbp-icon-180.png?v=20261031-icons-v1',
  './sbp-icon-192.png',
  './sbp-icon-512.png',
  './sbp-icon-maskable-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-regular-400.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-brands-400.woff2',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js',
  'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js',
  'https://www.gstatic.com/firebasejs/12.19.0/firebase-functions.js'
];

// A new worker MUST NOT become installable with half a shell. If the network
// drops on a budget phone while updating, leave the old active worker intact.
const CRITICAL_ASSETS = new Set(CORE_ASSETS.filter(url =>
  !url.startsWith('https://') || url.startsWith('https://www.gstatic.com/firebasejs/')
));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const remaining = CORE_ASSETS.slice();
    const failed = [];
    const cacheNext = async () => {
      while (remaining.length) {
        const url = remaining.shift();
        try {
          const response = await fetch(url, {
            cache: url.startsWith('http') ? 'force-cache' : 'reload',
            mode: url.startsWith('http') ? 'cors' : 'same-origin'
          });
          if (!response || !(response.ok || response.type === 'opaque')) {
            if (CRITICAL_ASSETS.has(url)) failed.push(url);
            continue;
          }
          await cache.put(url, response);
        } catch (_) {
          if (CRITICAL_ASSETS.has(url)) failed.push(url);
        }
      }
    };
    // Keep mobile first paint responsive: four workers, no huge parallel burst.
    await Promise.all(Array.from({ length: Math.min(4, remaining.length) }, cacheNext));
    if (failed.length) {
      await caches.delete(CACHE_NAME);
      throw new Error('Incomplete PWA shell: ' + failed.length + ' essential resources');
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    // Keep ONE previous complete app shell. Old open tabs may still request
    // their versioned modules after the new worker takes control.
    await Promise.all(names.slice(0, -1).map(name => caches.delete(name)));
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (_) {}
    }
    await self.clients.claim();
  })());
});

// Always serve one internally consistent, fully installed app-shell version.
// Remote HTML is checked for updates by performance.js without overwriting
// this worker's offline shell or mixing a new document with old JavaScript.
async function networkFirstNavigation(event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match('./index.html') || await cache.match('./');
  if (cached) return cached;
  try {
    const response = await fetch(event.request, { cache: 'no-cache' });
    return response?.ok ? response : Response.error();
  } catch (_) { return Response.error(); }
}

async function cachedAsset(event) {
  const cache = await caches.open(CACHE_NAME);
  let cached = await cache.match(event.request);
  if (!cached) {
    // Exact URL match only: never substitute a module of another release.
    const older = (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    for (const name of older.slice(-1)) {
      cached = await (await caches.open(name)).match(event.request);
      if (cached) break;
    }
  }
  if (cached) return cached;
  try {
    const response = await fetch(event.request);
    if (response && (response.ok || response.type === 'opaque')) {
      await cache.put(event.request, response.clone());
    }
    return response || Response.error();
  } catch (_) { return Response.error(); }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  // Only explicit direct fetches bypass offline cache (manual update checks).
  if (request.cache === 'reload' || request.cache === 'no-store') return;
  const url = new URL(request.url);
  const externalOfflineHosts = new Set([
    'cdnjs.cloudflare.com',
    'fonts.googleapis.com',
    'fonts.gstatic.com',
    'www.gstatic.com'
  ]);

  if (url.origin !== self.location.origin) {
    if (externalOfflineHosts.has(url.hostname)) {
      event.respondWith(cachedAsset(event));
    }
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(event));
    return;
  }

  if (['script', 'style', 'image', 'font', 'manifest'].includes(request.destination) ||
      /\.(?:js|css|png|webmanifest)(?:\?|$)/i.test(url.pathname + url.search)) {
    event.respondWith(cachedAsset(event));
  }
});

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let payload;
    try { payload = event.data?.json(); } catch (_) {}
    payload ||= { title: 'SBP Information', body: 'Новое уведомление', key: 'toe-new', kind: 'events' };
    if (Number.isFinite(payload.expiresAt) && payload.expiresAt <= Date.now()) return;
    await self.registration.showNotification(payload.title || 'SBP Information', {
      body: payload.body || '',
      icon: './sbp-icon-192.png',
      
      tag: payload.key || 'toe-new',
      silent: false,
      renotify: true,
      vibrate: [110, 70, 110],
      data: { kind: payload.kind, threadId: payload.threadId || '' }
    });
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    windows.forEach(client => client.postMessage({ ...payload, type: 'notification-arrival' }));
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const data = event.notification.data || {};
    const url = new URL('./', self.registration.scope);
    url.searchParams.set('notification', data.kind === 'support' ? 'support' : data.kind === 'schedule' ? 'schedule' : 'events');
    if (data.threadId) url.searchParams.set('thread', data.threadId);
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const client = windows.find(item => item.url.startsWith(self.registration.scope));
    if (client) {
      // Android can keep a hidden PWA window alive after it looks closed.
      // A durable navigation survives suspended scripts and lost postMessage events.
      if (client.visibilityState === 'hidden' && typeof client.navigate === 'function') {
        try {
          const navigated = await client.navigate(url.href);
          if (navigated) { await navigated.focus(); return; }
        } catch (error) { console.warn('Notification navigation retrying via message', error); }
      }
      await client.focus();
      client.postMessage({ type: 'notification-open', ...data });
      return;
    }
    await self.clients.openWindow(url.href);
  })());
});




// 2027-01-01: refresh cached icons and fixes
// 2027-01-02: journal button
// 2027-01-02: schedule editors
// 2027-01-02: time guards
// 2027-01-02: saved picker, rounding
// 2027-01-02: revert admin panel styles
// 2027-01-02: loading animations
// 2027-01-02: faster start
// 2027-01-02: new design
// 2027-01-02: design priority fix
