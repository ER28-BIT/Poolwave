const key='poolwave-m2-3'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(cache=>cache.addAll(['./','app.js','style.css','body.woff2','mono.woff2','manifest.webmanifest','icon192.png','icon512.png',...[0,1,2,3,4].map(n=>'sphere'+n+'.webp'),...['SOL','JitoSOL','USDC','JUP','BONK'].map(t=>'data/'+t+'.json')]))))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||!/^\/(?:$|app\.js$|style\.css$|data\/\w+\.json$|sphere\d\.webp$|\w+\.woff2$|icon\d+\.png$|manifest\.webmanifest$)/.test(url.pathname))return
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))
})

self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('poolwave-')&&k!==key).map(k=>caches.delete(k))))))
