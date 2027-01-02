const key='poolwave-backing-1'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(cache=>cache.addAll(['./','app.js','style.css','backing.css','worlds.css','network.css','position.css','reef.webp','cosmos.webp','king.webp','surfer.webp','body.woff2','mono.woff2','manifest.webmanifest','icon192.png','icon512.png',...[1,2,3,4,5].map(n=>'gem'+n+'.webp'),...['SOL','JitoSOL','USDC','JUP','BONK'].map(t=>'data/'+t+'.json')]))))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||!/^\/(?:$|app\.js$|(?:style|backing|worlds|network|position)\.css$|data\/\w+\.json$|(?:gem\d|reef|cosmos|king|surfer)\.webp$|\w+\.woff2$|icon\d+\.png$|manifest\.webmanifest$)/.test(url.pathname))return
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))
})

self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('poolwave-')&&k!==key).map(k=>caches.delete(k))))))

