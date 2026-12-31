/* МІСТ між екранами й твоїм сервером.
   Записи живуть у пам'яті телефона й на сервері. Спершу все міняється тут, тож застосунок відкривається й пише без інтернету,
   а зміни стають у чергу й доходять, щойно з'явиться зв'язок. Без адреси сервера показую вигадане й нікуди нічого не шлю. */
{
const API=/[?&]pryklad\b/.test(location.search)?'':window.YIZHA_API||'',DEMO=!API,KEY='y4-key',DATA='y4-data',C=['home','log','app'];
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch(e){return false}}};
const fail=(code,message,retryable)=>Object.assign(new Error(message||code),{code,retryable:!!retryable}),say=(n,d)=>dispatchEvent(new CustomEvent(n,{detail:d}));
let token=store.get(KEY),open,on=false;const ready=new Promise(z=>{open=z});
/* S: записи, ops: черга змін, rev: номер, який востаннє бачив сервер, info: що вміє сервер */
let S={home:{},log:{},app:{}},ops=[],rev=-1,info=null;const subs=[];
const save=()=>{if(!DEMO&&token)store.set(DATA,JSON.stringify({S,ops,rev,info}))};
if(!DEMO)try{const d=JSON.parse(store.get(DATA)||'null');if(d&&d.S&&C.every(c=>d.S[c]&&typeof d.S[c]==='object')&&Array.isArray(d.ops)&&d.info){S=d.S;ops=d.ops;rev=d.rev;info=d.info}}catch(e){}
/* ключ потрібен і сповіщенням: звідти до localStorage не дотягнутись */
const idb=(m,f)=>new Promise(z=>{try{const r=indexedDB.open('y4',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>z(null);r.onsuccess=()=>{const t=r.result.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>{r.result.close();z(q.result)};t.onerror=()=>z(null)}}catch(e){z(null)}});
const share=()=>idb('readwrite',s=>token?s.put({t:token,u:API},'key'):s.delete('key'));
function setToken(t){token=t;store.set(KEY,t);share()}

async function net(body,wait=45000){const c=new AbortController(),t=setTimeout(()=>c.abort(),wait);let r;
 /* text/plain: такий запит браузер шле без попередньої перевірки, якої Apps Script не вміє */
 try{const x=await fetch(API,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'text/plain;charset=utf-8'},redirect:'follow',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});r=await x.json()}
 catch(e){throw fail('network','Немає звʼязку із сервером.',body.tool!=='create_event')}finally{clearTimeout(t)}
 if(r?.ok)return r;throw fail(r?.code||'server',r?.message,r?.retryable)}
async function call(what,more,wait){if(DEMO)return window.YIZHA_DEMO(what,more||{});
 const t=token;try{return await net({...more,do:what,t},wait)}catch(e){if(e.code==='login'){if(t===token)lost();throw fail('needs_reauth')}throw e}}
/* вхід перестав діяти (наприклад, «Вийти на всіх пристроях»): ключ і записи з телефона прибираю, лишаю тільки зміни, що ще не дійшли */
function lost(){setToken(null);S={home:{},log:{},app:{}};rev=-1;store.set(DATA,ops.length?JSON.stringify({S,ops,rev,info}):null);say('y4-login')}

/* ---------- записи ---------- */
const tell=c=>subs.forEach(s=>{if(!c||s.c===c)s.go()}),fix=x=>{if(x===null||typeof x!=='object'){S={home:{},log:{},app:{}}}else S={home:x.home||{},log:x.log||{},app:x.app||{}};ops.forEach(o=>{o.d===null?delete S[o.c][o.id]:S[o.c][o.id]=o.d})};
function write(c,id,d){if(d===null)delete S[c][id];else S[c][id]=d;ops=ops.filter(o=>o.c!==c||o.id!==id);ops.push({c,id,d});save();tell(c);plan(400)}
let busy=null,timer=0,bad=0;function plan(ms){clearTimeout(timer);timer=setTimeout(flush,ms)}
const state=()=>say('y4-net',{left:ops.length,ok:!bad});
async function flush(){if(DEMO||!token||!on)return;if(busy){if(ops.length)plan(900);return busy}clearTimeout(timer);
 busy=(async()=>{try{for(;;){const now=ops.slice(0,200),r=await call('sync',{ops:now,rev});take(r,now);if(!ops.length)break}if(bad){bad=0;state()}}
  catch(e){if(e.code==='bad_request'&&ops.length)await sift();else if(e.code!=='needs_reauth'){bad++;state();plan(Math.min(3e5,5e3*2**Math.min(bad,6)))}}finally{busy=null}})();return busy}
