const V = 'ss-v2';
const FILES = ['./', 'index.html', 'mqtt.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});

// Aviso push del servicio de SmartStay
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { t: 'SmartStay', b: e.data ? e.data.text() : '' }; }
  const urgent = !!d.u;
  const opts = {
    body: d.b || '',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: 'ss-' + (d.ts || Date.now()) + '-' + Math.random().toString(36).slice(2, 6),   // cada evento es una notificacion aparte
    vibrate: urgent ? [400, 150, 400, 150, 800] : [200],
    requireInteraction: urgent && /^ALARMA/.test(d.t || ''),
    timestamp: d.ts || Date.now(),
    data: { u: urgent }
  };
  e.waitUntil(self.registration.showNotification(d.t || 'SmartStay', opts));
});
