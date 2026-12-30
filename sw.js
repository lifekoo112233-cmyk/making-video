// 인터넷이 되면 항상 새 파일을 쓰고, 안 되면 저장해 둔 파일로 연다
const C='family-video-10',F=['./','index.html','party.mp3','fresh.mp3','groove.mp3','calm.mp3','rush.mp3','mp4-muxer.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('family-video-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share')){ // 갤러리에서 공유한 사진 받기
    e.respondWith((async()=>{try{const f=(await e.request.formData()).getAll('photos').filter(x=>x&&x.size);await caches.delete('family-share');const c=await caches.open('family-share');
      for(let i=0;i<f.length;i++)await c.put('./shared/'+i,new Response(f[i],{headers:{'x-name':encodeURIComponent(f[i].name||''),'x-date':String(f[i].lastModified||'')}}))}catch{}
      return Response.redirect('./?shared=1',303)})());return}
  if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!font&&u.origin!==location.origin)return;
  const net=()=>fetch(e.request).then(r=>{if(r.status===200||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  e.respondWith(font?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));
});
