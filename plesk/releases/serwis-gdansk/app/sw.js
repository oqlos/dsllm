'use strict';
const prefix='app25/' + self.registration.scope + '/', key=prefix+'4813c39147ea0d6ee03666b2bbc84c9f56cbc3fdba04e1c32e94de0d09764f30';
const hashes={"app.css":"00b11b2b90c12fb58ee41331ee0c7da9d717e6edbf62328e307a305f2c5f7152","app.js":"a1d246651a3ac3042955a447b4a7a094c6097e70c7a075f6ae1511b49331252e","config.json":"4cf0a88c0fe638b4330e6add89a53324b2cbcdb8969fa9847c32fb800470c7bf","icon-192.png":"6746f3f0d69a068b805be11d9ff146abe3569c7393c2bc697a3a7cae99bb036e","icon-512.png":"7aa2eb89cbe7af6049299f46c6ac85d707df9afd276d8ebca34f3d0e95340d3d","index.html":"6a514c2b6667f05ad62db6468a26cf732b5e452ba8c91ef54ce9137322ea6b3b","manifest.webmanifest":"b7b65588d5fc03543ad3b1196a10ee2e9486933b379075613b0ca08d5be53d6b"},files=Object.keys(hashes);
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
