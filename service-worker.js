﻿﻿﻿﻿﻿﻿﻿﻿const CACHE_PREFIX = 'ledger-pwa-';
const CACHE_NAME = `${CACHE_PREFIX}v59`;
const APP_SHELL = ['./記帳.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const shellUrl = APP_SHELL.find(path => new URL(path, self.location.href).pathname === url.pathname);
  if (!shellUrl && request.mode !== 'navigate') return;
  event.respondWith(
    fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        if (shellUrl) caches.open(CACHE_NAME).then(cache => cache.put(new URL(shellUrl, self.location.href), copy));
      }
      return response;
    }).catch(() => caches.open(CACHE_NAME).then(cache =>
      cache.match(shellUrl ? new URL(shellUrl, self.location.href) : request)
        .then(cached => cached || (request.mode === 'navigate' ? cache.match('./記帳.html') : Response.error()))
    ))
  );
});
