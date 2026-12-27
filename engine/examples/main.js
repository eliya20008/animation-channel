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
  grade=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},warm:{value:0},vg:{value:1},flash:{value:0},sat:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,warm,vg,flash,sat;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.28);c+=mix(vec3(-.006,-.004,.02),vec3(.03,.008,-.02),warm)*(1.-l);vec2 q=(u-.5)*vec2(.85,1.);c*=1.-vg*smoothstep(.3,.78,length(q))*.62;c=mix(c,vec3(1.,.93,.74),flash);c+=(h(u*vec2(1080.,1920.)+fract(t)*91.)-.5)*.018;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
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
  K.dust.u.px.value=700;C.cards.forEach((c,i)=>{K.crane.m.visible=i===0||i===3;const rt=new THREE.WebGLRenderTarget(640,480,{samples:4,colorSpace:THREE.SRGBColorSpace});const[p,l]=poses[i]();mira.life(1.6);leo.life(1.6);c2.position.copy(p);c2.lookAt(l);R.setRenderTarget(rt);R.render(K.S,c2);c.u.m.value=rt.texture});R.setRenderTarget(null);K.crane.m.visible=true;K.dust.u.px.value=H}
const setCam=(p,l,f=42,t=0,a=.02,roll=0)=>{cam.position.copy(p).add(wob(t,a));cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(l.clone().add(wob(t+9,a*.5)));cam.rotation.z+=roll};
const mix3=(a,b,k)=>a.clone().lerp(b,k);
function chamber(t){const o=C;const T=t;o.pu.t.value=T;o.rune.rotation.z=T*.06;o.dust.u.t.value=o.spiral.u.t.value=T;o.rays.forEach(u=>u.t.value=T);o.rocks.forEach(b=>{b.position.y=b.userData.y+Math.sin(T*.7+b.userData.p)*.25;b.rotation.y=T*.1+b.userData.p;b.rotation.x=T*.07});
  const hb=Math.pow(Math.max(0,Math.sin(T*Math.PI*1.1)),8);let pw=1+.1*Math.sin(T*2)+hb*.12;if(T>28.6&&T<34)pw+=.8*Math.exp(-(T-28.6)*1.3);pw*=1-.55*pulse(33.6,34.4,35,36.2,T);if(T>46)pw*=lerp(1,.8,ss(46,49,T));o.pu.pw.value=pw;o.pu.open.value=pulse(34.8,36.4,38.8,40.5,T)*.55+.75*Math.exp(-Math.pow((T-28.9)*1.6,2));
  o.halo.material.opacity=.34*pw;o.key.intensity=480*pw;o.runes.forEach((r,i)=>r.material.emissiveIntensity=(1.6+1.4*Math.sin(T*2.4-i*.57))*pw+.5);o.rune.material.opacity=.55+.25*Math.sin(T*1.6);
  o.burst.visible=T>28.5&&T<35;o.burst.u.t.value=T-28.6;o.spiral.u.a.value=.9*pw;o.orb.visible=false;o.ol.intensity=0;crane.m.visible=false;o.cards.forEach(c=>c.visible=false);
  leo.root.visible=false;o.fill.intensity=1.15;grade.uniforms.warm.value=.35;o.fill.color.set(0xa9b4ff);o.fill.position.set(5,8,12)}
const warmFill=k=>{C.fill.color.set(0xffdcc0);C.fill.intensity=k};const portalFill=(k,c=0xffc890)=>{C.fill.color.set(c);C.fill.position.set(-5,6,-9);C.fill.intensity=k};
const front=k=>{C.key.intensity*=k}
function chamberOrb(p,s,t){C.orb.visible=s>.01;C.orb.position.copy(p);C.orb.scale.setScalar(Math.max(.01,s));C.ou.t.value=t;C.oc.m.rotation.set(.12,t*.8,Math.sin(t)*.1);C.oc.set(1,Math.sin(t*3)*.12);C.ol.intensity=2.6*s;C.og.material.opacity=.16+.08*Math.sin(t*5)}
function s1(t){chamber(t);put(mira,C.S,0,0,1.2,Math.PI);mira.arm('R',.05,.12,.25);mira.arm('L',.05,.12,.25);mira.neck.rotation.x=-.12;mira.life(t,2);
  const k=ss(-1.5,7.4,t);setCam(mix3(V(2.4,2.2,19),V(.9,3.1,10.6),k),mix3(V(.1,4.9,-4),V(.1,5.1,-4),k),46,t,.035)}
