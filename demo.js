/* ПРИКЛАД. Усе тут вигадане: працює, лише доки немає адреси сервера. Нічого не зберігається й нікуди не йде. */
{
const H=36e5,T=Date.now(),day=t=>new Date(t-4*H).toLocaleDateString('sv-SE',{timeZone:'Europe/Kiev'}),N={cous:'кускус',turkey:'індичка',pumpkin:'гарбуз',zucch:'кабачок',pear:'груша',yog:'йогурт без цукру',egg:'яйця',carrot:'морква',tomato:'помідори',semol:'манка',bread:'хліб',milk:'нежирне молоко'};
const h=(id,q,u)=>[id,{n:N[id],have:true,...(q?{am:{q,u,full:q}}:{})}],l=(id,ago,meal,foods,feel,sym=[],blame=[])=>[id,{at:T-ago*H,day:day(T-ago*H),...(meal?{meal}:{}),foods:foods.map(f=>({id:f,n:N[f]})),feel,sym,blame}];
const S={home:Object.fromEntries([h('cous',400,'г'),h('turkey',600,'г'),h('pumpkin'),h('zucch',2,'шт'),h('pear',3,'шт'),h('yog',2,'шт'),h('egg',8,'шт'),h('carrot',4,'шт'),h('bread',1,'буханка'),h('milk',1,'л'),['semol',{n:N.semol,have:false,buy:true}]]),
 log:Object.fromEntries([l('p1',28,'l',['cous','turkey'],'ok'),l('p2',23,'d',['tomato','bread'],'meh',['печія'],['tomato']),l('p3',50,'l',['pumpkin','turkey'],'ok'),l('p4',74,'b',['semol','pear'],'ok')]),app:{level:{v:0}}};
const evs=[];window.YIZHA_DEMO=async(what,q)=>{if(what==='boot')return{state:S,prefs:{after:true,lunch:false,dinner:false},vapid:'',push:false,ai:'',hear:false,devices:1};
 if(what==='tool'){if(q.tool==='list_events')return{payload:{events:evs}};evs.push({id:'d'+evs.length,summary:q.args.summary,created:new Date().toISOString(),start:{},end:{}});return{payload:evs.at(-1)}}
 throw Object.assign(new Error('demo'),{code:'unavailable'})};
}
