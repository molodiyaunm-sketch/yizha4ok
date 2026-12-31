/* ЇЖА4ОК без інтернету й сповіщення.
   Файли застосунку тримаю на телефоні, записів тут немає. Сповіщення приходить порожнім: що саме написати, питаю у твого сервера,
   а в тексті ніколи немає назв їжі чи самопочуття, бо його видно на заблокованому екрані. */
const V='y4-3c02783c9d',FILES=['index.html','config.js?v=3c02783c9d','demo.js?v=3c02783c9d','bridge.js?v=3c02783c9d','shell.js?v=3c02783c9d','food.js?v=3c02783c9d','menu.js?v=3c02783c9d','skan.js?v=3c02783c9d','hero.js?v=3c02783c9d','app.js?v=3c02783c9d','scan.js?v=3c02783c9d','hero-data.js?v=3c02783c9d','fonts.css?v=3c02783c9d','fonts/onest-cyrillic-400-normal.woff2','fonts/onest-cyrillic-700-normal.woff2','fonts/onest-latin-400-normal.woff2','fonts/onest-latin-700-normal.woff2','fonts/roboto-condensed-cyrillic-400-normal.woff2','fonts/roboto-condensed-cyrillic-500-normal.woff2','fonts/roboto-condensed-cyrillic-700-normal.woff2','fonts/roboto-condensed-latin-400-normal.woff2','fonts/roboto-condensed-latin-500-normal.woff2','fonts/roboto-condensed-latin-700-normal.woff2','fonts/tektur-cyrillic-800-normal.woff2','fonts/tektur-latin-800-normal.woff2','manifest.webmanifest','icons/icon-192.png','icons/yizhak.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'no-cache'}))))).then(()=>self.skipWaiting())));
/* на цій адресі можуть жити й інші застосунки: прибираю лише свої старі файли */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('y4-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 if(e.request.mode==='navigate'||/\/index\.html$/.test(u.pathname)){e.respondWith(page(e.request));return}
 e.respondWith(caches.open(V).then(async c=>await c.match(e.request)||fetch(e.request)))});
/* сторінку беру свіжу, а коли мережа мовчить три секунди, ту, що на телефоні */
async function page(q){const c=await caches.open(V),old=()=>c.match('index.html');let t;const net=fetch(q);net.catch(()=>{});
 try{return await Promise.race([net,new Promise((_,no)=>{t=setTimeout(no,3000)})])}catch(e){return await old()||net}finally{clearTimeout(t)}}

const TEXT={after:['Як ти після їжі?','Торкнись, щоб відповісти.','./?z=after'],lunch:['Час обіду','Їжачок уже щось знайшов.','./?z=eat'],dinner:['Час вечері','Їжачок уже щось знайшов.','./?z=eat'],test:['ЇЖА4ОК','Сповіщення працюють.','./'],'':['ЇЖА4ОК','Торкнись, щоб відкрити.','./?z=after']};
const key=()=>new Promise(z=>{try{const r=indexedDB.open('y4',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>z(null);r.onsuccess=()=>{const q=r.result.transaction('k').objectStore('k').get('key');q.onsuccess=()=>{r.result.close();z(q.result)};q.onerror=()=>z(null)}}catch(e){z(null)}});
async function why(){const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);try{const k=await key();if(!k)return'';const r=await(await fetch(k.u,{method:'POST',body:JSON.stringify({do:'why',t:k.t}),headers:{'Content-Type':'text/plain;charset=utf-8'},credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal})).json();return Object.hasOwn(TEXT,r?.k)?r.k:''}catch(e){return''}finally{clearTimeout(t)}}
self.addEventListener('push',e=>e.waitUntil(why().then(k=>{const m=TEXT[k];return self.registration.showNotification(m[0],{body:m[1],icon:'icons/icon-192.png',badge:'icons/badge-96.png',tag:'y4',renotify:true,lang:'uk',data:{go:m[2]}})})));
self.addEventListener('notificationclick',e=>{e.notification.close();const go=new URL(e.notification.data?.go||'./',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>c.url.startsWith(self.registration.scope));if(w){w.postMessage({go});return w.focus()}return self.clients.openWindow(go)}))});
