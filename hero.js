/* ЇЖАЧОК, ЩО ДИХАЄ. Одна картинка, зсуви рахує відеокарта: груди, голова, ніс і вуса, голки, вуха, кожен окуляр окремо.
   Настрій це числа нижче; між ними все переходить плавно. Без спалахів. */
const HM={ // light світло прицілів, fL fR звуження кілець, aR заслінка правого, spin оберт, scan смуга, drop голова нижче, dim темрява, br темп і br2 глибина дихання
 hi:{light:1,fL:1,fR:1,aL:1,aR:1,spin:.05,scan:0,drop:0,dim:1,br:1.45,br2:1,look:1},listen:{light:1.12,fL:.74,fR:.78,aL:1,aR:1,spin:.1,scan:0,drop:-2,dim:1,br:1.45,br2:.8,look:.25},
 think:{light:1.1,fL:.88,fR:.9,aL:1,aR:1,spin:1.5,scan:1,drop:0,dim:.97,br:1.6,br2:.8,look:.5},ok:{light:1.3,fL:1,fR:1,aL:1,aR:1,spin:.04,scan:0,drop:0,dim:1.04,br:1.3,br2:1.1,look:.35},
 meh:{light:1,fL:1,fR:.6,aL:1,aR:.56,spin:.04,scan:0,drop:3,dim:.97,br:1.4,br2:1,look:.35},no:{light:.4,fL:.9,fR:.9,aL:.86,aR:.86,spin:.02,scan:0,drop:20,dim:.8,br:1.15,br2:1.1,look:.2},
 ask:{light:1.1,fL:.9,fR:1.04,aL:1,aR:1,spin:.06,scan:0,drop:0,dim:1,br:1.4,br2:1,look:.6},sleep:{light:.07,fL:.8,fR:.8,aL:.72,aR:.72,spin:0,scan:0,drop:20,dim:.68,br:.75,br2:1.7,look:0}};
const HVS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',HFS=`precision highp float;varying vec2 v;uniform sampler2D B,M,R;uniform vec4 V;uniform float T,br,bs,drop,roll,light,dim,scan,tw,qk,ek;uniform vec2 par,f,ap,ang,oL,oR;
const vec2 S=vec2(1024.,1536.);
vec3 m1(vec2 p){vec2 u=clamp(p/S,.003,.997);return texture2D(M,vec2(u.x,u.y*.5)).rgb;}vec3 m2(vec2 p){vec2 u=clamp(p/S,.003,.997);return texture2D(M,vec2(u.x,.5+u.y*.5)).rgb;}
vec2 shift(vec2 p){vec3 a=m1(p),b=m2(p);vec2 d=par*(a.r-.45);
 d+=b.r*bs*vec2((p.x-512.)/512.*5.,-8.*br+3.);
 vec2 h=p-vec2(520.,1000.);d+=a.g*(vec2(-h.y,h.x)*roll+vec2(0.,drop-5.*br));
 float q=a.b;d+=q*qk*vec2(sin(T*.9+p.y*.012+p.x*.02)*5.2+sin(T*1.7+p.x*.05)*2.2,sin(T*1.1+p.x*.03)*1.1);
 d+=b.g*tw*vec2(sign(p.x-525.)*3.4,-5.);float n=exp(-dot((p-vec2(538.,838.))/vec2(92.,70.),(p-vec2(538.,838.))/vec2(92.,70.)));d+=n*tw*vec2(1.8,-7.);
 d+=b.b*ek*vec2(p.x<512.?5.:-3.,7.);return d;}
float ret(vec2 q,float i,int ch){vec2 u=(q+80.)/160.;if(u.x<.02||u.x>.98||u.y<.02||u.y>.98)return 0.;vec3 c=texture2D(R,vec2((u.x+i)*.5,u.y)).rgb;return ch==0?c.r:c.g;}
vec3 lens(vec3 c,vec2 q,vec2 g,vec2 r,vec2 k,vec2 e,float i,float fo,float a,float an,vec2 o){vec2 z=(q-g)/r;float l=length(z);if(l>1.02)return c;float in_=smoothstep(1.0,.965,l);
 vec2 w=(q-k-o*.45)/fo/e;float s=sin(an),t=cos(an);w=vec2(t*w.x-s*w.y,s*w.x+t*w.y)*e;float ring=ret(w,i,0),cr=ret(q-k-o,i,1);
 float y=max(ring,cr);vec3 x=c*mix(1.,.45+.55*light,in_);x+=vec3(1.,.66,.03)*(.10*(light-1.)+.02)*(1.-l*l*.5)*in_;
 x+=vec3(1.05,.74,.05)*y*light*in_*1.12;
 float b=(q.y-g.y)/r.y-sin(T*1.5)*.9;x+=vec3(1.,.72,.06)*scan*in_*(exp(-b*b*900.)*.75+exp(-b*b*30.)*.14);
 float d=l-a*1.02;float sh=smoothstep(0.,.03,d)*in_*step(a,.985);float n=abs(fract(atan(z.y,z.x)/6.2832*8.+a)-.5);x=mix(x,vec3(.05,.038,.05)+vec3(.05,.035,.05)*smoothstep(.46,.5,n)+vec3(.04)*(1.-l),sh);x+=vec3(.9,.6,.05)*light*.35*exp(-d*d*2600.)*in_*step(a,.985);return x;}
