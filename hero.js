/* ЇЖАЧОК, ЩО ЖИВЕ. Основа: нерухомий кадр його відео (kino/), три сцени з нього ж починаються й закінчуються рівно цим кадром, решту
   рухаю кодом. Без сцен або з «менше руху» лишається попередній їжачок (hero-data.js). Одна картинка, зсуви рахує відеокарта: груди, голова, ніс і вуса, голки, кожне вухо, кожен окуляр окремо.
   Настрій це числа HM, між ними все переходить плавно. Поверх настрою дії (mind нижче): погляд, поворот, кліпання, нюхання, голки,
   дотик, текст, відповідь. Обирає їх випадок, однакові поспіль не йдуть, між ними спокій. Без спалахів. */
const HM={ // light світло прицілів, fL fR звуження кілець, aL aR заслінка, spin оберт, scan смуга, drop голова нижче, dim темрява, br темп і br2 глибина дихання, look як сильно роззирається
 hi:{light:1,fL:1,fR:1,aL:1,aR:1,spin:.05,scan:0,drop:0,dim:1,br:1.45,br2:1.15,look:1},listen:{light:1.14,fL:.8,fR:.84,aL:1,aR:1,spin:.1,scan:0,drop:-3,dim:1,br:1.45,br2:1,look:.8},
 think:{light:1.12,fL:.88,fR:.9,aL:1,aR:1,spin:1.5,scan:1,drop:0,dim:.97,br:1.6,br2:1,look:.8},ok:{light:1.3,fL:1,fR:1,aL:1,aR:1,spin:.04,scan:0,drop:0,dim:1.04,br:1.3,br2:1.2,look:.85},
 meh:{light:1,fL:1,fR:.6,aL:1,aR:.56,spin:.04,scan:0,drop:3,dim:.97,br:1.4,br2:1.1,look:.7},no:{light:.55,fL:.9,fR:.9,aL:.86,aR:.86,spin:.02,scan:0,drop:14,dim:.86,br:1.15,br2:1.2,look:.6},
 ask:{light:1.1,fL:.9,fR:1.04,aL:1,aR:1,spin:.06,scan:0,drop:0,dim:1,br:1.4,br2:1.15,look:.9},
 night:{light:.95,fL:.96,fR:.97,aL:.92,aR:.92,spin:.03,scan:0,drop:8,dim:.92,br:1.2,br2:1.5,look:1},sleep:{light:.2,fL:.8,fR:.8,aL:.34,aR:.34,spin:0,scan:0,drop:26,dim:.72,br:.75,br2:2.3,look:0}};
const HVS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',HFS=kino=>`precision highp float;varying vec2 v;uniform sampler2D B,M,R,F;uniform float fa,xe;uniform vec4 V;uniform float T,br,bs,drop,roll,light,dim,scan,tw,qk,bz,ln,sw,led;uniform vec2 ek;uniform vec2 par,f,ap,ang,oL,oR;
vec2 uv(vec2 p){return ${kino?'(p*.6683+vec2(29.,134.))/vec2(768.,1040.)':'p/vec2(1024.,1536.)'};}
vec3 m1(vec2 p){vec2 u=clamp(uv(p),.003,.997);return texture2D(M,vec2(u.x,u.y*.5)).rgb;}vec3 m2(vec2 p){vec2 u=clamp(uv(p),.003,.997);return texture2D(M,vec2(u.x,.5+u.y*.5)).rgb;}
vec2 shift(vec2 p){vec3 a=m1(p),b=m2(p);vec2 y=(p-vec2(530.,680.))/vec2(440.,470.);float dp=min(a.r,.5);dp=max(.24,dp+(a.r-dp)*max(0.,1.-y.x*y.x));vec2 d=par*(dp-.45);
 d+=b.r*bs*vec2((p.x-512.)/512.*5.,-8.*br+3.);
 vec2 h=p-vec2(520.,1000.);d+=a.g*(vec2(-h.y,h.x)*roll+vec2(0.,drop-6.*br*bs));
 float q=a.b;d+=q*qk*vec2(sin(T*2.3-p.y*.014+p.x*.006)*8.+sin(T*3.7+p.x*.03)*2.6,sin(T*1.9+p.x*.02)*2.4);d+=q*bz*vec2((p.x-520.)*.13,-24.);
 d+=a.g*ln*(p-vec2(530.,980.))*.11+b.r*ln*(p-vec2(530.,1300.))*.02;d.x+=sw*(a.g*.7+b.r);
 d+=a.g*par*vec2(.42,.5)*max(vec2(0.),1.-y*y);
 d+=b.g*tw*vec2(sign(p.x-525.)*3.4,-5.);float n=exp(-dot((p-vec2(538.,838.))/vec2(92.,70.),(p-vec2(538.,838.))/vec2(92.,70.)));d+=n*tw*vec2(1.8,-7.);
 d+=b.b*(p.x<512.?ek.x*vec2(17.,20.):ek.y*vec2(-17.,20.));return d;}
