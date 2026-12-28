self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!(u.origin===location.origin||u.host==='www.gstatic.com'))return;
 e.respondWith(caches.open('v1').then(c=>fetch(r).then(x=>{c.put(r,x.clone());return x}).catch(()=>c.match(r))))});
