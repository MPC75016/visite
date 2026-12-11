/* Fonctionnement hors ligne de l'application Visite qualité : la page et ses outils sont gardés sur le téléphone.
   Les envois (POST) ne passent jamais par ce fichier. */
const C='mp-visite-v1';
const SHELL=['./','./index.html','./satisfaction.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mp-visite-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const garde=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(C).then(x=>x.put(req,c)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const page=r.mode==='navigate'||(u.origin===location.origin&&/\.html?$|\/$/.test(u.pathname));
  if(page){ // réseau d'abord (pour recevoir les mises à jour), la copie du téléphone si pas de réseau
    e.respondWith(Promise.race([fetch(r).then(x=>garde(r,x)),new Promise((_,ko)=>setTimeout(ko,6000))]).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./index.html'))));return}
  if(u.origin===location.origin||/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.match(r).then(x=>{const n=fetch(r).then(y=>garde(r,y)).catch(()=>x);return x||n}))}
});