float ret(vec2 q,float i,int ch){vec2 u=(q+80.)/160.;if(u.x<.02||u.x>.98||u.y<.02||u.y>.98)return 0.;vec3 c=texture2D(R,vec2((u.x+i)*.5,u.y)).rgb;return ch==0?c.r:c.g;}
vec3 lens(vec3 c,vec2 q,vec2 g,vec2 r,vec2 k,vec2 e,float i,float fo,float a,float an,vec2 o){vec2 z=(q-g)/r;float l=length(z);if(l>1.02)return c;float in_=smoothstep(1.0,.965,l);
 vec2 w=(q-k-o*.45)/fo/e;float s=sin(an),t=cos(an);w=vec2(t*w.x-s*w.y,s*w.x+t*w.y)*e;float ring=ret(w,i,0),cr=ret(q-k-o,i,1);
 float y=max(ring,cr);vec3 x=c*mix(1.,.45+.55*light,in_);x+=vec3(1.,.66,.03)*(.10*(light-1.)+.02)*(1.-l*l*.5)*in_;vec2 e2=(q-g-o*1.25)/r;x+=vec3(1.,.62,.05)*.17*light*exp(-dot(e2,e2)*5.5)*in_;
 x+=vec3(1.05,.74,.05)*y*light*in_*1.12;
 float b=(q.y-g.y)/r.y-sin(T*1.5)*.9;x+=vec3(1.,.72,.06)*scan*in_*(exp(-b*b*900.)*.75+exp(-b*b*30.)*.14);
 float d=l-a*1.02;float sh=smoothstep(0.,.03,d)*in_*step(a,.985);float n=abs(fract(atan(z.y,z.x)/6.2832*8.+a)-.5);x=mix(x,vec3(.05,.038,.05)+vec3(.05,.035,.05)*smoothstep(.46,.5,n)+vec3(.04)*(1.-l),sh);x+=vec3(.9,.6,.05)*light*.35*exp(-d*d*2600.)*in_*step(a,.985);return x;}
