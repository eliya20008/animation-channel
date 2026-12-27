import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {V,Character,Crane,clamp,lerp,ss} from './rig.js';
import {buildChamber,buildPark} from './worlds.js';
export const W=1080,H=1920,DUR=60;
let R,comp,rp,bloom,grade,C,K,mira,leo,crane,cam,out,cx,env={};
const wob=(t,a=.02)=>V(Math.sin(t*.9)*a+Math.sin(t*2.1)*a*.35,Math.sin(t*1.1+1)*a+Math.cos(t*2.5)*a*.3,0);
const pulse=(a,b,c,d,t)=>ss(a,b,t)*(1-ss(c,d,t));
const mouth=(w,t)=>{const e=env[w];if(!e)return 0;const f=t*30,i=f|0;return lerp(e[i]||0,e[i+1]||0,f-i)};
export function init(canvas,scale=1,e={}){env=e;out=canvas;out.width=W;out.height=H;cx=out.getContext('2d',{alpha:false});
  R=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W*scale,H*scale,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
  cam=new THREE.PerspectiveCamera(42,W/H,.1,300);C=buildChamber();K=buildPark();mira=new Character('mira');leo=new Character('leo');crane=new Crane(.3);
  const rt=new THREE.WebGLRenderTarget(W*scale,H*scale,{type:THREE.HalfFloatType,samples:4});comp=new EffectComposer(R,rt);rp=new RenderPass(C.S,cam);comp.addPass(rp);bloom=new UnrealBloomPass(new THREE.Vector2(W*scale/2,H*scale/2),.5,.6,.9);comp.addPass(bloom);comp.addPass(new OutputPass());
  grade=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},warm:{value:0},vg:{value:1},flash:{value:0},sat:{value:1},red:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,warm,vg,flash,sat,red;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.28);c+=mix(vec3(-.006,-.004,.02),vec3(.03,.008,-.02),warm)*(1.-l);vec2 q=(u-.5)*vec2(.85,1.);c*=1.-vg*smoothstep(.3,.78,length(q))*.62;c=mix(c,vec3(1.25,.1,.13)*dot(c,vec3(.45,.45,.1)),red);c=mix(c,vec3(1.,.93,.74),flash);c+=(h(u*vec2(1080.,1920.)+fract(t)*91.)-.5)*.018;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
  memories();return {gpu:gpuName()}}
function gpuName(){const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}
const put=(ch,S,x,y,z,ry)=>{if(ch.root.parent!==S)S.add(ch.root);ch.root.visible=true;ch.reset();ch.root.position.set(x,y,z);ch.root.rotation.set(0,ry,0)};
function bench(t){put(mira,K.S,-1.02,0,.1,.0);put(leo,K.S,1.12,0,.1,0);mira.sit(1.92);leo.sit(1.88/.8);
  mira.torso.rotation.y=.32;leo.torso.rotation.y=-.34;for(const n of'RL'){mira.arm(n,-.5,.1,.7);leo.arm(n,-.5,.1,.7)}}
