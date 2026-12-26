/* Offline support. App files: newest from the network, saved copy when offline. Big libraries: saved copy first. */
const APP='woodshed-app-1',LIB='woodshed-lib-alphatab-1.9.0';
const JS=['base','theory','audio','metro','songs','tuner','practice','strum','read','sheet','lessons','player','progress','views'];
const appFiles=['./','css/app.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',...JS.map(j=>`js/${j}.js`)];
const libFiles=['fonts/gabarito.woff2','vendor/alphatab/alphaTab.min.js','vendor/alphatab/font/Bravura.woff2','vendor/alphatab/soundfont/sonivox.sf2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all([caches.open(APP).then(c=>c.addAll(appFiles.map(u=>new Request(u,{cache:'reload'})))),caches.open(LIB).then(c=>c.addAll(libFiles))]))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('woodshed-')&&n!=APP&&n!=LIB).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin)return;
 if(/\/(vendor|fonts)\//.test(u.pathname)){e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(LIB).then(k=>k.put(r,c)))}return x})));return}
 const key=r.mode=='navigate'?new URL('./',self.registration.scope).href:r;
 e.respondWith((async()=>{const saved=await caches.match(key,{ignoreSearch:true});
  const net=fetch(r.mode=='navigate'?r:new Request(r,{cache:'no-cache'})).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(APP).then(k=>k.put(key,c)))}return x});
  if(!saved)return net;net.catch(()=>{});return Promise.race([net.catch(()=>saved),new Promise(s=>setTimeout(()=>s(saved),3000))])})())});
