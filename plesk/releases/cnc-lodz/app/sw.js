'use strict';
const prefix='app25/' + self.registration.scope + '/', key=prefix+'7937a94c824d4f9a652b8f112d47fa2f5c430e7faa3da13010033ae35e1a1a58';
const hashes={"app.css":"00b11b2b90c12fb58ee41331ee0c7da9d717e6edbf62328e307a305f2c5f7152","app.js":"04276e47ec53d6b96f5fbda2a0142e69af4d65fedb35a36a53aea697418f2426","config.json":"9d3d6f6f0aa85b36cfb753581e7662027b966ee3d0ff63d36ed2519d5faae605","icon-192.png":"1b5511d48be45d0fbbe3f622d6108b8559583995e4513af2f423fc495bcb3aa1","icon-512.png":"8b0046b6e3f5f26010236d98ae51bd86656e48108d6051fe5b8bcceef53c8f51","index.html":"6a1b396355f5fc6a4500b46761230653332802a08dbb5dc792e831a9aa490855","manifest.webmanifest":"689b2acacd452fdced202d7c30c773b706b5091d65e3287bd0ed94c940feedfc"},files=Object.keys(hashes);
const asset=name=>new URL(name,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const entries=await Promise.all(files.map(async name=>{
  const url=asset(name), r=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error'});
  if(!r.ok||r.url!==url||r.type!=='basic')throw Error('Niekompletny pakiet');
  // Read the stream now: Chromium limits concurrent installation requests.
  const bytes=await r.clone().arrayBuffer();
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(sha!==hashes[name])throw Error('Pobierz spójną wersję aplikacji.');
  return [url,r];
 }));
 const cache=await caches.open(key);
 await Promise.all(entries.map(([url,r])=>cache.put(url,r)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==key)await caches.delete(id);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||u.search||req.headers.has('authorization'))return;
 const name=req.url.slice(self.registration.scope.length)||'index.html';
 if(files.includes(name))event.respondWith(caches.open(key).then(c=>c.match(asset(name))).then(hit=>hit||fetch(req)));
});