function memories(){ // stills of their childhood, shown on the vanishing cards
  const c2=new THREE.PerspectiveCamera(36,4/3,.1,300);const poses=[
   ()=>{bench();mira.face.smile=leo.face.smile=1;mira.face.open=.05;leo.face.mouth=.7;mira.neck.rotation.y=.3;leo.neck.rotation.y=-.35;K.crane.m.position.set(.05,3,1.2);K.crane.set(1);mira.reach('L',V(-.1,2.8,1.15));leo.reach('R',V(.25,2.8,1.15));return[V(0,4,9.5),V(0,3.1,0)]},
   ()=>{put(mira,K.S,-1.5,0,2.6,.5);put(leo,K.S,1.3,.75,2.2,-.4);mira.walk(1.2,.7);leo.walk(2.4,1);leo.arm('R',-2.7,.3,.2);leo.arm('L',-2.7,.3,.2);leo.face.mouth=.9;leo.face.smile=1;mira.face.smile=1;mira.face.mouth=.4;return[V(0,3,12.5),V(0,2.9,2)]},
   ()=>{put(mira,K.S,-.75,0,2.4,.25);put(leo,K.S,.75,0,2.7,-.2);mira.arm('L',-1.2,.7,.5);leo.arm('L',-2.6,.5,.3);leo.face.smile=mira.face.smile=1;leo.face.open=.05;return[V(.3,4.1,9),V(0,3.6,2.4)]},
   ()=>{put(leo,K.S,0,0,3.2,-.1);leo.face.mouth=.8;leo.face.smile=1;leo.reach('R',V(-.5,2.9,4.6));leo.reach('L',V(.5,2.9,4.6));K.crane.m.position.set(0,3.05,4.7);K.crane.set(1);mira.root.visible=false;return[V(0,3.6,9.4),V(0,3.1,3)]},
   ()=>{put(mira,K.S,-.7,0,2.6,.75);put(leo,K.S,.72,0,2.6,-.75);mira.reach('L',V(1,2.6,2.6));mira.reach('R',V(.4,2.5,3.4));leo.reach('R',V(-.7,2.5,3.2));leo.reach('L',V(-.4,2.5,3.5));mira.face.open=leo.face.open=.05;mira.face.smile=leo.face.smile=1;mira.neck.rotation.z=-.15;return[V(0,3.7,9.6),V(0,3.3,2.4)]},
   ()=>{put(mira,K.S,-1.2,0,2,.1);put(leo,K.S,1.1,0,3,-.3);leo.walk(.8,1);mira.walk(2,.8);mira.arm('L',-1.2,.6,.3);leo.arm('R',-1.2,.9,.2);leo.face.mouth=.6;leo.face.smile=mira.face.smile=1;return[V(3,3.2,11),V(0,2.9,2.4)]}];
  K.dust.u.px.value=700;const ce=K.crane.m.material;ce.emissiveIntensity=.8;C.cards.forEach((c,i)=>{K.crane.m.visible=i===0||i===3;const rt=new THREE.WebGLRenderTarget(640,480,{samples:4,colorSpace:THREE.SRGBColorSpace});const[p,l]=poses[i]();mira.life(1.6);leo.life(1.6);c2.position.copy(p);c2.lookAt(l);R.setRenderTarget(rt);R.render(K.S,c2);c.u.m.value=rt.texture});R.setRenderTarget(null);K.crane.m.visible=true;K.dust.u.px.value=H;ce.emissiveIntensity=.08}
const setCam=(p,l,f=42,t=0,a=.02,roll=0)=>{cam.position.copy(p).add(wob(t,a));cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(l.clone().add(wob(t+9,a*.5)));cam.rotation.z+=roll};
const mix3=(a,b,k)=>a.clone().lerp(b,k);
function chamber(t){const o=C,T=t;o.pu.t.value=T;o.rune.rotation.z=T*.06;o.dust.u.t.value=o.spiral.u.t.value=T;o.rays.forEach(u=>u.t.value=T);o.rocks.forEach(b=>{b.position.y=b.userData.y+Math.sin(T*.7+b.userData.p)*.25;b.rotation.y=T*.1+b.userData.p;b.rotation.x=T*.07});
  const hb=Math.pow(Math.max(0,Math.sin(T*Math.PI*1.1)),8);let pw=1+.1*Math.sin(T*2)+hb*.12;if(T>BT&&T<47)pw+=.7*Math.exp(-(T-BT)*1.2);if(T>47)pw*=.8;if(T>38.8&&T<BT)pw*=.75+.25*Math.sin(Math.floor(T*14)*2.7);
  o.pu.pw.value=pw;o.pu.open.value=.75*Math.exp(-Math.pow((T-BT-.2)*1.6,2));o.halo.material.opacity=.34*pw;o.key.intensity=480*pw;o.runes.forEach((r,i)=>r.material.emissiveIntensity=(1.6+1.4*Math.sin(T*2.4-i*.57))*pw+.5);o.rune.material.opacity=.55+.25*Math.sin(T*1.6);
  o.burst.visible=T>BT&&T<47;o.burst.position.set(0,3.1,1.95);o.burst.u.t.value=T-BT;o.spiral.u.a.value=.9*pw;o.orb.visible=false;o.ol.intensity=0;crane.m.visible=false;o.cards.forEach(c=>c.visible=false);
  leo.root.visible=mira.root.visible=false;o.fill.intensity=1.15;grade.uniforms.warm.value=.35;o.fill.color.set(0xa9b4ff);o.fill.position.set(5,8,12)}
