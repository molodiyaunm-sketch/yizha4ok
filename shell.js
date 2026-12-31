/* ВХІД, НАЛАШТУВАННЯ, СПОВІЩЕННЯ. Малюється в тому самому стилі, що й екрани. */
{
const $=i=>document.getElementById(i),Y=window.YIZHA,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),mem=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const home=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,can='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const zof=u=>{const z=new URL(u,location.href).searchParams.get('z');return z==='after'||z==='eat'?z:''};window.Y4_GO=zof(location.href);if(location.search)history.replaceState(null,'',location.pathname+location.hash);
let reg=null,install=null,busy=false,note='',net=true;
if('serviceWorker'in navigator&&!Y.demo){navigator.serviceWorker.register('sw.js').then(r=>{reg=r},()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(typeof e.data?.go==='string'){const z=zof(e.data.go);if(z){if(D.open)D.close();dispatchEvent(new CustomEvent('y4-go',{detail:z}))}}})}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;paint()});addEventListener('appinstalled',()=>{install=null;paint()});

/* ---------- вхід ---------- */
const gate=$('gate');let step='load',err='';
function door(){gate.hidden=step==='in'||step==='load'&&!slow;$('app').inert=step!=='in';if(gate.hidden)return;const e=err?`<p class="er" role="alert">${esc(err)}</p>`:'',b=(t,w)=>busy?w:t,off=busy?' disabled':'';
 $('gatef').innerHTML=step==='load'?'<h2>Відкриваю…</h2>':step==='net'?`<h2>Немає звʼязку</h2><p>${esc(err)}</p><button class="go wide" data-g="again">Спробувати ще раз</button>`
  :step==='ask'?`<h2>Вхід</h2><p>Надішлю код на твою пошту. Адресу я знаю.</p>${e}<button class="go wide" data-g="send"${off}>${b('Надіслати код','Надсилаю…')}</button>`
  :`<h2>Код із пошти</h2><p>Шість цифр, діє 10 хвилин.</p><form id="gform"><input class="in" id="gc" inputmode="numeric" autocomplete="one-time-code" maxlength="7" aria-label="Код"${off}>${e}<button class="go wide"${off}>${b('Увійти','Входжу…')}</button></form><button class="x" data-g="send"${off}>Надіслати інший код</button>`;$('gc')?.focus()}
let slow=false;setTimeout(()=>{slow=true;if(step==='load')door()},500);
const nm=()=>`${Y.phone?'iPhone':/Android/.test(navigator.userAgent)?'Android':'Компʼютер'}${home()?', застосунок':', браузер'}`;
async function run(f,next){busy=true;err='';door();try{await f();step=next}catch(e){err=e.code==='network'?'Немає звʼязку. Перевір інтернет і спробуй ще раз.':e.message&&/[а-яіїє]/i.test(e.message)?e.message:'Не вийшло. Спробуй ще раз.'}busy=false;door();if(step==='in')after()}
async function begin(){if(!Y.has()){step='ask';door();return}step='load';door();try{await Y.enter();step='in';door();after()}catch(e){if(e.code==='needs_reauth'){step='ask';err=''}else{step='net';err='Перевір інтернет. Після першого входу застосунок відкривається й без нього.'}door()}}
gate.addEventListener('click',e=>{const g=e.target.closest('[data-g]')?.dataset.g;if(busy||!g)return;if(g==='again')begin();else run(()=>Y.code(),'code')});
gate.addEventListener('submit',e=>{e.preventDefault();const c=$('gc').value.replace(/\D/g,'');if(busy)return;if(c.length===6)run(()=>Y.login(c,nm()),'in');else{err='Потрібні шість цифр.';door()}});
addEventListener('y4-login',()=>{if(step==='in'){if(D.open)D.close();if($('dlg').open)$('dlg').close();step='ask';err='Вхід більше не діє, увійди ще раз.';door()}});
addEventListener('y4-net',e=>{net=e.detail.ok;paint()});addEventListener('y4-able',()=>{if(!$('dlg').open&&!D.open&&!$('cq').value)location.reload()});

