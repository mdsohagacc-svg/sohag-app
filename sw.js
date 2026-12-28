self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!(u.origin===location.origin||/gstatic|googleapis\.com$/.test(u.host)&&!u.host.startsWith('firestore')&&!u.host.startsWith('identity')&&!u.host.startsWith('secure')))return;
 e.respondWith(caches.open('v2').then(async c=>{const hit=await c.match(r),net=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