const warmFill=k=>{C.fill.color.set(0xffdcc0);C.fill.intensity=k};const portalFill=(k,c=0xffc890)=>{C.fill.color.set(c);C.fill.position.set(-5,6,-9);C.fill.intensity=k};
const front=k=>{C.key.intensity*=k}
function chamberOrb(p,s,t){C.orb.visible=s>.01;C.orb.position.copy(p);C.orb.scale.setScalar(Math.max(.01,s));C.ou.t.value=t;C.oc.m.rotation.set(.12,t*.8,Math.sin(t)*.1);C.oc.set(1,Math.sin(t*3)*.12);C.ol.intensity=2.6*s;C.og.material.opacity=.16+.08*Math.sin(t*5)}
const BT=41.3;
function s1(t){chamber(t);warmFill(1.1);put(leo,C.S,0,0,1.2,Math.PI);leo.arm('R',.05,.12,.25);leo.arm('L',.05,.12,.25);leo.neck.rotation.x=-.2;leo.life(t);const k=ss(-1.5,7.4,t);setCam(mix3(V(-2.4,1.7,16.5),V(-.9,2.7,8.4),k),mix3(V(-.1,4.3,-4),V(-.1,4.7,-4),k),46,t,.035)}
function s2(t){const o=K;o.su.t.value=t;o.dust.u.t.value=t;o.leaves.forEach((c,i)=>{c.rotation.z=Math.sin(t*.8+i)*.025});bench(t);const m=mira.face,l=leo.face;grade.uniforms.warm.value=1;
  if(crane.m.parent!==K.S)K.S.add(crane.m);crane.m.visible=true;
  // Mira's lumpy try, Leo's finished bird
  const sh=pulse(7.2,7.8,10.2,11,t);const a=V(-.62,2.6+.55*sh,1.35);o.crane.set(.38+.04*Math.sin(t*9)*(t<7.4?1:.2));o.crane.m.position.copy(a);o.crane.m.scale.setScalar(.6);o.crane.m.rotation.set(.5,.5+Math.sin(t*2)*.1,.35);
  mira.reach('L',a.clone().add(V(.3,-.12,-.05)));mira.reach('R',a.clone().add(V(-.3,-.1,-.05)));
  const b=V(.95,2.35,1.3);crane.set(1,Math.sin(t*3)*.05);crane.m.position.copy(b);crane.m.scale.setScalar(.5);crane.m.rotation.set(0,-.4,0);leo.reach('R',b.clone().add(V(-.26,-.12,-.05)));leo.reach('L',b.clone().add(V(.26,-.12,-.05)));
  const la=pulse(9.1,9.5,10.6,11.2,t),sad=ss(12.9,14.8,t);mira.neck.rotation.set(lerp(.08,.26,sad)-la*.1,lerp(.4,.12,sad),-.04);leo.neck.rotation.set(-.08+sad*.05,-.45,la*.08);
  for(const c of[mira,leo])c.torso.rotation.x+=Math.abs(Math.sin(t*11+(c===leo)))*.05*la;
  m.smile=lerp(.65,.05,sad);m.browY=.25;m.browA=.2+.6*sad;m.gx=.5*(1-sad);m.gy=.35*sad;m.wet=.5*sad;m.open=1-.95*ss(.4,.8,la);l.smile=lerp(.95,-.25,ss(14.6,15.8,t));l.browA=.7*ss(14.6,15.6,t);l.gx=-.6;l.gy=-.2;l.open=1-.95*ss(.4,.8,la);l.wet=.6*ss(15,16,t);
  m.mouth=Math.max(mouth('mira',t),la*.6);l.mouth=Math.max(mouth('leo',t),la*.5);mira.life(t,1.5);leo.life(t);
  if(t<10.9)setCam(mix3(V(.7,4.2,12.6),V(.25,4,11.2),ss(7,11,t)),V(.05,3.2,0),42,t);else if(t<14.45)setCam(mix3(V(1.7,4.4,9.0),V(1.35,4.3,8.0),ss(10.9,14.5,t)),V(-.35,3.75,.1),40,t);else if(t<15.75)setCam(mix3(V(.9,4.6,7.4),V(.6,4.55,6.6),ss(14.4,15.8,t)),V(-.95,4.2,.2),36,t,.014);else setCam(mix3(V(-.7,4.0,7.0),V(-.4,3.95,6.3),ss(15.7,17,t)),V(1.05,3.55,.2),35,t,.014)}
