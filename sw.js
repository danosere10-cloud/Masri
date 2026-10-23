/* Masri offline cache. The page is fetched fresh when there's a connection (so updates arrive)
   and served from the cache when there isn't; icons and fonts come from the cache first. */
const V="masri-f70d8fd2d9";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png"];
const FONT_CSS="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700;9..144,900&family=Reem+Kufi:wght@700&family=Work+Sans:wght@400;500;600;700&display=swap";
self.addEventListener("install",e=>{e.waitUntil((async()=>{
  const c=await caches.open(V);await c.addAll(CORE);
  try{const r=await fetch(FONT_CSS,{mode:"cors"});
    if(r.ok){await c.put(FONT_CSS,r.clone());const css=await r.text();
      for(const u of new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+/g)||[])){try{const f=await fetch(u,{mode:"cors"});if(f.ok)await c.put(u,f)}catch(x){}}}}
  catch(x){}
  await self.skipWaiting();
})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V&&k.startsWith("masri-"))await caches.delete(k);
  await self.clients.claim();
})())});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(r.mode==="navigate"){e.respondWith(page(r));return}
  if(u.origin===location.origin||u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com")e.respondWith(cached(r));
});
async function page(r){
  const c=await caches.open(V);
  try{
    const res=await Promise.race([fetch(r),new Promise((_,no)=>setTimeout(()=>no(new Error("slow")),4000))]);
    if(res&&res.ok)await c.put("./index.html",res.clone());
    return res;
  }catch(x){return (await c.match("./index.html"))||(await c.match("./"))||Response.error()}
}
async function cached(r){
  const c=await caches.open(V),hit=await c.match(r);if(hit)return hit;
  try{const res=await fetch(r);if(res&&(res.ok||res.type==="opaque"))await c.put(r,res.clone());return res}
  catch(x){return Response.error()}
}