void main(){vec2 p=V.xy+vec2(v.x,1.-v.y)*V.zw;vec2 q=p-shift(p);q=p-shift(p-(p-q)*.5);vec3 c=texture2D(B,clamp(q/S,.001,.999)).rgb;
 float bar=smoothstep(.36,.6,c.r-c.b)*(smoothstep(52.,44.,abs(q.x-538.))*smoothstep(14.,9.,abs(q.y-605.))+smoothstep(12.,8.,abs(q.x-165.))*smoothstep(48.,40.,abs(q.y-650.)));c*=1.+bar*((1.+.16*sin(T*1.3))*mix(.35,1.,min(light,1.))-1.);
 float bg=1.-smoothstep(.0,.35,m1(q).r);c*=1.+bg*(.10*sin(T*.45+q.y*.004)+.05*sin(T*.7+q.x*.01));
 c=lens(c,q,vec2(327.6,661.),vec2(69.,71.),vec2(329.2,656.6),vec2(60.,65.),0.,f.x,ap.x,ang.x,oL);c=lens(c,q,vec2(737.,658.6),vec2(59.5,67.),vec2(735.7,655.8),vec2(44.6,47.5),1.,f.y,ap.y,ang.y,oR);
 gl_FragColor=vec4(c*dim,1.);}`;
/* рух без рваності: дві-три повільні хвилі замість випадкових стрибків */
const wv=(t,a,b,c)=>(Math.sin(t*a)+Math.sin(t*b+1.7)*.6+Math.sin(t*c+4.1)*.4)/2;
const blip=(t,every,len,o=0)=>{const k=(t+o)%every;return k<len?Math.sin(k/len*Math.PI)**2:0};
function heroGL(gl,img){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,HVS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,HFS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 ['B','M','R'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);const s=img[i];if(s.data&&s.raw)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,s.width,s.height,0,gl.RGBA,gl.UNSIGNED_BYTE,s.data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(x=>gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]));gl.uniform1i(gl.getUniformLocation(P,n),i)});
 const U={},u=n=>U[n]??(U[n]=gl.getUniformLocation(P,n)),cur={...HM.hi};let mood='hi',since=-9,ph=0,ang=[0,0],last=0,tilt=[0,0],aim=[0,0];
 return{mood(m){if(m!==mood&&HM[m]){mood=m;since=last}},aim(x,y){aim=[x,y]},still(){Object.assign(cur,HM[mood])},
  draw(t,view,w,h,calm){const dt=Math.min(.1,Math.max(0,t-last));last=t;const g=HM[mood],k=calm?1:1-Math.exp(-dt*3.2);for(const n in g)cur[n]+=(g[n]-cur[n])*k;for(const i of[0,1])tilt[i]+=(aim[i]-tilt[i])*(calm?1:1-Math.exp(-dt*3));
   ph+=dt*cur.br;ang[0]+=dt*cur.spin;ang[1]-=dt*cur.spin*1.35;const z=calm?0:1,nod=mood==='ok'&&!calm&&t-since<1.9?Math.sin((t-since)/1.9*Math.PI*2)**2*(t-since<.95?18:10):0,b=calm?0:Math.sin(ph);
   gl.viewport(0,0,w,h);gl.uniform4f(u('V'),...view);const s1=(n,x)=>gl.uniform1f(u(n),x),s2=(n,x,y)=>gl.uniform2f(u(n),x,y);
   s1('T',calm?0:t);s1('br',b);s1('bs',cur.br2);s1('drop',cur.drop+nod+z*wv(t,.31,.53,.23)*1.6);s1('roll',z*wv(t,.27,.41,.19)*.016*cur.look+tilt[0]*.014);s1('light',cur.light*(1+z*.04*Math.sin(t*1.1)));s1('dim',cur.dim);s1('scan',cur.scan);
   s1('tw',mood==='sleep'?0:z*(blip(t,6.3,.5)+blip(t,6.3,.5,-.62)*.7));s1('qk',z*(cur.look*.5+.6));s1('ek',mood==='sleep'?0:z*blip(t,9.7,.7,3));s2('par',tilt[0]*34+z*wv(t,.21,.37,.29)*17*cur.look,tilt[1]*22+z*wv(t,.17,.33,.25)*7*cur.look);
   s2('f',cur.fL*(1+z*.03*wv(t,.8,1.3,.5)),cur.fR*(1+z*.05*wv(t,.7,1.1,.43)));s2('ap',cur.aL,cur.aR);s2('ang',ang[0],ang[1]);
   s2('oL',z*cur.look*11*wv(t,.43,.71,.31)+tilt[0]*9,z*cur.look*6*wv(t,.37,.59,.83)+tilt[1]*6);s2('oR',z*cur.look*9*wv(t+2.3,.47,.66,.29)+tilt[0]*9,z*cur.look*6*wv(t+1.1,.41,.77,.35)+tilt[1]*6);gl.drawArrays(gl.TRIANGLES,0,3)}}}
/* на сторінці: одне полотно, переїжджає туди, де їжачок зараз видимий */
const HV={full:[34,30,956,1434],gog:[30,474,964,340],face:[70,300,890,640]};
const Hero={ready:false,cv:null,api:null,box:null,calm:false,raf:0,want:'hi',on:false,
 spot(){return[...document.querySelectorAll('.hogv')].find(b=>!b.closest('[hidden]')&&(b.closest('#door')||document.getElementById('door').hidden))||null},
 async start(){this.on=true;this.calm=!!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;try{const im=s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=s}),I=await Promise.all([im(HERO.base),im(HERO.mask),im(HERO.ret)]);this.cv=document.createElement('canvas');const gl=this.cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)throw 0;this.api=heroGL(gl,I);this.api.mood(this.want);this.ready=true;this.cv.addEventListener('webglcontextlost',()=>{this.ready=false;this.place()})}catch(e){this.err=e;this.ready=false}this.place();
  const mv=e=>{const t=e.touches?.[0]||e;this.api?.aim((t.clientX/innerWidth-.5)*1.6,(t.clientY/innerHeight-.5)*1.4)};addEventListener('pointermove',mv,{passive:true});addEventListener('touchmove',mv,{passive:true});document.addEventListener('visibilitychange',()=>this.loop());let w=0;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;this.place()}})},
 mood(m){if(this.want===m)return;this.want=m;this.api?.mood(m);if(this.calm)this.once()},
 place(){if(!this.on)return;const b=this.spot();this.box=b;if(!b)return;const w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;b.innerHTML='';if(!this.ready){const v=HV[b.dataset.view],k=w/v[2],i=new Image,y=b.dataset.view==='full'?v[1]:v[1]+(v[3]-v[2]*h/w)/2;i.src=HERO.still;i.alt='';i.style.cssText=`position:absolute;max-width:none;width:${1024*k}px;left:${-v[0]*k}px;top:${-y*k}px`;b.append(i);return}
  const s=Math.min(window.devicePixelRatio||1,b.dataset.view==='full'?1.75:2.5);this.cv.width=Math.round(w*s);this.cv.height=Math.round(h*s);this.cv.style.cssText='width:100%;height:100%;display:block';b.append(this.cv);this.once();this.loop()},
 view(){const b=this.box,v=HV[b.dataset.view],a=b.clientHeight/b.clientWidth,h=v[2]*a;if(b.dataset.view==='full'&&h>1490){const w=1490/a;return[512-w/2,20,w,1490]}return[v[0],b.dataset.view==='full'?v[1]:v[1]+(v[3]-h)/2,v[2],h]},
 once(){const b=this.box;if(this.ready&&b?.isConnected&&b.clientWidth){if(this.calm)this.api.still();this.api.draw(performance.now()/1e3,this.view(),this.cv.width,this.cv.height,this.calm)}},
 loop(){cancelAnimationFrame(this.raf);if(this.calm||document.hidden||!this.ready)return;let n=0;const f=t=>{if(!this.box?.isConnected||document.hidden)return;this.raf=requestAnimationFrame(f);if(t-n<30)return;n=t;const r=this.box.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;this.once()};this.raf=requestAnimationFrame(f)}};