function s2(t){const o=K;o.su.t.value=t;o.dust.u.t.value=t;o.leaves.forEach((c,i)=>{c.rotation.z=Math.sin(t*.8+i)*.025});bench(t);const m=mira.face,l=leo.face;grade.uniforms.warm.value=1;
  const fold=ss(7.2,9.2,t)*.0+lerp(.12,.55,ss(7,8.1,t))+.45*ss(8.4,9.3,t),give=ss(9.3,10.1,t);
  const cp=mix3(V(-.28,2.75,1.35),V(.72,2.72,1.38),give);cp.y+=Math.sin(give*Math.PI)*.22;o.crane.set(fold,Math.sin(t*5)*.08*ss(9.8,10.2,t)*(1-ss(11,12,t)));o.crane.m.position.copy(cp);o.crane.m.scale.setScalar(.62);o.crane.m.rotation.set(.25*(1-fold),lerp(.2,-.5,give)+Math.sin(t*2)*.1,0);
  const busy=Math.sin(t*9)*.08*(1-ss(9,9.4,t));mira.reach('L',cp.clone().add(V(.2+busy,-.12,-.05)),1-ss(10,10.7,t));mira.reach('R',cp.clone().add(V(-.42-busy,-.1,-.05)),1-ss(9.5,10.3,t));
  leo.reach('R',cp.clone().add(V(-.32,-.14,-.05)),ss(9.2,9.9,t));leo.reach('L',cp.clone().add(V(.36,-.14,-.05)),ss(9.2,9.9,t));
  const ruf=pulse(11.9,12.5,13.7,14.4,t);mira.reach('L',V(.62+Math.sin(t*13)*.09*ruf,4.75,.35),ruf,V(1,.2,1));leo.neck.rotation.z=ruf*(.1+Math.sin(t*13)*.05);
  const lk=ss(8.9,9.6,t);mira.neck.rotation.set(lerp(.3,.05,lk),lerp(.15,.42,lk),-.04);leo.neck.rotation.x=lerp(.22,-.1,lk);leo.neck.rotation.y=lerp(-.3,-.45,lk);
  const la=pulse(8.1,8.5,9.1,9.6,t)+pulse(13.9,14.3,15.4,16,t);for(const c of[mira,leo]){c.torso.rotation.x+=Math.abs(Math.sin(t*11+(c===leo)))*.05*la;c.neck.rotation.x-=la*.1}
  m.smile=.8;l.smile=.95;m.open=1-.95*ss(.3,.7,la);l.open=1-.95*ss(.3,.7,la);m.gx=.6*lk;m.gy=.4*(1-lk);l.gx=-.6*lk;l.gy=lerp(.5,-.3,lk);
  const ask=pulse(9.5,9.8,11.5,12,t);l.browY=.5*ask;l.browA=.45*ask;l.smile-=.35*ask;m.mouth=Math.max(mouth('mira',t),la*.7);l.mouth=Math.max(mouth('leo',t),la*.8);m.browY=.2+.3*ruf;mira.life(t,1.5);leo.life(t);
  const k=ss(7,16,t);if(t<9.45)setCam(mix3(V(.8,4.2,12.8),V(.35,4,11.6),k*2),V(.05,3.15,0),42,t);else if(t<11.75)setCam(mix3(V(-1.7,4.1,8.6),V(-1.5,3.95,7.7),ss(9.4,11.8,t)),V(.72,3.45,.2),38,t);else setCam(mix3(V(1.1,4.05,11.4),V(.7,3.95,10.2),ss(11.7,16,t)),V(-.05,3.4,0),41,t)}
