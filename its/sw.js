const V='its-v5';
const ASSETS=['./','./index.html','./app.css','./config.js','./store.js','./report.js','./app.js','./manifest.webmanifest','./brand/logo-white.png','./brand/hero.jpg','../fonts/oswald-latin-400-normal.woff2','../fonts/oswald-latin-500-normal.woff2','../fonts/oswald-latin-600-normal.woff2','./icons/icon-192.png','./icons/apple-touch-icon.png','../vendor/jspdf.umd.min.js','../vendor/xlsx.mini.min.js','../fonts/barlow-latin-400-normal.woff2','../fonts/barlow-latin-500-normal.woff2','../fonts/barlow-latin-600-normal.woff2','../fonts/barlow-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('its-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  // app files only: job data goes through the store, never this cache
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r});
  // weak dock signal: give the network 3 seconds, then use the saved copy
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(hit=>hit?Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]):net));
});