function take(r,sent){ops=ops.filter(o=>!sent.includes(o));rev=r.rev;if(r.state){fix(r.state);save();tell()}else save()}
/* один зіпсований запис не має зупиняти решту: шлю по одному й відкидаю лише його */
async function sift(){for(const o of ops.slice()){if(!ops.includes(o))continue;try{take(await call('sync',{ops:[o],rev}),[o])}catch(e){if(e.code!=='bad_request')return plan(15e3);ops=ops.filter(x=>x!==o);rev=-1;save();say('y4-bad')}}plan(400)}
const db={collection:c=>{const q={orderBy:()=>q,limit:()=>q,onSnapshot:f=>{const s={c,go:()=>f({docs:Object.entries(S[c]).map(([id,v])=>({id,data:()=>v})),metadata:{fromCache:false}})};subs.push(s);setTimeout(s.go,0);return()=>subs.splice(subs.indexOf(s),1)}};return q},
 doc:k=>{const i=k.indexOf('/'),c=k.slice(0,i),id=k.slice(i+1);return{set:async v=>write(c,id,JSON.parse(JSON.stringify(v))),delete:async()=>write(c,id,null)}}};
/* інший пристрій міг щось записати: дивлюсь, коли застосунок знову на екрані, і раз на дві хвилини */
let seen=0;const look=()=>{if(document.hidden||!on||DEMO||Date.now()-seen<2e4)return;seen=Date.now();flush()};document.addEventListener('visibilitychange',look);setInterval(look,12e4);addEventListener('online',()=>{bad=0;flush()});
addEventListener('storage',e=>{if(e.key===KEY&&!e.newValue&&token){token=null;location.reload()}});

/* ---------- календар, складний текст, голос ---------- */
const mcp={callTool:async(s,tool,args)=>({payload:(await call('tool',{tool,args})).payload})};
const b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const sample={limits:async()=>({images:{maxCount:3,maxInputBytes:18e5,mediaTypes:['image/jpeg']}}),
 json:async(prompt,o={})=>{const im=o.images?await Promise.all(o.images.map(b64)):undefined,r=call('think',{prompt,...(im?{images:im}:{})},9e4),stop=new Promise((_,no)=>o.signal?.addEventListener('abort',()=>no(fail('cancelled'))));return(await Promise.race([r,stop])).out}};
/* Є розпізнавання на сервері: однаково на Android та iPhone. Немає: на Android слухає браузер, на iPhone лишається мікрофон клавіатури. */
const phone=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function voice(){const l={p:[],f:[],s:[]},say=(k,e)=>l[k].forEach(f=>f(e)),base={onPartial:f=>l.p.push(f),onFinal:f=>l.f.push(f),onState:f=>l.s.push(f)},SR=window.SpeechRecognition||window.webkitSpeechRecognition,AC=window.AudioContext||window.webkitAudioContext;
 if(info?.hear&&navigator.mediaDevices?.getUserMedia&&AC){let live=null;
  async function start(){if(live)return;let m;try{m=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})}catch(e){throw fail(/NotAllowed|Security/.test(e.name)?'not_granted':'unavailable')}
   const ctx=new AC();await ctx.resume();const src=ctx.createMediaStreamSource(m),node=ctx.createScriptProcessor(4096,1,1),me=live={m,ctx,node,buf:[],n:0,q:Promise.resolve(),bad:'',rate:ctx.sampleRate,at:Date.now()};
   node.onaudioprocess=e=>{if(live!==me)return;const x=new Float32Array(e.inputBuffer.getChannelData(0));me.buf.push(x);me.n+=x.length;if(me.n>me.rate*25&&(Math.max(...x.map(Math.abs))<.015||me.n>me.rate*40))cut(me);if(Date.now()-me.at>18e4)end('time_limit')};
   src.connect(node);node.connect(ctx.destination);say('s',{state:'listening'})}
  function cut(me){const b=me.buf,n=me.n;me.buf=[];me.n=0;if(n<me.rate*.4)return;const audio=wav(b,n,me.rate);me.q=me.q.then(async()=>{try{const t=(await call('hear',{audio},9e4)).text;if(t)say('f',{text:t})}catch(e){me.bad=e.code||'upstream_error'}})}
  async function end(reason){const me=live;if(!me)return;live=null;me.node.disconnect();me.m.getTracks().forEach(t=>t.stop());cut(me);say('s',{state:'finishing'});me.ctx.close().catch(()=>{});await me.q;say('s',{state:'idle',reason:me.bad?'upstream_error':reason})}
  return{...base,start,stop:()=>end('stopped')}}
 if(SR&&!phone){let r=null,why='';return{...base,start:()=>new Promise((yes,no)=>{r=new SR();r.lang='uk-UA';r.continuous=true;r.interimResults=true;why='stopped';let began=false,got=0;
    r.onstart=()=>{began=true;say('s',{state:'listening'});yes()};
    r.onresult=e=>{let part='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal){if(i>=got){got=i+1;say('f',{text:t.trim()})}}else part+=t}say('p',{text:part})};
    r.onerror=e=>{why=/not-allowed|service/.test(e.error)?'not_granted':e.error==='no-speech'||e.error==='aborted'?'stopped':'upstream_error';if(!began)no(fail(why))};
    r.onend=()=>{r=null;say('s',{state:'idle',reason:why})};r.start()}),stop:()=>{if(r){say('s',{state:'finishing'});r.stop()}}}}
 return null}