const OH=V(0,3.0,-.62);
function hold(t,shake=1,y=0){for(const s of[-1,1]){const n=s<0?'L':'R';const j=V(Math.sin(t*31+s)*.018,Math.sin(t*37+s*2)*.02,0).multiplyScalar(shake);mira.reach(n,V(s*.5,2.62+y,-.62).add(j))}}
function s3(t){chamber(t);put(mira,C.S,0,0,.75,Math.PI);const f=mira.face;hold(t);const orb=ss(16.3,17.8,t);chamberOrb(OH.clone().add(V(0,.32+Math.sin(t*1.8)*.05,0)),orb,t);
  mira.neck.rotation.x=lerp(.28,.12,ss(21.6,22.4,t));mira.torso.rotation.x=.04;f.smile=-.45;f.browA=.95;f.browY=.35;f.gy=lerp(.65,.3,ss(21.5,22.5,t));f.wet=ss(18,21,t);f.tear=ss(21,23.6,t);f.tear2=ss(23.4,25.8,t)*.8;f.mouth=mouth('mira',t)*.75;f.open=.88;C.fill.intensity=.5;mira.life(t);
  if(t<19.3||t>=21.05){front(.045);portalFill(.35)}
  if(t<19.3)setCam(mix3(V(.9,4.5,-5.3),V(.45,4.25,-4.5),ss(16,19.4,t)),V(0,2.95,-.35),36,t,.02);
  else if(t<21.05)setCam(mix3(V(3.4,4.3,7.2),V(2.9,4.2,6.6),ss(19.3,21.2,t)),V(-.25,3.7,-3),44,t,.025);
  else setCam(mix3(V(-1.15,4.6,-5.6),V(-.7,4.5,-4.3),ss(21,26,t)),V(.02,4.28,.3),37,t,.018)}
function s4(t){chamber(t);put(mira,C.S,0,0,.75,Math.PI);const f=mira.face,rel=ss(27,27.7,t);hold(t,1-rel,rel*.55);
  const dn=ss(30.6,32.4,t);for(const n of'RL'){const a=mira.arms[n];const q1=a.u.quaternion.clone(),q2=a.l.quaternion.clone();mira.arm(n,-.05,.1,.15);a.u.quaternion.slerp(q1,1-dn);a.l.quaternion.slerp(q2,1-dn)}
  const fl=ss(27.4,28.7,t);const p=mix3(OH.clone().add(V(0,.32+rel*.5,0)),C.PC.clone().add(V(0,0,.4)),fl);p.y+=Math.sin(fl*Math.PI)*.7;chamberOrb(p,t<28.7?1+fl*.3:0,t);
  const e=ss(31.4,33,t);mira.neck.rotation.x=lerp(.1,-.08,rel)+e*.12;f.smile=lerp(-.45,-.05,e);f.browA=.95*(1-e);f.browY=.3*(1-e);f.wet=1-e;f.tear=.99*(1-e*.0)*(1-ss(32,33,t));f.tear2=.8*(1-ss(32,33,t));f.blank=ss(32,33.2,t);f.gy=.1;f.open=t>31.2&&t<32.2?lerp(1,.05,pulse(31.2,31.6,31.8,32.2,t)):.95;C.fill.intensity=lerp(.6,1.3,e);mira.life(t,1+3*Math.exp(-Math.pow(t-29.2,2)));
  // orbit
  const a=lerp(-2.05,Math.PI*1.18,ss(25.2,32.4,t)),r=lerp(9.6,8.4,ss(26,29,t))-lerp(0,3.2,ss(31,33.4,t));
  const pos=V(Math.sin(a)*r,lerp(3.4,4.5,ss(26,32,t)),.75+Math.cos(a)*r*(Math.cos(a)<0?.72:1));setCam(pos,V(0,lerp(3.9,4.15,ss(29.4,32.4,t)),.75-1.9*Math.max(0,Math.cos(a))),44,t,.02+.11*Math.exp(-Math.max(0,t-28.6)*2)*(t>28.6));
  front(lerp(1,.11,ss(-.1,.75,-Math.cos(a))));
  // memories, one by one, floating beside her in view
  const fw=V(0,0,0);cam.updateMatrixWorld();C.cards.forEach((c,i)=>{const s=28.75+i*.52,x=t-s;c.visible=x>0&&x<1.25;if(!c.visible)return;const sd=i%2?1:-1;const lp=V(sd*(.5+.05*(i%3)),[1.6,-1.6,1.5,-1.65,1.65,-1.5][i]+x*.18,-6.1+x*.5);c.position.copy(cam.localToWorld(lp));c.quaternion.copy(cam.quaternion);c.rotateZ(sd*.07);c.rotateY(-sd*.18);c.scale.setScalar(.62+.1*ss(0,.4,x));c.u.a.value=clamp(x/.14);c.u.d.value=clamp((x-.5)/.7)})}
