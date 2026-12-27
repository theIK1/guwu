'use strict';
// Change the release id whenever a deployed resource changes.
const RELEASE='1.2.0-1';
const base=self.registration.scope, prefix='guwu-app@'+base+'::', key=prefix+RELEASE;
const files=['index.html','style.css','mobile.css','app.js','render.js','plus.js','studio.js','moon.png','desk.jpg','shelf.jpg','manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png'];
const urls=files.map(name=>new URL(name,base).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(key);
  await cache.addAll(urls.map(u=>new Request(u,{cache:'reload',credentials:'same-origin'})));
 })())
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==key)await caches.delete(name);
  await self.clients.claim()
 })())
});
self.addEventListener('message',e=>{
 if(e.data==='activate-update')e.waitUntil(self.skipWaiting());
 if(e.data==='verify-cache'&&e.ports[0])e.waitUntil((async()=>{
  try{
   const c=await caches.open(key),stored=new Set((await c.keys()).map(r=>r.url));
   const missing=urls.filter(url=>!stored.has(url));
   if(missing.length)await c.addAll(missing);
   e.ports[0].postMessage({ready:true,version:RELEASE})
  }catch{e.ports[0].postMessage({ready:false})}
 })())
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);url.search='';url.hash='';
 let match=url.href===base?urls[0]:url.href;
 if(!urls.includes(match))return;
 event.respondWith((async()=>{
  let c;
  try{c=await caches.open(key);const hit=await c.match(match);if(hit)return hit}catch{}
  const res=await fetch(req);
  if(res.ok&&c)try{await c.put(match,res.clone())}catch{}
  return res
 })())
})