void main(){vec2 p=V.xy+vec2(v.x,1.-v.y)*V.zw;vec2 q=p-shift(p);q=p-shift(p-(p-q)*.5);q=p-(shift(q)+p-q)*.5;vec3 c=texture2D(B,clamp(uv(q),.001,.999)).rgb;
 float bar=smoothstep(.36,.6,c.r-c.b)*(smoothstep(52.,44.,abs(q.x-538.))*smoothstep(14.,9.,abs(q.y-605.))+smoothstep(12.,8.,abs(q.x-165.))*smoothstep(48.,40.,abs(q.y-650.)));c*=1.+bar*((1.+.16*sin(T*1.3))*mix(.35,1.,min(light,1.))-1.);
 vec3 fr=texture2D(F,clamp(uv(q),.001,.999)).rgb;float bg=(1.-smoothstep(.0,.35,m1(q).r))*(1.-fa);c*=1.+bg*(.2*sin(T*.8+q.y*.006)+.1*sin(T*1.1+q.x*.012));
 c=lens(c,q,vec2(327.6,661.),vec2(69.,71.),vec2(329.2,656.6),vec2(60.,65.),0.,f.x,ap.x,ang.x,oL);c=lens(c,q,vec2(737.,658.6),vec2(59.5,67.),vec2(735.7,655.8),vec2(44.6,47.5),1.,f.y,ap.y,ang.y,oR);
 vec2 s1=(q-vec2(770.,506.))/11.,s2=(q-vec2(886.,584.))/15.,s3=(q-vec2(907.,706.))/11.;c+=vec3(1.,.6,.05)*led*(exp(-dot(s1,s1))+exp(-dot(s2,s2))+exp(-dot(s3,s3)))*.55;
 gl_FragColor=vec4(mix(c,fr,fa)*dim,1.);}`;
/* рух без рваності: дві-три повільні хвилі замість випадкових стрибків */
const wv=(t,a,b,c)=>(Math.sin(t*a)+Math.sin(t*b+1.7)*.6+Math.sin(t*c+4.1)*.4)/2;
/* ДІЇ. Канали: gx gy погляд, hx hy поворот голови, ro нахил, nd голова нижче, ln ближче до тебе, el er вуха, ns ніс, qr хвиля по голках, bz голки сторч,
   sl sr заслінки, lt світло, sc смуга, sw тулуб, fo різкість, ld вогники. Кожен канал це пружина: ціль міняється одразу, рух плавний. */
const HCH={gx:[15,.9],gy:[15,.9],hx:[8.5,.75],hy:[8.5,.78],sk:[30,.7],ro:[5.5,.7],nd:[11,.75],ln:[3.4,.9],el:[26,.5],er:[26,.5],ns:[24,.6],qr:[7,1],bz:[13,.45],sl:[34,1],sr:[34,1],lt:[7,1],sc:[6,1],sw:[4.5,.8],fo:[11,.7],ld:[8,1],xe:[13,.6]},HREST={sl:1,sr:1,fo:1};
function soul(rnd=Math.random){const P={},V={},G={};for(const n in HCH){P[n]=G[n]=HREST[n]||0;V[n]=0}
 let Q=[],t=0,next=1,mood='hi',was=[],busy=0,seen=0,pokes=[],pet=0,kino=6,fid=0,len=0,gag='';const R=(a,b)=>a+rnd()*(b-a),sg=()=>rnd()<.5?-1:1,at=(d,o)=>Q.push([t+d,o]);
 const rest=()=>{for(const n in G)G[n]=HREST[n]||0},cut=()=>{Q=[];S.film=null;rest()},hold=d=>{busy=t+d;next=t+d+R(.15,.7)};
 const blink=(d=0,l=.09)=>{at(d,{sl:.05,sr:.05});at(d+l,{sl:1,sr:1})};
 const look=(d,x,y,k=1)=>{at(d,{gx:x*1.25,gy:y*1.2});at(d+R(.08,.18),{hx:x*k,hy:y*k,ro:x*R(.1,.45)*k})},home=d=>{at(d,{gx:0,gy:0});at(d+.12,{hx:0,hy:0,ro:0,ln:0,nd:0,sw:0})};
 const sniff=(d,n=3)=>{for(let i=0;i<n;i++){at(d+i*.24,{ns:1,hy:-.22});at(d+i*.24+.12,{ns:0,hy:-.12})}at(d+n*.24,{hy:0})},ear=(d,s,n=2)=>{const e=s<0?'el':'er';for(let i=0;i<n;i++){at(d+i*.19,{[e]:1});at(d+i*.19+.09,{[e]:0})}};
 /* сцена з відео: спершу стаю рівно в її перший кадр */
 const film=(n,d=.2)=>{if(!S.can[n])return false;cut();S.film={n,at:t+d,id:++fid};kino=t+R(17,28);busy=t+d+5.1;next=busy+R(.1,.4);return true};
 /* ритм: киває й хитається під свою музику */
 const groove=(d,n=6,b=.46)=>{for(let i=0;i<n;i++){const x=i%2?1:-1;at(d+i*b,{nd:34,hy:.3,ro:x*1.25,sw:x*.9,hx:x*.3,bz:.45,ld:1,lt:.12});at(d+i*b+b*.5,{nd:-12,hy:-.15,bz:0,ld:0,lt:0,[i%2?'el':'er']:1});at(d+i*b+b*.8,{el:0,er:0})}home(d+n*b);return n*b+.5};
 const sneeze=d=>{at(d,{hy:-.45,nd:-8,sl:.55,sr:.55});at(d+.35,{hy:-.8,nd:-20,sl:.3,sr:.3,bz:.5});at(d+.8,{hy:-1,nd:-30,sl:.12,sr:.12});at(d+1.05,{hy:1.15,nd:58,ln:.7,sl:.03,sr:.03,bz:1.5,ns:1,el:1,er:1,qr:1});at(d+1.25,{nd:-6,hy:0,ns:0,ln:0,bz:.4,el:0,er:0});at(d+1.5,{sl:1,sr:1,bz:0});for(let i=0;i<4;i++)at(d+1.55+i*.1,{sk:(i%2?-1:1)*.35});at(d+1.95,{sk:0,qr:0});sniff(d+2.1,2);return 2.8};
 const duck=(d,l=1)=>{at(d,{nd:84,ln:-.5,hy:.35,sl:.6,sr:.6,bz:-.5});at(d+.5+l*.4,{nd:60,[rnd()<.5?'sl':'sr']:1.05,gx:sg()*1});at(d+.9+l*.7,{nd:70,gx:sg()*1});at(d+1.3+l,{nd:-26,ln:.6,hy:-.2,sl:1,sr:1,gx:0,bz:1.4,el:1,er:1,lt:.2});at(d+1.5+l,{el:0,er:0,bz:.2,nd:0});at(d+2.1+l,{ln:0,bz:0,lt:0,hy:0});return 2.4+l};
 /* що він робить сам: назва, вага, тривалість */
 const A={
  glance:[5,()=>{const x=sg()*R(.65,1),y=R(-.5,.45);look(0,x,y);const h=R(.7,1.7);if(rnd()<.45)blink(h*.5);home(h+.1);return h+.5}],
  scan2:[4,()=>{const x=sg()*R(.7,1);look(0,x,R(-.3,.3));blink(.75);look(.85,-x*R(.7,1),R(-.35,.3));home(2.1);return 2.7}],
  up:[2,()=>{look(0,R(-.4,.4),-1);at(.25,{qr:1});at(1.3,{qr:0});home(1.5);return 2.1}],
  blink:[4,()=>{blink();if(rnd()<.5)blink(.27);at(.1,{hx:R(-.4,.4),hy:R(-.25,.3),ro:R(-.5,.5)});home(1.1);return 1.4}],
  wink:[1,()=>{const l=rnd()<.5?'sl':'sr';at(0,{ro:.5,hx:.2});at(.25,{[l]:.05,lt:.12});at(.62,{[l]:1});at(.9,{lt:0,hx:0,ro:0});return 1.3}],
  sniff:[3,()=>{const x=R(-.6,.6);at(0,{hx:x,gx:x*.6});sniff(.15,3+(rnd()*3|0));home(1.6);return 2}],
  ear:[3,()=>{const s=sg();ear(0,s,1+(rnd()*3|0));if(rnd()<.6){look(.25,s*.9,-.1);home(1.5);return 2}return .8}],
  focus:[3,()=>{at(0,{ro:sg()*.5,hy:.25,fo:.62,ld:1,lt:.14,ln:.5});at(.5,{fo:1.12});at(.8,{fo:.86});at(1.7,{fo:1,ld:0,lt:0,ln:0,ro:0,hy:0});return 2.2}],
  lean:[2,()=>{at(0,{ln:1,hy:.15,fo:.85});blink(.9);at(1.2,{ro:sg()*.8});home(2.3);at(2.3,{fo:1});return 3}],
  quills:[3,()=>{const x=R(-.5,.5);at(0,{bz:1.1,qr:1,gx:x,gy:-.7,hx:x*.6,hy:-.5,el:.4,er:.4});blink(.8);at(1.2,{el:0,er:0});home(1.4);at(.3,{bz:.25});at(1.1,{bz:0});at(1.7,{qr:0});return 2}],
  shake:[1.4,()=>{for(let i=0;i<5;i++)at(i*.12,{sk:(i%2?-1:1)*(.62-i*.09),bz:.7,el:i%2,er:(i+1)%2});at(.62,{sk:0,bz:0,el:0,er:0});blink(.1,.4);return 1.2}],
  tilt:[3,()=>{const s=sg();at(0,{ro:s*1.5,gx:-s*.3,hx:s*.15});blink(.7);home(R(1.3,2));return 2.3}],
  shift:[2,()=>{const s=sg();at(0,{sw:s});at(.2,{hx:-s*.35,gx:-s*.4});home(1.9);return 2.5}],
  chase:[2.5,()=>{const n=9+(rnd()*5|0),q=sg();for(let i=0;i<n;i++){const a=i*.95*q,z=1-i/n*.35;at(i*.15,{gx:Math.cos(a)*1.15*z,gy:Math.sin(a)*1.1*z,hx:Math.cos(a-.5)*.75*z,hy:Math.sin(a-.5)*.6*z,ld:1})}const e=n*.15;at(e,{gx:0,gy:0,hx:0,hy:.7,nd:34,ln:.5,sl:.05,sr:.05,ns:1,xe:1});at(e+.18,{sl:1,sr:1,ns:0});at(e+.75,{xe:0,nd:0,hy:0,ln:0,ld:0});return e+1.1}],
  twice:[3,()=>{const x=sg();look(0,x,-.1);at(.75,{gx:-x*.2,hx:-x*.15});at(.95,{ln:1.1,fo:.6,ld:1,lt:.18,gx:0,hx:0,hy:.2,bz:.9,el:1,er:1});at(1.1,{el:0,er:0,bz:.1});at(1.5,{fo:1.15});at(1.8,{fo:.9});blink(2);home(2.3);at(2.3,{fo:1,ld:0,lt:0,bz:0});return 2.8}],
  groove:[2.2,()=>groove(0,4+2*(rnd()*3|0))],sneeze:[1,()=>sneeze(0)],duck:[.9,()=>duck(0,R(.2,1.1))],
  cross:[1,()=>{at(0,{xe:1.1,hy:.25,nd:8});at(.5,{ns:1});at(.62,{ns:0});blink(1);at(1.15,{xe:0,hy:0,nd:0});for(let i=0;i<4;i++)at(1.2+i*.1,{sk:(i%2?-1:1)*.4});at(1.6,{sk:0});return 2}],
  peer:[2,()=>{at(0,{ln:1.5,hy:.25,fo:.7,ld:1});at(.5,{gy:1,hy:.7});at(1.1,{gy:0,hy:.1,gx:0});blink(1.35);at(1.7,{ro:sg()*1.5});home(2.6);at(2.6,{fo:1,ld:0});return 3}],
  hey:[1.5,()=>{[0,.32].forEach(d=>{at(d,{nd:-30,el:1,er:1,bz:.7});at(d+.16,{nd:16,el:0,er:0,bz:0})});at(.66,{nd:0,ln:.7});blink(.9);home(1.5);return 1.9}],
  lens:[2,()=>{at(0,{sc:1,ld:1,gx:-.8,hx:-.45});at(.55,{gx:.8,hx:.45});at(1.1,{gx:-.2});at(1.1,{hx:0});at(1.5,{sc:0,ld:0,gx:0});return 1.9}]};
 /* уночі: позіхає, клює носом, а тоді вдає, що й не спав */
 const N={yawn:[2.5,()=>{at(0,{hy:-.6,nd:-10,ln:.25,sl:.7,sr:.7});at(.4,{hy:-1,nd:-24,sl:.35,sr:.35,bz:.7,el:.6,er:.6});at(.9,{sl:.12,sr:.12});at(1.7,{hy:.3,nd:14,sl:.6,sr:.6,bz:0,el:0,er:0,ln:0});for(let i=0;i<4;i++)at(2+i*.11,{sk:(i%2?-1:1)*.4});at(2.45,{sk:0,sl:1,sr:1,hy:0,nd:0});return 2.9}],
  drift:[2.5,()=>{[[0,.75,12],[.7,.5,28],[1.4,.3,48],[2.1,.12,60]].forEach(([d,a,n])=>at(d,{sl:a,sr:a,nd:n,hy:n/110}));at(3.2,{sl:1,sr:1,nd:-34,hy:-.3,bz:1.4,el:1,er:1,lt:.25});at(3.4,{el:0,er:0,nd:0,bz:.2});at(3.6,{gx:-1.1,hx:-.7,hy:0});at(4.1,{gx:1.1,hx:.7,lt:0});at(4.6,{gx:0,hx:0,bz:0});blink(4.7);return 5.1}]};
 /* уві сні теж живий: сопе, веде вухом, розплющує одне око */
 const Z={ear:[3,()=>{ear(0,sg(),1+(rnd()*2|0));return 1.6}],peek:[2,()=>{const l=rnd()<.5?'sl':'sr';at(0,{[l]:2.1,lt:.35});at(.7,{gx:sg()*.8});at(1.7,{[l]:1,lt:0,gx:0});return 2.6}],
  nod:[3,()=>{at(0,{nd:34});at(1.5,{nd:-14,bz:.7});at(1.75,{bz:0});at(2.1,{nd:0});return 3}],nose:[3,()=>{sniff(0,2);return 1.4}],turn:[2,()=>{const s=sg();at(0,{ro:s*1.5,hx:s*.5});at(R(3,5),{ro:0,hx:0});return 5}],dream:[2,()=>{at(0,{qr:1,bz:.35});at(1.4,{qr:0,bz:0});return 2}]};
 const nap=()=>t-seen-(mood==='night'?80:240),asleep=()=>(mood==='night'||mood==='hi')&&nap()>0;
 const pick=()=>{const S0=asleep()?Z:mood==='night'?{...A,...N}:A,bored=!asleep()&&t-seen>16,w=n=>S0[n][0]*(bored&&['peer','hey','groove','duck','sneeze','twice'].includes(n)?2.6:1)*(n==='blink'?.6:1),L=Object.keys(S0).filter(n=>!was.includes(n)),sum=L.reduce((a,n)=>a+w(n),0);let k=rnd()*sum,n=L.find(x=>(k-=w(x))<0)||L[0];was=[...was,n].slice(-4);return n};
 const go=n=>{rest();const d=(A[n]||N[n]||Z[n])[1]();busy=t+d;next=t+d+(asleep()?R(.5,1.6):rnd()<.12?R(.9,1.6):R(.05,.5))};
 const wake=()=>{cut();at(0,{nd:-14,bz:.8,lt:.3,sl:1,sr:1});ear(.05,-1,2);ear(.12,1,2);at(.3,{bz:0});blink(.55);blink(.85);at(1.1,{lt:0,nd:0,ln:.6});sniff(1.2,2);at(2,{ln:0});hold(2.2)};
 const S={P,can:{},film:null,get mood(){return asleep()?'sleep':mood},get last(){return was.at(-1)},act:go,asleep,
  /* він тебе помітив: ти щойно відкрив застосунок */
  greet(){seen=t;kino=t+R(4,7);wake()},
  set(m){if(m===mood)return;const z=asleep(),o=mood;mood=m;seen=t;gag='';if(z&&!['ok','meh','no'].includes(m)){wake();return}cut();
   if(m==='ok'){if(film('kyvaie',.12))gag='joy';else S.lost('kyvaie')}
   else if(m==='no'){if(film('ni',.12))gag='sigh';else S.lost('ni')}
   else if(m==='meh'){[0,.42,.84,1.26].forEach((d,i)=>at(d,{ro:(i%2?-1:1)*(1.9-i*.25),hx:(i%2?-1:1)*.4,sr:.65}));at(1.7,{ro:.4,hx:0,ns:1,ln:.4});at(1.84,{ns:0});at(1.96,{ns:1});at(2.08,{ns:0});at(2.6,{ro:0,sr:1,ln:0});hold(2.9)}
   else if(m==='think'){const f=()=>{at(0,{gx:-1,gy:-.5,hx:-.45,hy:-.3,ld:1});at(.45,{gx:.9,gy:-.6,hx:.4});at(.95,{gx:.2,gy:.7,hx:.1,hy:.3});at(1.35,{gx:-.8,gy:.3,hx:-.4,hy:0});at(1.8,{ld:0})};f();hold(1.9)}
   else if(m==='listen'){at(0,{gy:.9,hy:.55,ln:.45});ear(.1,-1,1);ear(.2,1,1);blink(.5);hold(1.4)}
   else if(o==='listen'){blink();home(.1);hold(.6)}
   else if(m==='ask'){at(0,{ro:1.2,gy:.5,ln:.5});blink(.8);home(2);hold(2.4)}else{home(0);hold(.8)}},
  /* таймер задзвонив: підстрибує й танцює, навіть якщо дрімав */
  cheer(){seen=t;gag='';cut();at(0,{xe:0,sl:1,sr:1,nd:-24,bz:1,lt:.35,ln:.6});ear(.05,-1,3);ear(.12,1,3);at(.35,{nd:0,bz:0,ln:0,lt:0});hold(.7+groove(.6,8))},
  /* сцена не завантажилась: ті самі жести кодом */
  lost(n){S.film=null;cut();if(n==='kyvaie'){at(0,{hy:-.25,lt:.2});[.1,.6].forEach(d=>{at(d,{nd:44,hy:.7});at(d+.25,{nd:-12,hy:-.25})});at(1.1,{nd:0,hy:0});hold(1.25+groove(1.2,6))}
   else if(n==='ni'){blink(0,.16);[.15,.5,.85,1.2,1.5].forEach((d,i)=>at(d,{hx:(i%2?-1:1)*(1.8-i*.2),gx:(i%2?-1:1)*.6}));at(1.8,{hx:0,gx:0,nd:14});at(2,{el:.5,er:.5});at(2.7,{nd:0,el:0,er:0});hold(2.9)}
   else{busy=0;next=t+.1}},
  /* погляд за пальцем: x, y від -1 до 1 */
  see(x,y){if(busy>t+.4&&mood!=='listen'&&!asleep())return;if(asleep()){seen=t;wake();return}seen=t;Q=Q.filter(q=>q[0]<t+.1);if(S.film)return;x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));look(0,x*1.1,y,1);if(rnd()<.4)ear(.1,x,1);home(1.3);next=t+R(1.5,2)},
  /* дотик: ніс, вухо, голки, окуляри або просто хутро */
  poke(w,x,y){if(asleep()){seen=t;wake();return}seen=t;pokes=[...pokes.filter(p=>t-p<5),t];const n=pokes.length,s=x<0?-1:1;if(gag==='hide'&&busy>t)return;cut();gag='';
   if(n===4){for(let i=0;i<7;i++)at(i*.09,{sk:(i%2?-1:1)*(.75-i*.08),bz:1.3,el:i%2,er:(i+1)%2});at(.65,{sk:0,el:0,er:0,ln:.9,lt:.25,fo:.7,bz:.5});at(1.5,{ln:0,lt:0,fo:1,bz:0});hold(1.6);return}
   if(n===6){gag='hide';hold(duck(0,.9));return}
   if(n>=8){pokes=[];at(0,{sl:.05,sr:.05,bz:1,hx:-s,ro:-s*.8});at(.4,{hx:-s*1.3,hy:-.35});at(1.4,{[s<0?'sl':'sr']:1,gx:s*1.1});at(2,{sl:1,sr:1,bz:0,hx:0,hy:0,ro:s*1.2,ln:.6});blink(2.5);home(3);hold(3.2);return}
   if(w==='nose'){at(0,{xe:1.25,ns:1,nd:-20,ln:-.6,bz:.8});at(.14,{ns:0,bz:0});at(.35,{ns:1,nd:6,ln:.3});at(.47,{ns:0});if(n%2){at(.75,{xe:0});hold(.75+sneeze(.8))}else{blink(.75);at(.9,{xe:0,ln:0,nd:0});sniff(1,3);hold(1.8)}}
   else if(w==='ear'){ear(0,s,5);at(.05,{ro:-s*1.7,hx:-s*.6});look(.55,s*1.1,-.35);blink(1);home(1.4);hold(1.7)}
   else if(w==='quill'){at(0,{bz:1.7,qr:1.6,nd:30});blink(.03,.2);at(.3,{bz:.6,gy:-1.1,hy:-.95,nd:-8});at(.8,{bz:1.1});at(.95,{bz:0});at(1.4,{qr:0});home(1.5);hold(1.8)}
   else if(w==='lens'){at(0,{[s<0?'sl':'sr']:.03});at(.07,{[s<0?'sr':'sl']:.03,hy:-.4,ln:-.5});at(.38,{sl:1,sr:1,fo:.55,ld:1,lt:.2});at(.65,{fo:1.2});at(.9,{fo:.75,ln:1,hy:.15});at(1.3,{fo:1,ld:0,ln:0,lt:0,hy:0});hold(1.6)}
   else{look(0,x*1.2,Math.min(1,y),1);at(.05,{sw:-s*1.3,bz:.5});at(.25,{sw:s*.5,bz:0});ear(.2,s,2);blink(.6);home(1.2);hold(1.5)}},
  /* гладиш: мружиться й тулиться до руки */
  stroke(x){if(asleep()){seen=t;wake();return}seen=t;if(!pet)cut();pet=t;Object.assign(G,{sl:.42,sr:.42,hx:x*.6,ro:x*1.1,nd:10,ln:.35,bz:-.5,qr:.8,el:.35,er:.35});next=t+1.2;busy=t+.5},
  /* ти пишеш: очі біжать рядком, на паузі нахиляє голову */
  key(k=0,c=''){seen=t;if(mood!=='listen')return;const less=k<len;len=k;Q=Q.filter(q=>q[0]<t+.05);
   if(less){at(0,{sk:.45,gx:-.8,gy:.7});at(.1,{sk:-.35});at(.2,{sk:0})}
   else{const x=((k*.085)%2)-1;Object.assign(G,{gx:x*1.15,gy:.9,hx:x*.65,hy:.6,ln:.5,ro:x*.3,sl:1,sr:1,nd:14});at(.09,{nd:0});if(k%3===0)ear(0,k%2?1:-1,1);if(c===' ')blink(0,.06);if(c==='?'){ear(0,-1,2);ear(.05,1,2);at(.1,{ro:1.6,bz:.7});at(.6,{bz:0})}}
   at(.9,{ro:sg()*1.7,gx:0,gy:0,hy:.1,hx:0});blink(1.3);at(1.9,{ro:0,gx:.7,gy:.9,hx:.4,hy:.5});at(2.5,{gx:0,gy:0,hx:0,hy:0,ln:.9});at(3.2,{ln:.2});next=t+R(3.4,4)},
  step(now,dt){t=now;if(pet&&t-pet>.45){pet=0;rest();blink(.1)}Q.sort((a,b)=>a[0]-b[0]);while(Q.length&&Q[0][0]<=t)Object.assign(G,Q.shift()[1]);
   if(mood==='night'&&nap()>14||nap()>30){seen=t-R(25,45);wake()}
   if(!Q.length&&t>=next&&!pet&&!S.film){if(gag==='joy'){gag='';was.push('groove');hold(groove(0,6))}else if(gag==='sigh'){gag='';at(0,{nd:22,el:.6,er:.6,sl:.6,sr:.6});at(.7,{nd:0,el:0,er:0,sl:1,sr:1,ln:.5});at(1.4,{ln:0,ro:.8});at(2,{ro:0});hold(2.2)}
    else if(t>kino&&!asleep()&&!['think','listen'].includes(mood)&&film('dyvytsia')){}else if(mood==='think'){at(0,{gx:R(-1,1),gy:R(-.8,.6),hx:R(-.5,.5),hy:R(-.35,.3),ld:rnd()<.5?1:0});next=t+R(.25,.5)}else go(pick())}
   const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(const c in HCH){const[w,z]=HCH[c];for(let i=0;i<n;i++){V[c]+=((G[c]-P[c])*w*w-2*z*w*V[c])*h;P[c]+=V[c]*h}}return P}};
 S.play=n=>film(n);return S}
function heroGL(gl,img,rnd,kino,films={}){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,HVS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,HFS(kino)));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 ['B','M','R','F'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);const s=img[i]||{raw:1,width:1,height:1,data:new Uint8Array([0,0,0,255])};if(s.data&&s.raw)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,s.width,s.height,0,gl.RGBA,gl.UNSIGNED_BYTE,s.data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(x=>gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]));gl.uniform1i(gl.getUniformLocation(P,n),i)});
 const U={},u=n=>U[n]??(U[n]=gl.getUniformLocation(P,n)),cur={...HM.hi};let ph=0,ang=[0,0],last=0,tilt=[0,0],aim=[0,0];const me=soul(rnd),fm={a:0,id:0,ok:false,x:null,t:0};
 const put=s=>{gl.activeTexture(gl.TEXTURE3);if(s.raw)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,s.width,s.height,0,gl.RGBA,gl.UNSIGNED_BYTE,s.data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)};
 /* кадр сцени поверх нерухомого: з'являється й зникає за дві десятих секунди, а перший і останній кадр і так той самий */
 const reel=(t,dt)=>{const f=me.film;if(f&&t>=f.at){if(fm.id!==f.id){fm.x?.stop?.();fm.id=f.id;fm.x=films[f.n];fm.ok=false;fm.t=t;fm.x.start()}const s=fm.x.frame(t-fm.t);if(s){if(s!==true)put(s);fm.ok=true}
   if(fm.x.bad){me.can[f.n]=false;fm.ok=false;me.lost(f.n)}else if(fm.x.over(t-fm.t)||t-fm.t>(fm.ok?7:1.5)){me.film=null;if(!fm.ok)me.lost(f.n)}}
  const on=me.film&&fm.ok&&fm.id===me.film.id;if(!me.film&&fm.x){fm.x.stop?.();fm.x=null}fm.a=Math.max(0,Math.min(1,fm.a+dt*(on?7:-5)));return fm.a*fm.a*(3-2*fm.a)};
 return{me,mood(m){me.set(m)},aim(x,y){aim=[x,y]},still(){Object.assign(cur,HM[me.mood])},
  /* calm: у телефоні ввімкнено «менше руху», тож голова й тулуб спокійні, живуть лише очі, світло й подих */
  draw(t,view,w,h,calm){const dt=Math.min(.1,Math.max(0,t-last));last=t;const p=me.step(t,dt),g=HM[me.mood],k=1-Math.exp(-dt*3.2);for(const n in g)cur[n]+=(g[n]-cur[n])*k;for(const i of[0,1])tilt[i]+=(aim[i]-tilt[i])*(1-Math.exp(-dt*5));
   ph+=dt*cur.br;ang[0]+=dt*(cur.spin+(1-p.fo)*4);ang[1]-=dt*(cur.spin*1.35+(1-p.fo)*5);const fa=reel(t,dt),z=(calm?0:1)*(1-fa),e=(calm?.7:1)*(1-fa),b=Math.sin(ph)*(calm?.6:1),l=Math.max(cur.look,.6),zz=me.mood==='sleep'?(.5+.5*b)*.3:0;
   const hx=z*(p.hx*l+p.sk+tilt[0]*.75+wv(t,.31,.47,.23)*.13),hy=z*(p.hy*l+tilt[1]*.75+wv(t,.27,.43,.35)*.1),gx=e*(p.gx*l+tilt[0]*.6+wv(t,.53,.81,.37)*.12),gy=e*(p.gy*l+p.xe*.55+tilt[1]*.6+wv(t,.41,.67,.83)*.1);
   gl.viewport(0,0,w,h);gl.uniform4f(u('V'),...view);const s1=(n,x)=>gl.uniform1f(u(n),x),s2=(n,x,y)=>gl.uniform2f(u(n),x,y),sh=(a,x)=>Math.max(.03,Math.min(1,a*x));
   s1('T',t);s1('br',b);s1('bs',cur.br2*(1-fa));s1('fa',fa);s1('drop',cur.drop+z*(p.nd+wv(t,.31,.53,.23)*2));s1('roll',z*(p.ro*.046+hx*.014+wv(t,.27,.41,.19)*.006));s1('light',Math.max(0,(cur.light+p.lt+zz)*(1+.05*Math.sin(t*1.1))));s1('dim',cur.dim);s1('scan',Math.max(cur.scan,p.sc));
   s1('tw',p.ns*(calm?.6:1.25));s1('qk',z*(.45+p.qr*1.25));s1('bz',z*p.bz);s1('ln',z*p.ln);s1('sw',z*p.sw*13);s1('led',.12+.88*Math.max(0,Math.min(1,p.ld)));s2('ek',z*p.el,z*p.er);s2('par',hx*92,hy*70);
   s2('f',cur.fL*p.fo*(1+.03*wv(t,.8,1.3,.5)),cur.fR*(2-p.fo)*(1+.04*wv(t,.7,1.1,.43)));s2('ap',sh(cur.aL,p.sl),sh(cur.aR,p.sr));s2('ang',ang[0],ang[1]);
   s2('oL',gx*21+e*p.xe*22,gy*15);s2('oR',gx*17-e*p.xe*19,gy*12);gl.drawArrays(gl.TRIANGLES,0,3)}}}
/* на сторінці: одне полотно, переїжджає туди, де їжачок зараз видимий */
const HV={full:[34,30,956,1434],gog:[30,474,964,340],face:[70,300,890,640]};
/* вигляд у координатах картинки: високий екран показує й комір, вузька смужка окуляри й ніс */
const kinoView=a=>{const k=Math.min(1,Math.max(0,(1-a)/.45)),w=1030+k*110,h=w*a;return[14-k*55,Math.min(690,Math.max(500,672-(h-500)*.23))-h/2,w,h]},KP=[-43.4,-200.5,1149.2],KV='0408ad0c';
/* сцени: тягну файл цілим і тримаю в пам'яті, тож вони грають без звуку й без пауз на завантаження */
const kinoFilm=n=>{const v=document.createElement('video');v.muted=v.defaultMuted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.disableRemotePlayback=true;let last=-1,on=false;const f={v,bad:false,
 load:()=>fetch(`kino/${n}.mp4?k=${KV}`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>new Promise((y,no)=>{v.oncanplaythrough=()=>y();v.onerror=no;setTimeout(no,15000);v.src=URL.createObjectURL(b);v.load()})),
 start(){last=-1;on=false;f.bad=false;try{if(v.currentTime)v.currentTime=0}catch(e){}v.play().then(()=>{on=true}).catch(()=>{f.bad=true})},frame(){if(!on||v.seeking||v.readyState<2)return null;if(v.currentTime===last)return true;last=v.currentTime;return v},over:()=>on&&v.ended,stop(){v.pause()}};return f};
const Hero={ready:false,kino:false,films:{},cv:null,api:null,box:null,calm:false,raf:0,want:'hi',on:false,lay:[0,0],tip:0,
 spot(){return[...document.querySelectorAll('.hogv')].find(b=>!b.closest('[hidden]'))||null},
 async start(){this.on=true;const mq=window.matchMedia?.('(prefers-reduced-motion:reduce)');this.calm=!!mq?.matches;mq?.addEventListener?.('change',()=>{this.calm=mq.matches});
  try{const im=s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=s});
   try{if(this.calm)throw 0;this.I=await Promise.all(['R.webp','mask.png','ret.png'].map(n=>im(`kino/${n}?k=${KV}`)));this.kino=true;this.make()}
   catch(e){this.kino=false;await this.old();this.I=await Promise.all([im(HERO.base),im(HERO.mask),im(HERO.ret)]);this.make()}}catch(e){this.err=e;this.ready=false}this.place();if(this.kino&&this.ready)this.reels();if(this.ready)this.hello();
  addEventListener('pointerdown',e=>this.touch(e),{passive:true});addEventListener('pointermove',e=>this.move(e),{passive:true});['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>{this.dn=null},{passive:true}));
  addEventListener('input',e=>{if(e.target?.id==='cq')this.api?.me.key(e.target.value.length,e.data?.slice(-1))},{passive:true});
  addEventListener('deviceorientation',e=>this.lean(e),{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!this.ready)return;if(document.hidden){this.api.me.film=null;for(const n in this.films)this.films[n].stop()}else this.hello();this.loop()});let w=0;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;this.place()}})},
 /* сцени довантажую по одній, коли їжачок уже живе */
 async reels(){for(const n of['dyvytsia','kyvaie','ni']){const f=this.films[n]||kinoFilm(n);try{await f.load();this.films[n]=f;this.api.me.can[n]=true}catch(e){}}},
 make(){const c=this.cv=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)throw 0;this.api=heroGL(gl,this.I,Math.random,this.kino,this.films);for(const n in this.films)this.api.me.can[n]=true;this.api.mood(this.want);this.ready=true;
  /* телефон може забрати відеокарту, поки застосунок згорнутий: тоді починаю на новому полотні */
  c.addEventListener('webglcontextlost',()=>{if(this.cv!==c)return;this.ready=false;this.place();setTimeout(()=>{if(this.cv===c&&(this.lost=(this.lost||0)+1)<6)try{this.make();this.place()}catch(e){this.err=e}},700)})},
 hello(){const t=performance.now()/1e3;this.api.me.step(t,0);this.api.me.greet()},
 mood(m){if(this.want===m)return;this.want=m;this.api?.mood(m)},
 /* точка екрана відносно їжачка: від -1 до 1 */
 rel(e){const r=this.box?.getBoundingClientRect();return r&&r.width?[(e.clientX-r.left-r.width/2)/(innerWidth*.5),(e.clientY-r.top-r.height*.55)/(innerHeight*.45),r]:null},
 touch(e){if(!this.ready)return;const a=this.rel(e);if(!a)return;const[x,y,r]=a,me=this.api.me;if(!this.box.contains(e.target)){me.see(x,y);return}
  const v=this.view(),px=v[0]+(e.clientX-r.left)/r.width*v[2],py=v[1]+(e.clientY-r.top)/r.height*v[3],near=(cx,cy,q)=>Math.hypot(px-cx,py-cy)<q;this.dn={x:e.clientX,y:e.clientY,n:0};
  me.poke(near(538,850,125)?'nose':near(160,400,125)||near(850,390,115)?'ear':py>470&&py<760&&px>150&&px<950?'lens':py<500?'quill':'fur',(px-525)/400,(py-660)/400)},
 move(e){if(!this.ready)return;const d=this.dn;if(d){d.n+=Math.hypot(e.clientX-d.x,e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;if(d.n>70){const a=this.rel(e);if(a)this.api.me.stroke(Math.max(-1,Math.min(1,a[0]*1.3)))}return}
  if(e.pointerType==='mouse'){const a=this.rel(e),n=performance.now();if(a&&n-(this.mt||0)>900&&Math.hypot(a[0]-(this.mx||0),a[1]-(this.my||0))>.35){this.mt=n;[this.mx,this.my]=a;this.api.me.see(a[0],a[1])}}},
 /* нахилив телефон: голова й погляд лишаються за тобою */
 lean(e){if(e.gamma==null||!this.ready||this.calm)return;const g=[e.gamma,e.beta];if(!this.tip){this.tip=1;this.lay=g}const c=x=>Math.max(-1,Math.min(1,x)),k=.012;if(Math.abs(g[0]-this.lay[0])>60)this.lay=g;this.lay=this.lay.map((b,i)=>b+(g[i]-b)*k);this.api.aim(c((this.lay[0]-g[0])/20),c((this.lay[1]-g[1])/24))},
 place(){if(!this.on)return;const b=this.spot();this.box=b;if(!b)return;const w=b.clientWidth,h=this.h=b.clientHeight;if(!w||!h)return;b.innerHTML='';b.style.touchAction='pan-y';if(!this.ready){const v=HV[b.dataset.view],k=w/v[2],i=new Image,y=b.dataset.view==='full'?v[1]:v[1]+(v[3]-v[2]*h/w)/2;const kv=this.kino?this.view():0,q=kv?w/kv[2]:0;i.src=this.kino?`kino/still.webp?k=${KV}`:HERO.still;i.alt='';i.style.cssText=`position:absolute;max-width:none;width:${1024*k}px;left:${-v[0]*k}px;top:${-y*k}px`;if(kv)i.style.cssText=`position:absolute;max-width:none;width:${KP[2]*q}px;left:${(KP[0]-kv[0])*q}px;top:${(KP[1]-kv[1])*q}px`;b.append(i);return}
  const s=Math.min(window.devicePixelRatio||1,b.dataset.view==='full'?1.75:2.25);this.cv.width=Math.round(w*s);this.cv.height=Math.round(h*s);this.cv.style.cssText='width:100%;height:100%;display:block';b.append(this.cv);this.once();this.loop()},
 view(){const b=this.box;if(this.kino)return kinoView(b.clientHeight/b.clientWidth);const v=HV[b.dataset.view],a=b.clientHeight/b.clientWidth,h=v[2]*a;if(b.dataset.view==='full'&&h>1490){const w=1490/a;return[512-w/2,20,w,1490]}return[v[0],b.dataset.view==='full'?v[1]:v[1]+(v[3]-h)/2,v[2],h]},
 once(){const b=this.box;if(this.ready&&b?.isConnected&&b.clientWidth)this.api.draw(performance.now()/1e3,this.view(),this.cv.width,this.cv.height,this.calm)},
 /* 30 кадрів на секунду, уві сні 20; застосунок схований або їжачка не видно: нічого не рахую */
 loop(){cancelAnimationFrame(this.raf);if(document.hidden||!this.ready)return;let n=0;const f=t=>{if(!this.box?.isConnected||document.hidden||!this.ready)return;this.raf=requestAnimationFrame(f);if(t-n<(this.api.me.asleep()?46:30))return;n=t;const r=this.box.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)return;this.once()};this.raf=requestAnimationFrame(f)}};