function s5(t){chamber(t);put(mira,C.S,0,0,3.2,Math.PI);const f=mira.face,l=leo.face;warmFill(1.5);
  leo.root.parent!==C.S&&C.S.add(leo.root);const run=clamp((t-37.1)/2.35),z=lerp(-7.1,.75,run<1?run*(1.15-.15*run):1),y=z<-5?1.4*clamp(1,0,1):z<-3.9?lerp(1.4,0,(z+5)/1.1):0;
  put(leo,C.S,0,Math.max(0,y),z,0);leo.root.visible=t>35.2;const mv=ss(37,37.3,t)*(1-ss(39.2,39.7,t));leo.walk((t-37)*12.5,mv*.95);
  const op=ss(37.5,38.3,t)*(1-ss(43.6,45.6,t))*(t>39.95&&t<43.65?.4:1);const drop=ss(43.4,45.8,t);
  for(const n of'RL'){leo.arm(n,-.3+Math.sin((t-37)*12.5+(n==='R'?3.14:0))*.5*mv*(1-op),.1,.3);const q=leo.arms[n].u.quaternion.clone(),q2=leo.arms[n].l.quaternion.clone();leo.arm(n,-1.35,.62,.25);leo.arms[n].u.quaternion.slerp(q,1-op);leo.arms[n].l.quaternion.slerp(q2,1-op)}
  leo.torso.rotation.x+=.16*mv+.05*drop;l.smile=lerp(1,-.55,ss(43.3,44.8,t));l.mouth=Math.max(mouth('leo',t),.5*pulse(37.2,37.6,41.2,43.4,t));l.browY=lerp(.5,.35,drop);l.browA=lerp(0,1,ss(43.2,44.6,t));l.wet=ss(44,46.5,t);l.open=lerp(1,.86,drop);l.gy=lerp(-.3,.15,drop);leo.neck.rotation.x=lerp(-.17,.06,drop);
  const bk=ss(40,40.9,t);mira.root.position.z=3.2+bk*1.25;mira.legs.R.u.rotation.x=.4*pulse(40,40.4,40.5,40.9,t);mira.legs.L.u.rotation.x=-.25*bk;mira.legs.L.l.rotation.x=.12*bk;mira.torso.rotation.x=-.07*bk;
  mira.reach('R',mira.root.position.clone().add(V(.35,3.15,-1.0)),bk*.95);mira.reach('L',mira.root.position.clone().add(V(-.42,2.85,-1.05)),bk*.95);
  f.blank=.45;f.smile=-.2-.15*bk;f.browY=.25+.6*bk;f.browA=.65*bk;f.open=.95+.12*bk;f.gy=.35;f.mouth=Math.max(mouth('mira',t)*.75,.22*pulse(39.8,40.2,40.8,41.2,t));mira.neck.rotation.x=.14;mira.neck.rotation.y=.12*bk;mira.life(t);leo.life(t);
  if(t<37.35)setCam(mix3(V(1.9,4.6,11.4),V(1.15,4.2,8.6),ss(34.7,37.6,t)),V(-.1,3.9,-5),42,t,.025);
  else if(t<39.95)setCam(mix3(V(-.7,1.9,4.7),V(-.9,2.3,8.2),ss(37.3,39.8,t)),V(0,3,z),46,t,.035);
  else if(t<43.65)setCam(mix3(V(-3.3,4.5,-3.4),V(-3.0,4.5,-2.3),ss(39.9,43.7,t)),V(.35,3.85,3.9),40,t,.022);
  else setCam(mix3(V(.55,3.65,6.6),V(.25,3.6,5.3),ss(43.6,48,t)),V(0,3.38,.75),36,t,.014);
  if(t>=39.95&&t<43.65){front(.05);portalFill(1.5)}if(t>37.3&&t<39.95){C.halo.material.opacity*=.25;C.pu.pw.value*=.72;C.pu.open.value*=.4}mira.root.visible=t<37.35||(t>=39.95&&t<43.65)}
