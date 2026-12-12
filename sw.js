// Further offline cache. Bump V whenever you upload new app files.
const V="otp-app-2026-12-11m",TILES="otp-tiles";
const CORE=["./","./index.html","./basemap.json","./zips.json","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./icon-512-maskable.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  // map tiles: saved copy first, otherwise download and save it for next time
  if(u.hostname==="basemap.nationalmap.gov"){e.respondWith(caches.open(TILES).then(c=>c.match(r.url).then(hit=>hit||fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque"))c.put(r.url,res.clone());return res}))));return}
  const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!same&&!font)return;
  // app files: use the saved copy right away, refresh it in the background when online
  if(r.mode==="navigate"){e.respondWith(caches.open(V).then(c=>c.match("./index.html").then(hit=>{const net=fetch(r).then(res=>{if(res.ok)c.put("./index.html",res.clone());return res}).catch(()=>hit);return hit||net})));return}
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:same}).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque"))c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})))});
