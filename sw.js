/* التشغيل دون إنترنت: البرنامج يُخزَّن في الجوال ويُعرض من المخزن دائماً.
   التحديث يُنزَّل في الخلفية ويُحفظ «معلّقاً»، ولا يُطبَّق إلا حين يضغط المستخدم «تحديث الآن».
   إذا اختفى الرابط أو تعطل، تبقى النسخة المخزنة تعمل. */
const C='sulook-cache',CUR='./index.html',NEW='./__new.html';
const CORE=['./index.html','./manifest.json','./icon180.png','./icon512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(async c=>{
 const have=await c.match(CUR);                  /* لا تُستبدل نسخة مثبتة عند تحديث عامل الخدمة نفسه */
 await c.addAll(have?CORE.slice(1):CORE)}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
const tell=m=>self.clients.matchAll({includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage(m)));
self.addEventListener('message',e=>{
 if(e.data==='apply')e.waitUntil(caches.open(C).then(async c=>{const n=await c.match(NEW);if(n){await c.put(CUR,n);await c.delete(NEW)}await tell('applied')}));
 if(e.data==='check')e.waitUntil(caches.open(C).then(async c=>{if(await c.match(NEW))await tell('updated')}));
});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const nav=r.mode==='navigate';
 e.respondWith(caches.open(C).then(async c=>{
  if(nav){
   const hit=await c.match(CUR);
   const old=hit?await hit.clone().text():null;
   const net=fetch(new URL('./index.html',self.registration.scope).href,{cache:'no-store'}).then(async res=>{
    if(!res||!res.ok)return null;               /* لا يُستبدل المخزن بصفحة خطأ أبداً */
    const t=await res.clone().text();
    if(old===null){await c.put(CUR,res.clone());return res}
    if(t!==old){await c.put(NEW,res.clone());await tell('updated')}else await c.delete(NEW);
    return res}).catch(()=>null);
   if(hit){e.waitUntil(net);return hit}
   return (await net)||Response.error()}
  const hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(async res=>{if(res&&(res.ok||res.type==='opaque'))await c.put(r,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return (await net)||Response.error()}));
});
