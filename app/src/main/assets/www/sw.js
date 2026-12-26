/* Solo versione PC: rete prima, copia locale se offline */
const C='app-chef',F=['./','index.html','style.css','app.js','sync.js','foto.js','intro.js','firma.js','carta.js','voce.js','piatto.js','novita.js','menu-hanken-m.woff','menu-hanken.woff','build.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request.url.split('?')[0],k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
