// Пульт съёмки — офлайн: страница и шрифты из памяти телефона, запросы к Google-скрипту — всегда в сеть.
const C = 'pult-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest', './Onest.ttf', './icon-192.png', './icon-512.png', './icon-m-192.png', './icon-m-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('script.google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (fonts) {   // шрифты: сначала из памяти
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const cp = n.clone(); caches.open(C).then(c => c.put(e.request, cp)); return n; })));
    return;
  }
  if (u.origin !== location.origin) return;
  // своя страница: сначала сеть (свежая версия), без сети — из памяти
  e.respondWith(fetch(e.request).then(n => { const cp = n.clone(); caches.open(C).then(c => c.put(e.request, cp)); return n; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