/* ---------- сповіщення ---------- */
const b64=s=>Uint8Array.from(atob((s+'==='.slice((s.length+3)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),perm=()=>can?Notification.permission:'none',on=()=>perm()==='granted'&&!!Y.info()?.push;
async function subscribe(){const r=reg||await navigator.serviceWorker.ready,key=b64(Y.info().vapid);let s=await r.pushManager.getSubscription();
 if(s){const k=new Uint8Array(s.options?.applicationServerKey||0);if(k.length!==key.length||k.some((x,i)=>x!==key[i])){await s.unsubscribe();s=null}}
 s=s||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});await Y.call('push_on',{endpoint:s.endpoint});Y.info().push=true}
/* дозвіл питаю прямо з дотику: інакше iPhone відмовляє */
window.Y4_PUSH={is:on,need:()=>step==='in'&&!Y.demo&&can&&perm()==='default'&&!Y.phone,on:()=>turnOn().then(()=>{if(!on()){const n=note;openSet();word(n)}})};
async function turnOn(){if(Y.demo){note='У прикладі сповіщень немає.';paint();return}
 let p;try{p=await Notification.requestPermission()}catch(e){p='denied'}note=p==='granted'?'Вмикаю…':'Телефон не дозволив. Увімкни сповіщення для ЇЖА4ОК у налаштуваннях телефона.';paint();if(p!=='granted')return;
 try{await subscribe();await Y.call('push_test');note='Увімкнено. Зараз прийде пробне.'}catch(e){note=on()?'Увімкнено, але пробне не пішло.':'Не вийшло ввімкнути. Спробуй ще раз.'}hint();paint()}
function after(){hint();if(!Y.demo&&perm()==='granted')subscribe().then(hint,()=>{})}
/* один тихий рядок, доки сповіщення не ввімкнено */
function hint(){const h=$('hint'),need=step==='in'&&!Y.demo&&!mem('y4-hint')&&!on()&&(can||Y.phone),inst=Y.phone&&!home();h.hidden=!need;if(need)h.innerHTML=`<button class="row" data-sh="${inst?'open':'push'}"><span>${inst?'Додати на початковий екран':'Нагадувати про живіт'}</span><em>${inst?'':'увімкнути'}</em></button><button class="hx" data-sh="nohint" aria-label="Не показувати">×</button>`}

/* ---------- налаштування ---------- */
const D=$('set'),row=(k,t)=>`<label class="sw"><span>${t}</span><input type="checkbox" role="switch" data-p="${k}"${Y.info()?.prefs?.[k]?' checked':''}></label>`;let more='';
/* ключі Cloudflare: живуть у полях, доки відкрите це вікно, і йдуть лише на твій сервер. Тип «text» зі сховачем, щоб браузер не пропонував зберегти їх як пароль */
let kn='',kbad='',swap=false,seen='';const KE={cf_account:['Account ID має 32 знаки, лише цифри й літери від a до f. Скопіюй його ще раз.','ka'],cf_token:['Cloudflare не впізнав токен. Скопіюй його ще раз або створи новий.','kt'],cf_match:['Токен справжній, але не від цього акаунта або без дозволу Workers AI. Перевір Account ID або створи токен саме на сторінці Workers AI.','kt'],rate_limited:['Забагато спроб за день. Спробуй завтра.',''],network:['Немає звʼязку. Нічого не збережено, спробуй ще раз.','']};
const kin=(i,l,x)=>`<label class="kl" for="${i}">${l}</label><input class="in" id="${i}" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore ${x}${kbad===i?' aria-invalid="true"':''}>`;
const keysHtml=()=>{const on=Y.info()?.see,st=kn?`<p role="status"${kbad?' class="er"':''}><b>${esc(kn)}</b></p>`:'';if(Y.demo||on&&on!=='Cloudflare')return'';
 return`<h3 id="kh" tabindex="-1">Фото їжі</h3>${on&&!swap?`<p>Підʼєднано. Cloudflare бачить лише фото.</p>${st}<button class="alt wide" data-sh="keysnew">Замінити ключі</button><button class="alt wide" style="margin-top:10px" data-sh="keysoff">Прибрати ключі</button>`
  :`<p>Встав два ключі з Cloudflare, і я бачитиму їжу на фото.</p><a class="alt wide" href="https://dash.cloudflare.com/?to=/:account/ai/workers-ai" target="_blank" rel="noopener noreferrer">Відкрити Cloudflare</a>${kin('ka','Account ID','maxlength="80"')}${kin('kt','Токен','maxlength="300"').replace('class="in"','class="in hid"')}<button class="go wide" data-sh="keysgo"${kbusy?' disabled':''}>${kbusy?'Перевіряю…':'Підʼєднати'}</button>${st}<p class="sub">Ключі лягають у твій Google. Показати їх назад не можна, лише замінити.</p>`}`};
let kbusy=false;async function keysGo(){const f=i=>$(i).value.replace(/\s/g,''),a=f('ka'),t=$('kt').value.trim().replace(/^Bearer\s+/i,'').replace(/\s/g,'');kbad='';
 const hx=/^[0-9a-f]{32}$/i;if(!a&&!t){kn='Встав обидва ключі.';kbad='ka';paint();return}if(!hx.test(a)&&hx.test(t)){kn='Схоже, поля переплутано: Account ID стоїть у полі токена.';kbad='kt';paint();return}if(!hx.test(a)){kn=KE.cf_account[0];kbad='ka';paint();return}if(!/^[\w-]{30,200}$/.test(t)){kn=t?'Токен скопіювався не повністю. Скопіюй його ще раз.':'Встав ще токен.';kbad='kt';paint();return}
 kbusy=true;kn='';paint();try{const r=await Y.call('keys',{account:a,token:t},6e4);Y.able(r.see);swap=false;wipe();kn=r.checked==='ok'?'Cloudflare прийняв ключі. Закрий налаштування й спробуй фото.':r.checked==='limit'?'Ключі правильні, але безкоштовний ліміт на сьогодні вичерпано. Спробуй фото завтра.':'Ключі зберіг, але Cloudflare зараз не відповів. Спробуй фото трохи згодом.'}catch(e){const m=KE[e.code]||['Не вийшло. Спробуй ще раз.',''];kn=m[0];kbad=m[1]}kbusy=false;paint();$('kh')?.scrollIntoView?.({block:'nearest'})}
async function keysOff(){kn='Прибираю…';paint();try{const r=await Y.call('keys_off');Y.able(r.see);kn='Ключі прибрано, фото вимкнено.'}catch(e){kn=e.code==='network'?KE.network[0].replace('Нічого не збережено','Нічого не змінилось'):'Не вийшло. Спробуй ще раз.'}paint()}
const wipe=()=>['ka','kt'].forEach(i=>{if($(i))$(i).value=''});
function paint(){if(!D.open)return;const y=D.scrollTop,n=Y.left(),kv=['ka','kt'].map(i=>$(i)?.value||''),kf=document.activeElement?.id;D.innerHTML=`<h2 id="seth" tabindex="-1">Налаштування</h2>${Y.demo?'<p>Зараз усе вигадане: сервера ще немає.</p>':!net||n?`<p role="status">${net?'Зберігаю зміни…':n?`Без звʼязку. Не дійшло змін: ${n}. Надішлю, щойно зʼявиться інтернет.`:'Без звʼязку. Працюю з тим, що є на телефоні.'}</p>`:''}
 <h3>Сповіщення</h3>${Y.phone&&!home()?'<p>На iPhone вони працюють лише в застосунку з початкового екрана. У Safari торкнись «Поділитися», потім «На початковий екран», і відкрий ЇЖА4ОК звідти.</p>':!can&&!Y.demo?'<p>Цей браузер сповіщень не вміє.</p>'
  :on()?`${row('after','Через дві години після їжі')}${row('lunch','О 13:00, якщо обіду ще не було')}${row('dinner','О 18:00, якщо вечері ще не було')}<p class="sub">З 22:00 до 9:00 мовчу. Про їжу й живіт на екрані блокування не пишу.</p><button class="alt wide" data-sh="test">Надіслати пробне</button>`
  :'<p>Через дві години після їжі спитаю, як ти. Про їжу й живіт на екрані блокування не пишу.</p><button class="go wide" data-sh="push">Увімкнути</button>'}${note?`<p role="status"><b>${esc(note)}</b></p>`:''}
 ${keysHtml()}
 ${install?'<h3>На екран телефона</h3><button class="alt wide" data-sh="install">Встановити</button>':''}
 ${Y.demo?'':`<h3>Мої записи</h3><p class="sub">Живуть у твоєму Google, копія на цьому телефоні.</p>${more==='bring'?`<textarea class="in" id="bt" placeholder="Встав записи сюди" style="margin-top:12px"></textarea><label class="alt wide">Вибрати файл<input type="file" id="bfl" accept=".json,application/json,text/plain"></label><button class="go wide" data-sh="bringgo">Перенести</button>`:`<button class="alt wide" data-sh="copy">Скопіювати всі записи</button><button class="alt wide" style="margin-top:10px" data-sh="bring">Перенести записи сюди</button>`}
 <h3>Вхід</h3><button class="alt wide" data-sh="out">Вийти на цьому пристрої</button>${Y.info()?.devices>1?`<button class="alt wide" style="margin-top:10px" data-sh="outall">Вийти на всіх пристроях, їх ${Y.info().devices}</button>`:''}`}<button class="x" data-sh="close">Закрити</button>`;['ka','kt'].forEach((i,k)=>{if($(i)){$(i).value=kv[k];if(kf===i)$(i).focus()}});D.scrollTop=y}
const openSet=()=>{note='';more='';kn='';kbad='';swap=false;seen=Y.info()?.see||'';if(!D.open)D.showModal();paint();$('seth').focus()},word=t=>{note=t;paint()};
const leave=all=>{word('Виходжу…');Y.out(all).catch(e=>word(e.code==='network'?'Без звʼязку вийти не можна: незбережене пропало б.':'Не вийшло. Спробуй ще раз.'))};
async function bring(text){word('Переношу…');try{const r=await Y.bring(text);more='';word(r.added?`Перенесено записів: ${r.added}.`:'Усе це тут уже є.')}catch(e){word(e.code==='network'?'Немає звʼязку. Спробуй ще раз.':e.message&&/[а-яіїє]/i.test(e.message)?e.message:'Не вийшло перенести. Нічого не змінилось.')}}
document.addEventListener('click',e=>{if(e.target===D){D.close();return}const b=e.target.closest('[data-sh]');if(!b)return;const s=b.dataset.sh;
 if(s==='keys'){$('dlg').close();openSet();$('kh')?.scrollIntoView?.();$('ka')?.focus()}else if(s==='keysgo')keysGo();else if(s==='keysoff')keysOff();else if(s==='keysnew'){swap=true;kn='';paint();$('ka').focus()}
 else if(s==='open')openSet();else if(s==='close')D.close();else if(s==='push')turnOn().then(()=>{if(!D.open&&!on()){const n=note;openSet();word(n)}});
 else if(s==='nohint'){mem('y4-hint','1');hint()}
 else if(s==='test'){word('Надсилаю…');Y.call('push_test').then(()=>word('Надіслано. Якщо не прийшло, перевір сповіщення в налаштуваннях телефона.'),()=>word('Не надіслалось. Спробуй ще раз.'))}
 else if(s==='install'){const i=install;install=null;i.prompt();paint()}
 else if(s==='copy')navigator.clipboard.writeText(Y.copy()).then(()=>word('Скопійовано. Це твої особисті записи, тримай їх у себе.'),()=>word('Не скопіювалось. Спробуй ще раз.'));
 else if(s==='bring'){more='bring';word('')}else if(s==='bringgo'){const t=$('bt').value;if(t.trim())bring(t);else word('Встав записи або вибери файл.')}
 else if(s==='out')leave();else if(s==='outall')leave(true)});
/* закрив налаштування: ключі зникають із полів, а кнопка фото оживає */
D.addEventListener('close',()=>{wipe();D.innerHTML='';if((Y.info()?.see||'')!==seen&&!$('cq').value)location.reload()});
D.addEventListener('change',e=>{if(e.target.id==='bfl'){e.target.files[0]?.text().then(bring);return}const k=e.target.dataset.p;if(!k)return;const v=e.target.checked;Y.info().prefs[k]=v;Y.call('prefs',{[k]:v}).then(r=>{Y.info().prefs=r.prefs;paint()},()=>{Y.info().prefs[k]=!v;word('Не збереглось. Спробуй ще раз.')})});

/* нова версія підхоплюється сама: питаю сторінку, коли застосунок відкрили або повернулись до нього */
const V=x=>(x.match(/shell\.js\?v=(\w+)/)||[])[1],mine=V(document.documentElement.innerHTML);let looked=0;
async function fresh(){if(!mine||document.hidden||Date.now()-looked<3e5)return;looked=Date.now();
 try{const v=V(await(await fetch('./index.html',{cache:'no-cache'})).text());if(!v||v===mine||mem('y4-v')===v)return;await reg?.update();
  if(document.querySelector('dialog[open]')||$('cq').value||$('hq').value||$('eq').value||$('bq').value||Y.left()){looked=0;return}mem('y4-v',v);location.reload()}catch(e){}}
document.addEventListener('visibilitychange',fresh);door();begin();setTimeout(fresh,4000);
}