const LH=V(0,2.42,-.35);
function holdL(t,z=-.35,dir=1,k=1,sk=1){for(const s of[-1,1]){const n=s*dir<0?'L':'R';leo.reach(n,V(s*.42+Math.sin(t*31+s)*.015*sk,2.2+Math.sin(t*37+s*2)*.015*sk,z),k)}}
function s3(t){chamber(t);put(leo,C.S,0,0,.75,Math.PI);const l=leo.face;holdL(t);const orb=ss(17.1,18.4,t)*.9;chamberOrb(LH.clone().add(V(0,.2+Math.sin(t*1.8)*.05,0)),orb,t);
  leo.neck.rotation.x=lerp(.24,.05,ss(22.3,23.2,t));l.smile=lerp(-.35,.35,ss(24.6,26,t));l.browA=.95;l.browY=.35;l.gy=lerp(.55,.15,ss(22.3,23.2,t));l.wet=ss(18.5,21,t);l.tear=ss(22.4,24.6,t);l.tear2=ss(24.6,26.6,t)*.9;l.mouth=mouth('leo',t)*.8;l.open=.88;leo.life(t);
  if(t<20.8||t>=22.6){front(.045);portalFill(.45);C.ol.intensity*=.5}
  if(t<20.8)setCam(mix3(V(1.0,3.9,-5.0),V(.5,3.6,-4.2),ss(17,20.9,t)),V(0,2.55,-.1),36,t,.02);
  else if(t<22.6){warmFill(1.1);setCam(mix3(V(-3.3,3.6,7.0),V(-2.8,3.5,6.4),ss(20.8,22.7,t)),V(.2,3.6,-3),44,t,.025)}
  else setCam(mix3(V(1.0,3.75,-4.9),V(.6,3.65,-3.8),ss(22.6,27,t)),V(-.02,3.45,.4),36,t,.018)}
function s4(t){chamber(t);const f=mira.face,l=leo.face,turn=ss(28.2,29.2,t),run=clamp((t-27)/2.3),mz=lerp(13,3.2,run*(1.2-.2*run));
  put(mira,C.S,0,0,mz,Math.PI);const mv=1-ss(28.9,29.4,t);mira.walk(t*12,mv*.95);for(const n of'RL')mira.arm(n,-.3+Math.sin(t*12+(n==='R'?3.14:0))*.8*mv,.1,.9*mv+.1);mira.torso.rotation.x+=.16*mv;
  const rch=ss(33.0,34.0,t);const orbP=V(0,2.62,lerp(-.35,1.75,turn));orbP.x=Math.sin(turn*Math.PI)*.95;put(leo,C.S,0,0,.75,lerp(Math.PI,0,turn));
  if(turn<.02)holdL(t);else if(turn>.98)holdL(t,1.75,-1);else for(const n of'RL')leo.arm(n,-1.25,-.12,.45);
  chamberOrb(orbP,.9,t);if(rch>0)for(const s of[-1,1])mira.reach(s<0?'L':'R',V(s*.6,2.45,2.0),rch);
  f.browA=.9;f.browY=.5;f.smile=lerp(-.45,.35,ss(35,36.6,t));f.wet=ss(32.6,34.5,t);f.tear=ss(34.6,36.6,t);f.gy=.45;f.mouth=Math.max(mouth('mira',t)*.85,.35*pulse(27.3,27.6,28.6,29.2,t));f.open=.95;f.blank=.1;mira.neck.rotation.x=.2*(1-mv);
  l.browA=.9;l.browY=.45;l.smile=-.4;l.wet=1;l.tear=.95;l.tear2=.7;l.mouth=mouth('leo',t)*.85;l.gy=-.25*turn;l.open=.92;leo.neck.rotation.x=-.12*turn;leo.neck.rotation.y=t<28.2?.5*pulse(27.6,27.9,28.1,28.5,t):0;mira.life(t,2);leo.life(t);
  if(t<29.3){front(.06);portalFill(1.3);C.ol.intensity*=.5;setCam(mix3(V(1.9,3.9,-5.6),V(1.6,3.8,-4.9),ss(27,29.3,t)),V(-.15,3.1,2.4),42,t,.03)}
  else if(t<32.7){warmFill(1.5);C.halo.material.opacity*=.25;C.pu.pw.value*=.65;C.ol.intensity*=.5;mira.root.visible=false;setCam(mix3(V(.7,3.75,7.6),V(.35,3.7,6.6),ss(29.3,32.8,t)),V(0,3.15,.75),36,t,.018)}
  else{front(.03);portalFill(1.6);setCam(mix3(V(-3.5,4.5,-3.0),V(-3.1,4.45,-2.2),ss(32.7,38,t)),V(.3,3.7,2.8),40,t,.016)}}
