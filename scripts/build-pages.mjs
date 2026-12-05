import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const assets = (await readdir('dist/assets')).map(file => `assets/${file}`);
const images = (await readdir('dist/containerships'))
  .filter(file => /\.(jpg|svg)$/.test(file))
  .map(file => `containerships/${file}`);
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', ...assets, ...images];
const hash = createHash('sha256');
for (const file of files) hash.update(await readFile(`dist/${file}`));

await writeFile('dist/sw.js', `
const scope = self.registration.scope;
const prefix = 'containerships:' + scope + ':';
const cacheName = prefix + '${hash.digest('hex').slice(0, 16)}';
const files = ${JSON.stringify(files)}.map(file => new URL(file, scope).href);
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.headers.has('Range')) return;
  const path = new URL(request.url).pathname;
  if (request.mode === 'navigate' && (path === new URL(scope).pathname || path === new URL(index).pathname)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(index)) || fetch(request)));
  } else if (files.includes(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
`);
await writeFile('dist/.nojekyll', '');
