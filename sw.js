const V='manora-v13';
const ASSETS=['./','./index.html','./app.css','./data.js','./app.js','./manifest.webmanifest','./vendor/jspdf.umd.min.js','./vendor/xlsx.mini.min.js','./icons/apple-touch-icon.png','./icons/favicon-32.png','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./fonts/barlow-latin-400-normal.woff2','./fonts/barlow-latin-500-normal.woff2','./fonts/barlow-latin-600-normal.woff2','./fonts/barlow-latin-700-normal.woff2','./fonts/caveat-latin-500-normal.woff2','./fonts/oswald-latin-400-normal.woff2','./fonts/oswald-latin-500-normal.woff2','./fonts/oswald-latin-600-normal.woff2','./brand/logo-color.svg','./brand/logo-white.png','./brand/logo-white.svg','./brand/mark.svg','./photos/p1-quay.jpg','./photos/p1-ac-lift.jpg','./photos/p1-ac-deck.jpg','./photos/p1-sip-hook.jpg','./photos/p1-sip-landed.jpg','./photos/p2-antwerp.jpg','./photos/p2-barge.jpg','./photos/p2-tow.jpg','./photos/p3-bundles.jpg','./photos/p3-frame.jpg','./photos/p3-jig.jpg','./photos/p3-stuffing.jpg','./photos/p4-hold.jpg','./photos/p4-lift.jpg','./photos/p4-spmt.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('manora-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // network first so updates show up, cache fallback for offline
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