function s5(t){chamber(t);const f=mira.face,l=leo.face,x=t-BT;put(mira,C.S,0,0,3.2,Math.PI);put(leo,C.S,0,0,.75,0);const up=x>0?ss(0,.5,x)*(1-ss(3.6,5,x)):0;
  for(const s of[-1,1]){mira.reach(s<0?'L':'R',V(s*.62,2.45+up*.5,2.0+up*.3));leo.reach(s<0?'R':'L',V(s*.45,2.2+up*.5,1.7-up*.3))}
  const j=ss(38.8,41.2,t);chamberOrb(V(Math.sin(t*47)*.05*j,2.75+Math.cos(t*41)*.05*j,1.95),x<0?.9+.25*j*(.5+.5*Math.sin(t*30)):0,t);C.ol.intensity*=1+2*j;
  f.browY=.6;f.browA=.7;f.gy=x<0?.5:.05;f.open=x<0?1:lerp(1.08,.9,ss(2,4,x));f.smile=x<0?-.2:lerp(-.05,.75,ss(2.6,5,x));f.wet=x<0?.6:1;f.tear=x<0?.5:ss(1.2,3,x);f.tear2=x<0?0:ss(2.4,4.4,x);f.blank=x<0?.1:0;f.glow=0;f.mouth=x<0?.15*j:.25*pulse(.1,.5,1.6,2.4,x);mira.neck.rotation.x=x<0?.15:lerp(.1,-.1,ss(0,1,x));
  l.browY=.55;l.browA=.6;l.smile=-.1;l.wet=1;l.tear=.9;l.gy=x<0?.4:-.3;l.open=1;l.mouth=.25*j;mira.life(t,x>0?1+2.5*Math.exp(-x):1.5);leo.life(t);
  if(t<BT+.55){warmFill(.8);C.fill.position.set(12,7,3);front(.45);setCam(mix3(V(8.9,3.6,2.6),V(7.6,3.5,2.1),ss(38,41.6,t)),V(0,3.15,1.95),44,t,.02+.12*(x>0?Math.exp(-x*4):.25*j))}
  else{leo.root.visible=false;front(.035);portalFill(1.7);setCam(mix3(V(-1.5,4.7,-4.0),V(-.8,4.55,-2.6),ss(BT+.5,47,t)),V(.02,4.2,2.8),42,t,.018);
    cam.updateMatrixWorld();C.cards.forEach((c,i)=>{const y=x-.75-i*.42;c.visible=y>0&&t<46.95;if(!c.visible)return;const sd=i%2?1:-1;c.position.copy(cam.localToWorld(V(sd*(.86+.05*(i%3)),[1.75,1.55,-.1,-.35,-1.75,-1.6][i]+y*.04,-6.0+y*.05)));c.quaternion.copy(cam.quaternion);c.rotateZ(sd*.07+Math.sin(t+i)*.02);c.rotateY(-sd*.25);c.scale.setScalar(.5+.06*ss(0,.5,y));c.u.a.value=clamp(y/.1);c.u.d.value=1-ss(0,.75,y)})}}