function s6(t){chamber(t);warmFill(1.6);crane.m.visible=t>48.75;crane.m.parent!==C.S&&C.S.add(crane.m);crane.m.scale.setScalar(.5);crane.set(1,Math.sin(t*2)*.05);const f=mira.face,l=leo.face;
  if(t<55.95){put(mira,C.S,0,0,3.35,Math.PI);put(leo,C.S,0,0,.95,0);
    const pk=pulse(48,48.45,48.75,49.4,t),of=ss(48.8,49.6,t),gv=ss(49.7,50.5,t);const pocket=V(-.62,1.95,1.45);const cp=mix3(mix3(pocket,V(0,2.85,2.05),of),V(0,3.0,2.35),gv);
    leo.arm('L',-.15,.1,.25);leo.reach('R',mix3(pocket,cp.clone().add(V(-.1,-.02,-.1)),of),Math.max(pk,of)*(1-ss(51.2,52,t)*.0));leo.reach('L',cp.clone().add(V(.2,-.02,-.1)),of*(1-ss(50.8,51.6,t)));
    if(t>51){const q=ss(51,51.7,t);const c2=V(0,3.02,2.55);cp.lerp(c2,q)}
    mira.arm('L',-.15,.1,.3);mira.reach('R',cp.clone().add(V(.24,-.08,.12)),ss(49.9,50.7,t));mira.reach('L',cp.clone().add(V(-.24,-.08,.12)),ss(50.2,51,t));
    if(t>51.1){const q=ss(51.1,51.9,t);leo.arm('R',-.35*(1-q)-.1,.08,.5*(1-q)+.15)}
    crane.m.position.copy(cp);crane.m.rotation.set(0,t*.25-12.2,0);
    const sm=ss(53,54.2,t);l.wet=1;l.tear=ss(52.6,54,t);l.tear2=ss(53.8,55.4,t);l.browA=lerp(1,.75,sm);l.browY=.35;l.smile=lerp(-.35,.9,sm);l.gy=t<49.4?.5:-.15;l.gx=t<48.9?-.35:0;l.open=lerp(.88,.8,sm);l.mouth=mouth('leo',t)*.75;leo.neck.rotation.x=lerp(.16,-.16,ss(49.2,49.9,t));
    f.blank=lerp(.45,.1,ss(50,51.5,t));f.smile=lerp(-.05,.7,ss(50.2,51,t));f.browY=.4;f.browA=.25;f.gy=t<51.5?.6:.35;f.mouth=mouth('mira',t)*.8;mira.neck.rotation.x=lerp(.3,.16,ss(51.4,51.8,t));mira.neck.rotation.z=.05;mira.life(t);leo.life(t);mira.root.visible=t>=49.75;if(t>=49.75&&t<53.3){front(.03);portalFill(1.6)}
    if(t<49.75)setCam(mix3(V(.9,3.35,6.4),V(.55,3.45,5.7),ss(48,49.8,t)),V(-.05,2.95,.95),38,t,.016);
    else if(t<53.3)setCam(mix3(V(-3.5,4.5,-2.9),V(-3.2,4.5,-2.3),ss(49.7,53,t)),V(.3,3.65,2.9),39,t,.018);
    else{mira.root.visible=false;crane.m.visible=false;setCam(mix3(V(.45,3.7,6.5),V(.2,3.62,5.5),ss(53,56,t)),V(0,3.42,.95),35,t,.014)}
  }else{put(mira,C.S,-.98,0,-5.9,.1);put(leo,C.S,1.0,0,-5.9,-.1);mira.sit(1.66);leo.sit(1.58/.8);for(const c of[mira,leo])for(const n of'RL'){c.legs[n].u.rotation.x=-1.42;c.legs[n].l.rotation.x=1.0}
    mira.torso.rotation.y=.22;leo.torso.rotation.y=-.25;const cp=V(.02,2.72,-4.75);crane.m.visible=true;crane.m.position.copy(cp);crane.m.rotation.set(0,.4,0);mira.reach('L',cp.clone().add(V(-.2,-.2,-.08)));mira.arm('R',-.5,.08,.7);leo.reach('R',cp.clone().add(V(.24,-.2,-.08)));leo.arm('L',-.5,.08,.7);
    mira.neck.rotation.set(.12,.3,-.1);leo.neck.rotation.set(-.06,-.35,.1);f.smile=.9;l.smile=1;f.gx=.4;l.gx=-.4;l.wet=.6;f.browY=.2;l.browA=.3;mira.life(t);leo.life(t);
    const k=clamp((t-55.95)/4.05);setCam(mix3(V(3.4,4.3,3.2),V(.6,5.0,12.5),k*(1.35-.35*k)),mix3(V(0,3.0,-5.6),V(0,4.7,-6.5),k),42,t,.02)}}
