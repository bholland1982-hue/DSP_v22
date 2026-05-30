const CACHE='dsp-command-v22-storage-safe-schedule';
const ASSETS=['./','./index.html','./manifest.json','./dsp_logo.png','./dsp-logo.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dsp-command-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.mode==='navigate' || req.destination==='document'){
    e.respondWith(fetch(req,{cache:'no-store'}).then(resp=>{const copy=resp.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return resp;}).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(resp=>{try{const copy=resp.clone();caches.open(CACHE).then(c=>c.put(req,copy));}catch(err){} return resp}).catch(()=>caches.match('./index.html'))));
});
