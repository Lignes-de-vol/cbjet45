// Réseau d'abord : chacun reçoit la dernière version mise en ligne ; le cache sert seulement hors connexion.
const C='mchacha-bd-v27';
const FILES=["./", "index.html", "three3d.js", "config.js", "data.js", "sim.js", "float.js", "ui.js", "disp.js", "crew.js", "cloud.js", "fmc.js", "fms.js", "vd.js", "mqtt.min.js", "net.js", "aural.js", "tko.js", "bz.js", "pack3d.js", "pack3d2.js", "pnc2d.js", "world3d.js", "ck3d.js", "flight.js", "bb.js", "vox.js", "hud.js", "prep.js", "skin.css", "ck3d.css", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate',e=>{ self.clients.claim(); });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==location.origin) return;
  e.respondWith(fetch(e.request).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
