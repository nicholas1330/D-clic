// Déclic : service worker. Hors ligne + mises à jour du contenu sans rien faire.
const V='declic-sw-1', SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/apple-touch-icon.png','photos.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{ if(res&&res.ok){const c=res.clone(); caches.open(V).then(x=>x.put(req,c))} return res };
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url);
  const fresh=u.origin===location.origin && /(daily|photos)\.json$|index\.html$|\/$/.test(u.pathname);
  if(fresh){ // contenu du jour : réseau d'abord, copie locale si hors ligne
    e.respondWith(fetch(r).then(x=>put(r,x)).catch(()=>caches.match(r).then(m=>m||caches.match('index.html')))); return }
  if(u.origin===location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // reste : cache d'abord, mise à jour en arrière-plan
    e.respondWith(caches.match(r).then(m=>{const n=fetch(r).then(x=>put(r,x)).catch(()=>m); return m||n})) }
});