/* 16 кГц, моно, WAV: такий звук читається будь-де, хоч який телефон його записав */
function wav(parts,n,rate){const all=new Float32Array(n);let o=0;parts.forEach(p=>{all.set(p,o);o+=p.length});const k=rate/16000,len=Math.floor(n/k),v=new DataView(new ArrayBuffer(44+len*2)),w=(p,s)=>[...s].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+len*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*2,true);
 for(let i=0;i<len;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.min(n,Math.floor((i+1)*k)));let s=0;for(let j=a;j<b;j++)s+=all[j];v.setInt16(44+i*2,Math.max(-1,Math.min(1,s/(b-a)))*32767,true)}
 const u=new Uint8Array(v.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
/* сторінка меню закладу: лише адреса, яку людина сама вставила */
let ear;window.HOST={page:url=>call('page',{url},6e4),use:async n=>{await ready;return n==='db'?db:n==='mcp'?mcp:n==='sample'?(info?.ai?sample:null):n==='eye'?(info?.see?sample:null):n==='dictation'?(ear===undefined?ear=voice():ear):null}};

/* ---------- вхід ---------- */
const about=r=>({vapid:r.vapid,prefs:r.prefs||{},push:!!r.push,ai:r.ai||'',see:r.see||'',hear:!!r.hear,timers:!!r.timers,devices:r.devices||1});
async function boot(){if(busy)await busy;const sent=ops.slice(0,200),p=call('boot',{ops:sent,rev});busy=p.then(()=>{},()=>{}).then(()=>{busy=null});const r=await p,was=info;info=about(r);take(r,sent);on=true;open();if(ops.length)plan(400);
 if(was&&(!!was.ai!==!!info.ai||!!was.see!==!!info.see||was.hear!==info.hear))say('y4-able');return info}
window.YIZHA={demo:DEMO,phone,call,wav,info:()=>info,has:()=>DEMO||!!token,left:()=>ops.length,flush,
 /* копія на телефоні є: екран одразу, сервер слідом */
 enter:async()=>{if(DEMO){const r=await call('boot');info=about(r);fix(r.state);on=true;open();return info}if(info){on=true;open();share();boot().catch(e=>{if(e.code!=='needs_reauth'){bad++;state();plan(8e3)}});return info}share();return boot()},
 /* сказати серверу й не чекати: працює й тоді, коли екран саме гасне */
 later:body=>{if(DEMO||!token)return;try{fetch(API,{method:'POST',body:JSON.stringify({...body,t:token}),headers:{'Content-Type':'text/plain;charset=utf-8'},credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})}catch(e){}},
 code:()=>net({do:'code'}),login:async(code,name)=>{const r=await net({do:'login',code,name});setToken(r.token);return boot()},
 
 /* ключі сервісу фото: ідуть просто на твій сервер, тут від них лишається тільки «є» чи «немає» */
 able:see=>{info.see=see||'';save()},
 copy:()=>JSON.stringify({yizha4ok:1,home:S.home,log:S.log,app:S.app}),
 bring:async text=>{let d;try{d=JSON.parse(text)}catch(e){}if(!d||typeof d!=='object'||!(d.home||d.log))throw fail('bad_request','Це не схоже на записи ЇЖА4ОК.');await flush();const r=await call('import',{data:{home:d.home,log:d.log,app:d.app}},9e4);rev=r.rev;fix(r.state);save();tell();return r},
 out:async all=>{if(ops.length)await flush();try{await call(all?'logout_all':'logout')}catch(e){if(all||e.code==='network')throw e}store.set(DATA,null);setToken(null);await share();location.reload()}};
}
