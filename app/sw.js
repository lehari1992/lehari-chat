const cache='lehari-mobile-23-02'
const root=new URL('./',self.location.href).href
const files=['','index.html','hero.jpg','studio.css','studio.js','manifest.webmanifest','icon-192.png','icon-512.png','privacy.html']
self.addEventListener('install',event=>event.waitUntil(caches.open(cache).then(c=>c.addAll(files.map(f=>new Request(root+f,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('lehari-mobile-')&&k!==cache)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url);u.search='';u.hash=''
 if(!files.some(f=>root+f===u.href))return
 e.respondWith(caches.open(cache).then(async c=>(await c.match(u.href))||fetch(e.request)))
})