function s6(t){chamber(t);const f=mira.face,l=leo.face;if(crane.m.parent!==C.S)C.S.add(crane.m);crane.set(1,Math.sin(t*2)*.05);crane.m.scale.setScalar(.5);
  if(t>=57.3){crane.m.visible=true;crane.m.material.color.set(0x0b0710);crane.m.material.emissive.set(0xff1020);crane.m.material.emissiveIntensity=.16;const k=ss(57.4,60,t);crane.m.scale.setScalar(lerp(.7,1.35,k));crane.m.position.set(0,5.2+Math.sin(t*2)*.1,lerp(-7,-4.4,k));crane.m.rotation.set(.1,Math.sin(t*1.3)*.6,0);crane.set(1,Math.sin(t*6)*.3);C.pu.pw.value*=.55;C.halo.material.opacity*=.4;setCam(mix3(V(0,3.6,7.5),V(0,4.4,4.6),k),V(0,5.2,-6),44,t,.03);return}
  crane.m.material.color.set(0xffcf2b);crane.m.material.emissive.set(0xffb400);crane.m.material.emissiveIntensity=.3;
  if(t<54.7){const cp=V(0,3.0,2.45);put(mira,C.S,0,0,3.35,Math.PI);put(leo,C.S,0,0,.95,0);mira.reach('R',cp.clone().add(V(.24,-.08,.12)));mira.reach('L',cp.clone().add(V(-.24,-.08,.12)));crane.m.position.copy(cp);crane.m.rotation.set(0,t*.2+.5,0);
    const lk=ss(49.5,50,t);f.smile=lerp(.45,.95,ss(49.3,50.2,t));f.wet=1;f.tear=.95;f.tear2=ss(48.5,50.5,t);f.browA=.6;f.browY=.35;f.gy=lerp(.6,.35,lk);f.mouth=mouth('mira',t)*.8;f.open=.88;mira.neck.rotation.x=lerp(.3,.14,lk);mira.neck.rotation.z=.06*lk;
    l.browY=.7;l.browA=.7;l.smile=lerp(-.1,.8,ss(51.9,52.7,t));l.wet=1;l.tear=ss(50.8,52,t);l.tear2=ss(51.6,52.8,t);l.open=lerp(1.08,.88,ss(52,52.8,t));l.gy=-.2;l.mouth=Math.max(mouth('leo',t)*.8,.25*pulse(50.5,50.7,50.9,51.1,t));leo.neck.rotation.x=-.15;mira.life(t);leo.life(t);
    if(t>=50.7&&t<52.75){warmFill(1.6);mira.root.visible=false;setCam(mix3(V(.5,3.7,6.4),V(.25,3.6,5.5),ss(50.7,52.8,t)),V(0,3.42,.95),35,t,.014)}
    else{leo.root.visible=false;crane.m.visible=true;front(.03);portalFill(1.7);const k=t<50.7?ss(47,50.7,t):ss(52.7,54.7,t);setCam(t<50.7?mix3(V(-1.7,4.7,-3.2),V(-1.2,4.6,-2.4),k):mix3(V(.9,4.6,-2.4),V(.6,4.55,-1.8),k),V(.02,t<50.7?3.95:4.25,3.0),38,t,.016)}
  }else{const h=ss(54.6,55.2,t);put(leo,C.S,0,0,lerp(1.4,1.98,h),0);put(mira,C.S,0,0,3.1,Math.PI);mira.torso.rotation.x=.14*h;const z=leo.root.position.z;for(const s of[-1,1]){mira.reach(s<0?'L':'R',V(s*.28,2.75+s*.18,z-.55),h,V((s<0?1:-1)*1.2,-.5,-.2));leo.reach(s<0?'R':'L',V(s*.5,2.35,3.35),h,V(s*1.1,-.5,0))}
    mira.neck.rotation.set(.3,.35,0);leo.neck.rotation.set(-.05,.75,0);f.open=.05;l.open=.05;f.smile=1;l.smile=1;f.tear=.9;f.browA=.5;f.browY=.3;l.browA=.5;l.tear=.8;l.tear2=.6;mira.life(t);leo.life(t);f.open=l.open=.05;f.wet=l.wet=0;mira.draw(t);leo.draw(t);
    warmFill(1.3);C.fill.position.set(-9,6,-1);front(.12);setCam(mix3(V(-6.2,4.2,.2),V(-8.2,4.6,-.6),ss(54.7,57.4,t)),V(0,3.35,2.5),44,t,.02)}}
