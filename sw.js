const CACHE='my-vocab-tracker-v3.0.1-'+self.registration.scope;
const SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';
const FILES=['./','./index.html','./v3-learning.js','./accounts.js','./config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-vocab-tracker-')&&k.endsWith(self.registration.scope)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||(!r.url.startsWith(self.registration.scope)&&r.url!==SDK))return;
// Only cache app assets and the pinned SDK, NEVER auth/API responses or private data.
if(r.url===SDK){e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r);if(hit)return hit;let res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res}));return;}
// Network-first app shell prevents old JS/config surviving a deploy. Offline fallback is limited to the app shell.
e.respondWith(caches.open(CACHE).then(async c=>{try{let res=await fetch(r);if(res.ok){if(r.mode==='navigate')await c.put('./index.html',res.clone());else if(FILES.some(f=>new URL(f,self.registration.scope).href===r.url))await c.put(r,res.clone());}return res}catch(err){let hit=await c.match(r.mode==='navigate'?'./index.html':r);if(hit)return hit;throw err}}));});
