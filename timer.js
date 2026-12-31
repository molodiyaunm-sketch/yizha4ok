/* ТАЙМЕРИ РЕЦЕПТІВ. Час беру з самого кроку: «вари 10 хвилин» дає внизу 10:00 і пуск одним дотиком. Таймерів може бути кілька водночас.
   Рахую від годинника, а не від секунд на екрані: закрив застосунок, повернувся, і залишок правильний.
   Сигнал: звук і вібрація, поки застосунок відкрито. Згас екран або відкрито інше: будить сповіщення з твого сервера, якщо ти їх увімкнув.
   Без сповіщень не даю екрану згаснути, поки таймер іде. */
const TMR=(()=>{
/* ---------- час із тексту ---------- */
const NUM=/(?<![\d.,–-])(\d+(?:[.,]\d+)?)(?:\s?[–-]\s?(\d+))?\s?(секунд[аи]?|сек|хвилин[иау]?|хв|годин[иау]?|год)(?![а-яіїєґ])\.?(?:\s?(\d+)\s?(?:хвилин[иау]?|хв)(?![а-яіїєґ]))?/gi;
const WORD=[[/(?<![а-яіїєґ])півтори години(?![а-яіїєґ])/gi,'90 хв'],[/(?<![а-яіїєґ])пів ?години(?![а-яіїєґ])/gi,'30 хв'],[/(?<![а-яіїєґ])чверть години(?![а-яіїєґ])/gi,'15 хв'],[/(?<![а-яіїєґ])пів ?хвилини(?![а-яіїєґ])/gi,'30 сек'],[/(?<![а-яіїєґ\d])(\d+ |одну )?(хвилину|годину)(?![а-яіїєґ])/gi,(m,n,u)=>(+n||1)+(u[0]==='х'||u[0]==='Х'?' хв':' год')],[/(?<![а-яіїєґ])кілька (?=хв)/gi,'- ']];
/* не готування: «не лягай 2–3 години», «дістань за 15 хвилин до їжі», «тримає холод до 4 годин», «на 2 хвилини довше» */
const NOT=/не лягай|не їж|тримає холод|не пізніш|після їжі|до їжі|зберіга/i,B='(?<![а-яіїєґʼ\'])',E='(?![а-яіїєґʼ\'])';
/* підпис таймера: дія й що саме готується, «Вари гречку». Беру з тієї частини речення, що стоїть перед часом */
const VERB=new RegExp(B+'(?:вар[иі]|звари|варити|туш[иі]|протуши|тушкуй|тушкувати|грій|розігрій|підігрій|печи|запечи|пекти|запікай|смаж|обсмаж|підсуш|тримай|накрий|лиши|залиш|постав|прогрій|закрий|кипʼяти|настоюй|постояти|постоя[тї]\\S*)'+E,'gi'),
 SKIP=/^(?:ще|на|в|у|по|за|до|з|із|зі|під|потім|та|й|і|або|чи|їх|його|її|все|усе|приблизно|близько|десь|малому|середньому|вогні|одразу|знову|там|так|хай)$/i;
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1),W=s=>s.trim().split(/\s+/).filter(Boolean);
function label(a){const v=[...a.matchAll(VERB)].pop();if(v){const w=W(a.slice(v.index+v[0].length).split(/[.,;:()]/)[0])[0],o=w&&!SKIP.test(w)&&!/^\d/.test(w)?w:'';if(/^постоя/i.test(v[0]))return'Постоїть';return cap1((v[0]+' '+o).trim()).replace(/[«»"<>&]/g,'').slice(0,26)}
 const w=W(a.split(/[.,;:()]/).pop()).filter(x=>!SKIP.test(x)).slice(0,2).join(' ');return cap1(w||'Таймер').replace(/[«»"<>&]/g,'').slice(0,26)}
function times(text){let t=String(text||'').replace(/\u00a0/g,' ');WORD.forEach(([r,x])=>{t=t.replace(r,x)});const out=[];
 t.split(/(?<=[.;!?])\s+/).forEach(z=>{if(NOT.test(z))return;let prev=0,had=0;
  for(const m of z.matchAll(NUM)){const a=z.slice(prev,m.index),b=z.slice(m.index+m[0].length),u=m[3].toLowerCase(),k=u.startsWith('с')?1:u.startsWith('х')?60:3600;prev=m.index+m[0].length;
   if(/(?<![а-яіїєґ])(?:за|кожні|понад|не раніше|більше)\s*$/i.test(a)||/^\s*(?:довше|тому|після готування)/i.test(b))continue;
   const s=Math.round(+m[1].replace(',','.')*k+(m[4]?+m[4]*60:0));if(!(s>=5&&s<=12*3600))continue;out.push({n:label(a),s});had=k;
   /* «мікрохвильовка 4 хвилини або сковорідка 10», «гречку вари 15 хвилин, яйце 9» */
   const x=b.match(/^\s*(?:,|або|чи|й|і|а)\s+((?:[а-яіїєґʼ']+\s){1,3}?)(\d{1,2})(?=\s*(?:[.,;]|$))/i);if(x&&had===60)out.push({n:label(x[1]),s:+x[2]*60})}});
 return out.filter((x,i)=>out.findIndex(y=>y.s===x.s&&y.n===x.n)===i).slice(0,3)}

/* ---------- стан ---------- */
const KEY='y4-tm',$=i=>document.getElementById(i),now=()=>Date.now(),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const hog=()=>typeof Hero==='undefined'?null:Hero;let L=[],O=[],told=0;try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(x))L=x.filter(t=>t&&typeof t.id==='string'&&typeof t.n==='string'&&t.d>0&&(t.end>0||t.left>=0)&&!(t.end&&now()-t.end>6*36e5))}catch(e){}
const save=()=>{try{L.length?localStorage.setItem(KEY,JSON.stringify(L)):localStorage.removeItem(KEY)}catch(e){}};
const left=t=>t.end?t.end-now():t.left,run=t=>!!t.end&&!t.done,mm=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=s/3600|0,m=(s/60|0)%60,p=x=>String(x).padStart(2,'0');return h?`${h}:${p(m)}:${p(s%60)}`:`${m}:${p(s%60)}`},say=s=>{const h=s/3600|0,m=(s%3600)/60|0,x=s%60;return[h&&`${h} год`,m&&`${m} хв`,x&&`${x} с`].filter(Boolean).join(' ')};
const IC={play:'<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14M16 5v14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'},ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
function paint(){const B=$('tmr');if(!B)return;const off=O.filter(o=>!L.some(t=>t.k===o.k)),f=document.activeElement,fk=B.contains(f)?[f.dataset.tm,f.dataset.i]:null;
 B.innerHTML=L.map(t=>`<div class="tr${t.done?' end':t.end?'':' off'}"><span class="tl"><b>${t.done?'Час вийшов':esc(t.n)}</b><small>${esc(t.done?t.n+(t.w?', '+t.w.charAt(0).toLowerCase()+t.w.slice(1):''):t.w||'')}</small></span>${t.done?'':`<time data-t="${t.id}">${mm(left(t))}</time>`}<button data-tm="add" data-i="${t.id}" aria-label="Додати хвилину: ${esc(t.n)}">+1</button>${t.done?'':`<button data-tm="hold" data-i="${t.id}" aria-label="${t.end?'Пауза':'Далі'}: ${esc(t.n)}">${ic(t.end?'pause':'play')}</button>`}<button data-tm="del" data-i="${t.id}" aria-label="${t.done?'Закрити':'Скинути'}: ${esc(t.n)}">${ic('x')}</button></div>`).join('')
  +off.map((o,i)=>`<button class="to" data-tm="go" data-i="${O.indexOf(o)}" aria-label="Таймер ${say(o.s)}: ${esc(o.n)}">${ic('play')}<b>${esc(o.n)}</b><time>${mm(o.s*1000)}</time></button>`).join('');
 B.hidden=!B.innerHTML;B.classList.toggle('no',!L.length);if(fk)B.querySelector(`[data-tm="${fk[0]}"][data-i="${fk[1]}"]`)?.focus({preventScroll:true});fit();tick()}
/* смуга не закриває ні кнопок, ні поля: екран над нею стає на стільки ж нижчим */
function fit(){const B=$('tmr'),h=B.hidden?0:B.offsetHeight||L.length*56,v=h+'px';if(document.documentElement.style.getPropertyValue('--tm')!==v){document.documentElement.style.setProperty('--tm',v);hog()?.place?.()}}
let iv=0,to=0;function tick(){clearInterval(iv);clearTimeout(to);iv=0;const a=L.filter(run);if(!a.length)return;to=setTimeout(check,Math.max(50,Math.min(...a.map(left))+30));if(!document.hidden)iv=setInterval(()=>{L.forEach(t=>{if(run(t)){const e=document.querySelector(`#tmr time[data-t="${t.id}"]`),x=mm(left(t));if(e&&e.textContent!==x)e.textContent=x}});if(L.some(t=>run(t)&&left(t)<=0))check()},250)}
/* ---------- кінець ---------- */
function check(){const e=L.filter(t=>run(t)&&left(t)<=0);if(!e.length){tick();return}const late=Math.min(...e.map(t=>now()-t.end));e.forEach(t=>{t.done=1});save();paint();lock();
 if(document.hidden){note();ringOn=1;return}if(late<6e5)ring();try{hog()?.api?.me.cheer?.()}catch(x){}}
/* сторінка ще жива у тлі: показую сповіщення сам; серверне потім лише замінить його */
function note(){try{if(window.Notification?.permission==='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification('Таймер закінчився',{body:'Торкнись, щоб відкрити.',icon:'icons/icon-192.png',badge:'icons/badge-96.png',tag:'y4-t',renotify:true,requireInteraction:true,vibrate:[400,200,400,200,700],lang:'uk',data:{go:'./'}}),()=>{})}catch(e){}}
let ac=null,rt=0,ringOn=0;const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume?.()?.catch?.(()=>{})}catch(e){ac=null}};
const beep=()=>{if(!ac)return;try{const t=ac.currentTime+.03;[[0,880],[.17,1175],[.34,1568]].forEach(([d,f])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.5,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+.32);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+.34)})}catch(e){}};
function ring(){stop();ringOn=1;wake();let n=0;const f=()=>{beep();try{navigator.vibrate?.([350,150,350])}catch(e){}if(++n<16)rt=setTimeout(f,1700);else ringOn=0};f()}
/* дзвінок замовкає від будь-якого дотику */
function stop(){clearTimeout(rt);ringOn=0;try{navigator.vibrate?.(0)}catch(e){}}
/* ---------- екран і сервер ---------- */
let wl=null;/* старіший скрипт будити не вміє: тоді просто не гашу екран */
const can=()=>!!window.YIZHA?.info?.()?.timers,pushOn=()=>can()&&!!window.Y4_PUSH?.is?.();
async function lock(){const need=!document.hidden&&L.some(t=>run(t)&&left(t)<45*6e4)&&(!pushOn()||document.body.classList.contains('rec'));if(!need){const w=wl;wl=null;w?.release?.().catch?.(()=>{});return}if(wl)return;try{const w=await navigator.wakeLock.request('screen');wl=w;w.addEventListener('release',()=>{if(wl===w)wl=null})}catch(e){}}
let sent=false;function hand(){const a=document.hidden&&pushOn()?L.filter(run).map(t=>({id:t.id,t:t.end})):[];if(!a.length&&!sent)return;sent=!!a.length;window.YIZHA?.later?.({do:'timers',list:a})}
document.addEventListener('visibilitychange',()=>{hand();if(document.hidden){tick();return}const r=ringOn;check();paint();lock();const t=L.filter(x=>x.done).map(x=>now()-x.end);if(r&&t.length&&Math.min(...t)<12e4)ring();else if(r)ringOn=0;navigator.serviceWorker?.ready?.then(g=>g.getNotifications?.({tag:'y4-t'})).then(l=>l?.forEach(x=>x.close()),()=>{})});
/* ---------- дотики ---------- */
const id=()=>now().toString(36)+Math.random().toString(36).slice(2,6);
function go(o){L.push({id:id(),k:o.k,n:o.n,w:o.w||'',d:o.s*1000,end:now()+o.s*1000});wake();save();paint();lock();
 if(!told&&can()&&window.Y4_PUSH?.need?.()){told=1;try{if(localStorage.getItem('y4-th'))return;localStorage.setItem('y4-th','1')}catch(e){}window.tell?.('Увімкни сповіщення, щоб почути таймер із погаслим екраном.',false,null,['Увімкнути',()=>window.Y4_PUSH.on()])}}
document.addEventListener('pointerdown',()=>{if(ringOn)stop()},{capture:true,passive:true});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-tm]');if(!b)return;const a=b.dataset.tm;if(a==='go'){const o=O[+b.dataset.i];if(o)go(o);return}const t=L.find(x=>x.id===b.dataset.i);if(!t)return;wake();
 if(a==='add'){if(t.done){delete t.done;t.end=now()+6e4}else if(t.end)t.end+=6e4;else t.left+=6e4}
 else if(a==='hold'){if(t.end){t.left=Math.max(0,left(t));t.end=0}else{t.end=now()+t.left;t.left=0}}
 else if(a==='del'){const was={...t};L=L.filter(x=>x!==t);if(!was.done)window.tell?.('Таймер скинуто.',false,()=>{L.push(was);save();paint();lock()})}
 save();paint();lock()});
/* крок рецепта на екрані: які таймери запропонувати */
function offer(list,w,key){const n=(list||[]).flatMap(([txt,lab])=>times(txt).map(x=>({...x,n:lab||x.n}))).slice(0,3).map(x=>({...x,w,k:`${key}|${x.n}|${x.s}`}));if(JSON.stringify(n)===JSON.stringify(O)){lock();return}O=n;paint();lock()}
addEventListener('y4-login',()=>{L=[];stop();save();paint()});addEventListener('resize',()=>fit());
const start=()=>{check();paint();lock()};if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else setTimeout(start,0);
return{times,offer,start,mm,get list(){return L},get offers(){return O},ringing:()=>!!ringOn}})();