export const CAP=[];
function wrap(txt,max){const o=[];let l='';for(const w of txt.split(' ')){const n=l?l+' '+w:w;if(cx.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l);return o}
function captions(t){cx.direction='ltr';cx.textAlign='center';cx.textBaseline='middle';
  for(const c of CAP)if(t>=c.a&&t<c.b){const k=clamp((t-c.a)/.12),s=.9+.1*k*(2-k);cx.save();cx.translate(W/2,1385);cx.scale(s,s);cx.globalAlpha=Math.min(1,k*1.5);
    if(c.w==='sys'){cx.font='600 50px Fredoka';const L=wrap(c.t,720),h=L.length*64+72;let w=0;L.forEach(x=>w=Math.max(w,cx.measureText(x).width));w+=110;cx.fillStyle='rgba(24,14,4,.72)';cx.strokeStyle='#ffc24a';cx.lineWidth=4;cx.beginPath();cx.roundRect(-w/2,-h/2,w,h,20);cx.fill();cx.stroke();cx.fillStyle='#ffdf94';L.forEach((x,i)=>cx.fillText(x,0,(i-(L.length-1)/2)*64+3))}
    else{cx.font='700 68px Fredoka';const L=wrap(c.t,860);cx.lineJoin='round';L.forEach((x,i)=>{const y=(i-(L.length-1)/2)*80;cx.lineWidth=16;cx.strokeStyle='rgba(12,8,20,.92)';cx.strokeText(x,0,y);cx.fillStyle=c.w==='leo'?'#7ff0ea':'#ffe070';cx.fillText(x,0,y)})}cx.restore()}
  const T=[[55.0,57.25,'Some promises are',1400,62,'#fff4d6'],[55.25,57.25,'stronger than magic.',1482,62,'#fff4d6'],[58.75,60,'TO BE CONTINUED',1560,78,'#ffffff']];for(const[a,b,x,y,z,col]of T){const k=ss(a,a+.45,t)*(1-ss(b-.25,b,t));if(k<=0)continue;cx.save();cx.globalAlpha=k;cx.font=`700 ${z}px Fredoka`;cx.lineWidth=14;cx.lineJoin='round';cx.strokeStyle='rgba(10,6,16,.92)';cx.strokeText(x,W/2,y);cx.fillStyle=col;cx.fillText(x,W/2,y);cx.restore()}}
export function renderAt(t){let S=C.S;const g=grade.uniforms;g.flash.value=0;g.sat.value=1.08;g.red.value=0;
  if(t<7)s1(t);else if(t<17){s2(t);S=K.S}else if(t<27)s3(t);else if(t<38)s4(t);else if(t<47)s5(t);else s6(t);
  if(t>6.7&&t<7)g.flash.value=ss(6.7,7.02,t);if(t>=7&&t<7.5)g.flash.value=1-ss(6.9,7.5,t);if(t>BT&&t<BT+1.6)g.flash.value=.85*Math.exp(-(t-BT)*4.5);
  if(t>=57.3)g.red.value=.9;if(t>=38.8&&t<BT)g.red.value=.35*(Math.floor(t*4)%2);
  bloom.strength=S===K.S?.22:.48;bloom.threshold=S===K.S?1.0:.92;g.t.value=t;rp.scene=S;comp.render();
  cx.globalAlpha=1;cx.imageSmoothingQuality='high';cx.drawImage(R.domElement,0,0,W,H);
  const dip=(a,b,c)=>t<a||t>c?0:t<b?ss(a,b-.05,t):1-ss(b,c,t);let bl=Math.max(dip(16.5,17,17.5),dip(57.0,57.3,57.55),ss(59.6,59.95,t));
  if(bl>0){cx.fillStyle=`rgba(0,0,0,${bl})`;cx.fillRect(0,0,W,H)}captions(t)}
