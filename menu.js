/* МЕНЮ ЗАКЛАДУ. Дістає страви з ціною й фото зі сторінки меню або з тексту.
   Сторінка для застосунку лише дані: код із неї не виконується, фото беру тільки за https, усі назви показую як звичайний текст. */
const MENU=(()=>{
const txt=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/[`´]/g,'ʼ').replace(/\s+/g,' ').trim();
const num=v=>typeof v==='number'?v:typeof v==='string'&&/^\s*\d[\d\s\u00a0]*(?:[.,]\d{1,2})?\s*(?:₴|грн\.?|uah)?\s*$/i.test(v)?+v.replace(/[^\d.,]/g,'').replace(',','.'):NaN;
const name=v=>typeof v==='string'?txt(v):v&&typeof v==='object'?txt([v.uk,v.ua,v.en,v.name].find(x=>typeof x==='string')||''):'';
function pic(v,base,d=0){if(!v||d>3)return'';if(Array.isArray(v))return pic(v[0],base,d+1);if(typeof v==='object')return pic(v.medium||v.url||v.src||v.contentUrl||v.big||v.thumbnail,base,d+1);if(typeof v!=='string')return'';try{const u=new URL(v,base);return u.protocol==='https:'&&!u.username&&u.href.length<600?u.href:''}catch(e){return''}}
const cost=v=>{for(const x of [v.price,v.cost,v.offers?.price,v.offers?.[0]?.price,v.prices?.[0]?.price,v.prices?.[0],v.price?.amount,v.price?.value]){const n=num(x);if(n>0&&n<1e7)return n}return 0};
/* будь-які вбудовані дані: шукаю речі, у яких є назва й ціна */
function walk(root,base){const out=[],cat={};let n=0;const go=(v,up,d)=>{if(!v||typeof v!=='object'||d>16||++n>90000)return;if(Array.isArray(v)){v.forEach(x=>go(x,up,d+1));return}
  const t=name(v.name??v.title),p=t?cost(v):0,id=v._id??v.id;if(t&&!p&&id!==undefined&&typeof id!=='object')cat[id]=t;
  if(p&&t.length>1&&t.length<140&&/[а-яіїєґa-z]/i.test(t)){if(v.available===false||v.alcohol>0)return;const w=/^\d+([.,]\d+)?$/.test(String(v.weight||''))&&+v.weight?`${v.weight} ${/^m|мл/i.test(v.weightType||v.weightUnit||'')?'мл':'г'}`:'';out.push({n:t,p,d:txt(v.description??v.desc??v.ingredients??'').slice(0,400),c:name(v.categoryName)||(typeof v.category==='object'?name(v.category):'')||up,cid:typeof v.category==='object'?'':v.category??v.categoryId??'',img:pic(v.photo||v.image||v.images||v.media||v.picture||v.img,base),kg:v.isWeight===true,w});return}
  Object.keys(v).forEach(k=>{if(!/settings|contacts|slider|banner|translation/i.test(k))go(v[k],t||up,d+1)})};go(root,'',0);out.forEach(x=>{if(!x.c||cat[x.cid])x.c=cat[x.cid]||x.c});return out}
/* сторінка без таких даних: шукаю ціни в гривнях і назву поруч */
const PR=/(\d[\d\s\u00a0]{0,6}(?:[.,]\d\d)?)\s*(?:₴|грн|uah)/i;
function seen(D,base){const out=[],w=D.createTreeWalker(D.body||D,4),used=new Set();let x;while((x=w.nextNode())&&out.length<400){const m=x.data.match(PR);if(!m)continue;let e=x.parentElement;for(let i=0;i<6&&e&&!(txt(e.textContent).replace(PR,'').match(/[а-яіїєґa-z]/gi)?.length>3);i++)e=e.parentElement;if(!e||used.has(e))continue;const all=txt(e.textContent);if(all.length>600||(all.match(new RegExp(PR.source,'gi'))||[]).length>2)continue;used.add(e);let box=e;for(let i=0;i<3&&!box.querySelector('img')&&box.parentElement&&txt(box.parentElement.textContent).length<600;i++)box=box.parentElement;
  const h=e.querySelector('h1,h2,h3,h4,h5,h6,b,strong,[class*=name],[class*=title]'),n=txt(h?.textContent||[...e.childNodes].map(z=>txt(z.textContent)).find(z=>z&&!PR.test(z)&&/[а-яіїєґa-z]{3}/i.test(z))||all.replace(PR,'')).replace(PR,'').trim();if(n.length<3||n.length>140)continue;
  const im=box.querySelector('img');out.push({n,p:num(m[1]),d:all.replace(n,'').replace(PR,'').trim().slice(0,400),c:'',img:pic(im?.getAttribute('data-src')||im?.getAttribute('src'),base),w:''})}return out}
/* копійки замість гривень, повтори, вага */
function tidy(l){l=l.filter(x=>x.n&&x.p>0).slice(0,600);const s=l.map(x=>x.p).sort((a,b)=>a-b);if(s.length&&s[s.length>>1]>=3000&&s.every(p=>p%100===0))l.forEach(x=>{x.p/=100});const m=new Map(),pop=/популярн|новинк|хіт|popular|топ/i;
 l.forEach(x=>{const k=low1(x.n)+x.p,o=m.get(k);if(o){if(pop.test(o.c)&&x.c)o.c=x.c;o.img=o.img||x.img;o.d=o.d||x.d;return}m.set(k,x)});
 return[...m.values()].map(x=>{const t=x.n+' '+x.d,kg=x.kg||/ціна\s+(?:вказана\s+)?за\s*100\s*г/i.test(t),y=x.d.match(/вихід(?: страви)?\s*:?\s*(\d{2,4}\s*(?:г|мл))/i),b=t.match(/(?:вага(?! страва)|замовлення)[^\d]{0,14}(\d{3,4})\s*г/i);return{...x,kg,w:kg?'':x.w||y?.[1]||'',min:kg&&b?+b[1]:0,n:kg?x.n.replace(/\s*100\s*г\.?$/i,''):x.n}})}
const low1=s=>s.toLowerCase();
function read(html,base){const D=new DOMParser().parseFromString(String(html),'text/html'),J=[];D.querySelectorAll('script[type*=json],script#__NEXT_DATA__').forEach(s=>{try{J.push(JSON.parse(s.textContent))}catch(e){}});
 let l=J.flatMap(j=>walk(j,base));if(l.length<3)l=seen(D,base);
 const g=s=>D.querySelector(s)?.getAttribute('content');let h='';J.forEach(j=>{h=h||name(j?.shopName)||name(j?.props?.app?.place?.name)});h=h||txt(g('meta[property="og:site_name"]')||D.title).split(/\s[-–|·]\s/)[0];return{h:h.slice(0,40),l:tidy(l)}}
/* скопійований текст: у рядку назва й ціна, опис окремо під нею */
function text(t){const l=[];let c='';String(t).split(/\n|;\s/).map(x=>txt(x)).filter(Boolean).forEach(x=>{const m=x.match(/^(.{3,120}?)[\s.…,:–—-]*?(\d{2,5}(?:[.,]\d\d)?)\s*(?:₴|грн\.?|гривень|uah)?\s*(?:\/\s*100\s*г)?\.?$/i);if(m&&/[а-яіїєґa-z]{3}/i.test(m[1])&&!/\d\s*$/.test(m[1])&&!/^(?:вихід|вага|тел)/i.test(m[1]))l.push({n:m[1].trim(),p:num(m[2]),d:'',c,img:'',w:'',kg:/\/\s*100\s*г/.test(x)});else if(/^\d{2,5}\s*(?:₴|грн\.?)$/i.test(x)&&l.hold){l.push({n:l.hold,p:num(x.replace(/\D+$/,'')),d:'',c,img:'',w:''})}else if(l.length&&x.length>25)l.at(-1).d=(l.at(-1).d+' '+x).trim().slice(0,400);l.hold=x.length<90&&/[а-яіїєґ]{3}/i.test(x)&&!/\d$/.test(x)?x:''});
 return l.length>2?{h:'Меню',l:tidy(l)}:null}
/* адреса з його повідомлення */
function link(t){const m=String(t).match(/https?:\/\/[^\s<>"«»]+|(?<![\w@.])(?:[a-z0-9-]+\.)+[a-z]{2,12}\/[^\s<>"«»]+/i);if(!m)return'';try{const u=new URL(/^https?:/i.test(m[0])?m[0].replace(/[),.!?]+$/,''):'https://'+m[0].replace(/[),.!?]+$/,''));if(u.port||u.username||!/\.[a-z][a-z0-9-]+$/i.test(u.hostname))return'';u.protocol='https:';u.hash='';return u.href}catch(e){return''}}
const foe=u=>{try{const h=new URL(u).hostname;return/\.(?:ru|su|xn--p1ai)$/.test(h)||/(?:^|\.)(?:yandex\.[a-z.]+|vk\.com)$/.test(h)}catch(e){return true}};
return{read,text,link,foe,tidy}})();
