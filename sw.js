// Guarda la app en el celular para que abra rápido y aunque haya poca señal.
const CACHE='consultorios-v2';
const APP=['./','index.html','config.js','manifest.json','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(APP)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='mapa-tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  // Datos (Supabase, búsquedas): siempre en línea
  if(u.hostname.endsWith('supabase.co')||u.hostname.includes('overpass')||u.hostname.includes('nominatim')||u.hostname.includes('googleapis'))return;
  // Mosaicos del mapa: usa los guardados y los actualiza
  if(u.hostname.includes('tile.openstreetmap.org')||u.hostname.includes('arcgisonline')){
    e.respondWith(caches.open('mapa-tiles').then(async c=>{const hit=await c.match(req);const net=fetch(req).then(r=>{if(r.ok)c.put(req,r.clone());return r}).catch(()=>hit);return hit||net}));return}
  // App: primero la red (para tener siempre la última versión), si no hay señal la guardada
  e.respondWith(fetch(req).then(r=>{if(r.ok&&(u.origin===location.origin||APP.includes(req.url))){const cl=r.clone();caches.open(CACHE).then(c=>c.put(req,cl))}return r}).catch(()=>caches.match(req).then(h=>h||caches.match('index.html'))));
});
