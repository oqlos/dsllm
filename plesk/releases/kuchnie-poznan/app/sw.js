'use strict';
const prefix='app25/' + self.registration.scope + '/', key=prefix+'d7144f7484be4314a285b01b5b970df03077fe3837823d656e22c37f2952c014';
const hashes={"app.css":"00b11b2b90c12fb58ee41331ee0c7da9d717e6edbf62328e307a305f2c5f7152","app.js":"4e13505e1a0d8375dbbb00a202da28562340db964c46614194c99ecea9a6ef36","config.json":"9d505389f9a8f6953fcac2a473d2fb671136eb34ea12e8a04931c9ef7707481d","icon-192.png":"df0e1dc909b1086218cdbeed9e59628bcca9c0e02c7974926c96df3ff19006c7","icon-512.png":"ef1e19196c7ef50014e82332c0a9133a02e0e1e7c33019c752ed4738b8b73bee","index.html":"30c42ada1fe246947a3b7e024f3564dfb5b6b4b93701d26259a6bc29f2163e1c","manifest.webmanifest":"d72c2fdc28adf1a37473cf68645b0ad21df27fbf1bb1555c03a2561bfc9f104d"},files=Object.keys(hashes);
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