export const CAP=[];
function wrap(txt,max){const o=[];let l='';for(const w of txt.split(' ')){const n=l?l+' '+w:w;if(cx.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l);return o}
function captions(t){cx.direction='ltr';cx.textAlign='center';cx.textBaseline='middle';
  for(const c of CAP)if(t>=c.a&&t<c.b){const k=clamp((t-c.a)/.12),s=.9+.1*k*(2-k);cx.save();cx.translate(W/2,1385);cx.scale(s,s);cx.globalAlpha=Math.min(1,k*1.5);
    if(c.w==='sys'){cx.font='600 50px Fredoka';const L=wrap(c.t,720),h=L.length*64+72;let w=0;L.forEach(x=>w=Math.max(w,cx.measureText(x).width));w+=110;cx.fillStyle='rgba(24,14,4,.72)';cx.strokeStyle='#ffc24a';cx.lineWidth=4;cx.beginPath();cx.roundRect(-w/2,-h/2,w,h,20);cx.fill();cx.stroke();cx.fillStyle='#ffdf94';L.forEach((x,i)=>cx.fillText(x,0,(i-(L.length-1)/2)*64+3))}
    else{cx.font='700 68px Fredoka';const L=wrap(c.t,860);cx.lineJoin='round';L.forEach((x,i)=>{const y=(i-(L.length-1)/2)*80;cx.lineWidth=16;cx.strokeStyle='rgba(12,8,20,.92)';cx.strokeText(x,0,y);cx.fillStyle=c.w==='leo'?'#7ff0ea':'#ffe070';cx.fillText(x,0,y)})}cx.restore()}
  const T=[[56.25,'She lost every memory of him.',800],[57.45,'Now they could make new ones.',890]];for(const[a,x,y]of T){const k=ss(a,a+.6,t);if(k<=0)continue;cx.save();cx.globalAlpha=k*(1-ss(59.35,59.85,t));cx.font='600 62px Fredoka';cx.shadowColor='rgba(0,0,0,.95)';cx.shadowBlur=26;cx.lineWidth=10;cx.lineJoin='round';cx.strokeStyle='rgba(10,6,16,.8)';const yy=1440+(y-800)+(1-k)*18;cx.strokeText(x,W/2,yy);cx.fillStyle='#fff4d6';cx.fillText(x,W/2,yy);cx.restore()}}
export function renderAt(t){let S=C.S;grade.uniforms.flash.value=0;grade.uniforms.sat.value=1.08;
  if(t<7)s1(t);else if(t<16){s2(t);S=K.S}else if(t<26)s3(t);else if(t<35)s4(t);else if(t<48)s5(t);else s6(t);
  if(t>28.6&&t<30)grade.uniforms.flash.value=.85*Math.exp(-(t-28.6)*5);if(t>=7&&t<7.5)grade.uniforms.flash.value=1-ss(6.9,7.5,t);if(t>6.7&&t<7)grade.uniforms.flash.value=ss(6.7,7.02,t);
  if(t>32&&t<35.3)grade.uniforms.sat.value=lerp(1.08,.6,pulse(32,33.6,34.9,35.3,t));if(t>43.6&&t<48)grade.uniforms.sat.value=lerp(1.08,.78,ss(43.6,45,t));
  bloom.strength=S===K.S?.22:.48;bloom.threshold=S===K.S?1.0:.92;grade.uniforms.t.value=t;rp.scene=S;comp.render();
  cx.globalAlpha=1;cx.imageSmoothingQuality='high';cx.drawImage(R.domElement,0,0,W,H);
  let bl=0;if(t>15.2&&t<16)bl=ss(15.2,15.5,t);if(t>=16&&t<16.5)bl=1-ss(16,16.5,t);if(t>59.1)bl=ss(59.1,59.9,t);if(t>34.55&&t<35)bl=ss(34.55,34.95,t);if(t>=35&&t<35.5)bl=1-ss(35,35.5,t);
  if(bl>0){cx.fillStyle=`rgba(0,0,0,${bl})`;cx.fillRect(0,0,W,H)}captions(t)}
