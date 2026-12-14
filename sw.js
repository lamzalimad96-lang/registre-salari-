/* Registre des salariés : fonctionnement hors connexion.
   Les données des salariés ne passent jamais par ce fichier : elles restent dans le navigateur (localStorage). */
const CACHE="registre-rh-v2";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","icon-180.png"];
self.addEventListener("install",ev=>{
  ev.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",ev=>{
  ev.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",ev=>{
  const r=ev.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate"){
    // page : la version en ligne d'abord (pour recevoir les mises à jour), sinon la copie gardée
    ev.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put("index.html",c));return res})
      .catch(()=>caches.match("index.html").then(m=>m||caches.match("./"))));
    return;
  }
  ev.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})));
});
