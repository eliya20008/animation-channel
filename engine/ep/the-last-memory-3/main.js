import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {V,Character,Crane,clamp,lerp,ss} from '../../src/rig.js';
import {buildChamber,buildPark,dust} from '../../src/worlds.js';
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
  memories();extras();return {gpu:gpuName()}}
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
  const hb=Math.pow(Math.max(0,Math.sin(T*Math.PI*1.1)),8);let pw=1+.1*Math.sin(T*2)+hb*.12;if(T>BT&&T<50)pw+=.6*Math.exp(-(T-BT)*1.2);if(T<BT)pw*=.85;
  o.pu.pw.value=pw;o.pu.open.value=.75*Math.exp(-Math.pow((T-BT-.2)*1.6,2));o.halo.material.opacity=.34*pw;o.key.intensity=480*pw;o.runes.forEach((r,i)=>r.material.emissiveIntensity=(1.6+1.4*Math.sin(T*2.4-i*.57))*pw+.5);o.rune.material.opacity=.55+.25*Math.sin(T*1.6);
  o.burst.visible=T>BT&&T<50;o.burst.position.set(0,3.2,-.3);o.burst.u.t.value=T-BT;o.spiral.u.a.value=.9*pw;o.orb.visible=false;o.ol.intensity=0;crane.m.visible=false;o.cards.forEach(c=>c.visible=false);
  leo.root.visible=mira.root.visible=kp.root.visible=false;wisp.visible=wispK.visible=false;o.fill.intensity=1.15;grade.uniforms.warm.value=.35;o.fill.color.set(0xa9b4ff);o.fill.position.set(5,8,12)}
const warmFill=k=>{C.fill.color.set(0xffdcc0);C.fill.intensity=k};const portalFill=(k,c=0xffc890)=>{C.fill.color.set(c);C.fill.position.set(-5,6,-9);C.fill.intensity=k};
const front=k=>{C.key.intensity*=k}
function chamberOrb(p,s,t){C.orb.visible=s>.01;C.orb.position.copy(p);C.orb.scale.setScalar(Math.max(.01,s));C.ou.t.value=t;C.oc.m.rotation.set(.12,t*.8,Math.sin(t)*.1);C.oc.set(1,Math.sin(t*3)*.12);C.ol.intensity=2.6*s;C.og.material.opacity=.16+.08*Math.sin(t*5)}
const BT=45;
let kp,wisp,wispK;const tint=[];
function extras(){kp=new Character('mira');C.S.add(kp.root);const seen=new Set();kp.root.traverse(o=>{const m=o.material;if(!m||seen.has(m))return;seen.add(m);const base=m.color.clone(),x=m.color.getHexString();const d=new THREE.Color(m.map?0xcfcfe0:{f7bd1e:0x241a3a,dc9d0c:0x181028,'5e3520':0xd5d3e6,f2bd94:0xb8b2cc,'23252e':0x0f0c18}[x]??0x6a6480);m.alphaHash=true;tint.push([m,base,d])});
  leo.mats=new Set();leo.root.traverse(o=>o.material&&leo.mats.add(o.material));leo.mats.forEach(m=>{if(!m.map)m.alphaHash=true});
  wisp=dust(90,[2.2,4.6,1.6],.05,0xffc04a,0);wispK=dust(160,[2.6,6,2],.055,0xffc860,0);C.S.add(wispK)}
const kTint=k=>tint.forEach(([m,a,d])=>m.color.copy(d).lerp(a,k));
const kFade=o=>tint.forEach(([m])=>m.opacity=o);
const lFade=o=>leo.mats.forEach(m=>m.opacity=m.map?Math.min(1,o+.12):o);
function lw(S,t,a){if(wisp.parent!==S)S.add(wisp);wisp.visible=a>0;wisp.position.copy(leo.root.position);wisp.u.t.value=t*2.2;wisp.u.a.value=a}
const blackC=(k=1)=>{crane.m.material.color.set(0x0b0710);crane.m.material.emissive.set(0xff1020);crane.m.material.emissiveIntensity=.16*k},goldC=()=>{crane.m.material.color.set(0xffcf2b);crane.m.material.emissive.set(0xffb400);crane.m.material.emissiveIntensity=.35};
const cIn=S=>{if(crane.m.parent!==S)S.add(crane.m);crane.m.visible=true};
const flick=t=>.5+.5*Math.sin(t*9)*Math.sin(t*5.3+1);
function s1(t){chamber(t);cIn(C.S);blackC();const k=ss(-1,7,t);crane.set(1,Math.sin(t*7)*.35);crane.m.scale.setScalar(lerp(.9,1.5,k));crane.m.position.set(Math.sin(t*.9)*.5,5.0+Math.sin(t*1.7)*.25,lerp(-5.5,3.4,k));crane.m.rotation.set(.12,Math.sin(t*.8)*.5,Math.sin(t*1.1)*.12);C.pu.pw.value*=.7;C.halo.material.opacity*=.5;setCam(mix3(V(.6,3.2,14),V(0,4.6,9.4),k),mix3(V(0,5.2,-6),V(0,5.0,0),k),44,t,.035)}
function s2(t){const o=K;o.su.t.value=t;o.dust.u.t.value=t;o.crane.m.visible=false;o.leaves.forEach((c,i)=>{c.rotation.z=Math.sin(t*.8+i)*.025});bench(t);const m=mira.face,l=leo.face;grade.uniforms.warm.value=1;
  const f=ss(7.4,9.5,t);lFade(lerp(1,.8,f)-.14*f*flick(t));lw(K.S,t,f);
  leo.reach('R',V(.85,2.95,1.25));leo.reach('L',V(1.5,2.95,1.25));leo.neck.rotation.set(lerp(.3,-.05,ss(9.6,10.2,t)),lerp(-.1,-.45,ss(9.6,10.2,t)),0);
  const rc=ss(10.7,11.3,t);mira.reach('L',V(.62,3.2,.55),rc);mira.neck.rotation.set(.12,lerp(.45,.4,rc),0);
  const up=ss(13,13.5,t);l.gy=lerp(.5,-.2,ss(9.6,10.2,t));l.gx=-.3;l.browA=.95;l.browY=.45;l.smile=-.35;l.wet=.8;l.mouth=mouth('leo',t)*.85;m.browA=.9;m.browY=.5;m.smile=-.4;m.wet=ss(10.5,12,t);m.tear=ss(11.5,13,t)*.9;m.gx=.5*(1-up);m.gy=.15-.5*up;m.open=1.05;m.mouth=mouth('mira',t)*.9;
  if(up>0){for(const c of[mira,leo]){c.neck.rotation.x=lerp(c.neck.rotation.x,-.2,up);c.neck.rotation.y*=1-.7*up}l.gx*=1-up;l.gy=lerp(l.gy,-.5,up)}
  mira.life(t,1.5);leo.life(t);crane.m.visible=false;
  if(t<10.6)setCam(mix3(V(1.9,4.0,9.6),V(1.5,3.9,8.2),ss(7,10.6,t)),V(.45,3.25,.1),40,t);
  else if(t<13)setCam(mix3(V(.7,4.6,8.0),V(.4,4.55,7.0),ss(10.6,13,t)),V(-.65,4.0,.2),38,t,.02);
  else{cIn(K.S);blackC(.5);const k=ss(13,14.4,t);crane.m.scale.setScalar(.95);crane.m.position.set(.05,lerp(9,5.75,k)+Math.sin(t*2)*.1,3.2);crane.m.rotation.set(-.15,Math.PI+Math.sin(t)*.3,0);crane.set(1,Math.sin(t*8)*.35);grade.uniforms.warm.value=lerp(1,.3,k);setCam(mix3(V(0,2.9,13.4),V(0,3.1,12.2),ss(13,18,t)),V(.05,4.3,0),44,t,.025)}}
const duo=(z=2.6)=>{put(mira,C.S,-1.0,0,z,Math.PI);put(leo,C.S,1.0,0,z,Math.PI);const h=V(.12,1.75,z-.35);mira.arm('L',0,.08,.15);leo.arm('L',.05,.08,.2);mira.arm('R',.05,.08,.2);leo.arm('R',.05,.08,.2);mira.reach('L',h);leo.reach('R',h)};
function s3(t){chamber(t);duo();const f=mira.face,l=leo.face;lFade(.82-.16*flick(t));lw(C.S,t,1);
  const a=ss(18.6,19.2,t),b=ss(23,23.6,t);leo.neck.rotation.y=.55*a*(1-.3*b);leo.neck.rotation.x=-.15*a;mira.neck.rotation.y=-.5*ss(19.4,20.2,t)*(1-ss(25.6,26.4,t));mira.neck.rotation.x=.14;
  l.browA=.85;l.browY=.4;l.smile=lerp(-.1,.35,ss(21,22.5,t));l.wet=1;l.tear=ss(20,22,t);l.gx=-.35;l.mouth=mouth('leo',t)*.8;l.open=.92;
  f.browA=lerp(.9,-.35,b);f.browY=.3-.2*b;f.smile=-.4;f.wet=1;f.tear=ss(20.5,22.5,t);f.tear2=ss(22.5,24.5,t);f.mouth=mouth('mira',t)*.9;f.gx=.35*(1-ss(25.6,26.2,t));f.gy=.2;mira.life(t);leo.life(t);front(.05);portalFill(1.5,0xffa890);
  if(t<22.9)setCam(mix3(V(2.0,3.9,-4.6),V(1.6,3.75,-3.3),ss(18,23,t)),V(.75,3.35,2.6),42,t,.02);
  else if(t<26)setCam(mix3(V(-1.9,4.6,-4.2),V(-1.4,4.5,-2.9),ss(22.9,26,t)),V(-.85,4.05,2.6),40,t,.018);
  else{C.key.intensity*=16;C.fill.position.set(5,8,12);C.pu.open.value=.5*ss(26,28,t);setCam(mix3(V(.4,2.6,13.5),V(0,3.0,11.6),ss(26,28,t)),V(0,4.4,-3),46,t,.04)}}
function kWalk(t){const u=clamp((t-28)/3.2),z=lerp(-7.0,-1.2,u*(1.25-.25*u)),y=z<-5.4?1.25:z<-3.6?lerp(1.25,0,(z+5.4)/1.8):0;put(kp,C.S,0,y,z,0);kp.walk(t*5.5,(1-ss(30.9,31.3,t))*.55);for(const n of'RL')kp.arm(n,.05,.1,.15)}
function kFace(t){const f=kp.face;f.blank=.85;f.blush=0;f.browA=.5;f.browY=.1;f.smile=-.25;f.mouth=mouth('keeper',t)*.75;f.open=.86;f.wet=ss(35,37,t)*.8;return f}
function s4(t){chamber(t);kWalk(t);kTint(0);kFade(1);duo();const f=mira.face,l=leo.face;lFade(.82-.16*flick(t));lw(C.S,t,1);kp.root.visible=true;const kf=kFace(t);kf.tear=ss(36.6,38.4,t);
  f.browA=lerp(-.1,.8,ss(33.5,34.5,t));f.browY=.35;f.open=1.1;f.smile=-.25;f.mouth=Math.max(mouth('mira',t)*.9,.25*pulse(34.2,34.5,35,35.6,t));f.wet=.5;f.gy=.05;mira.neck.rotation.x=.05;l.browY=.6;l.browA=.4;l.open=1.08;l.gy=-.3;l.smile=-.15;leo.neck.rotation.x=-.18;kp.neck.rotation.x=lerp(.18,-.02,ss(30.8,31.6,t));
  mira.life(t);leo.life(t);kp.life(t,2);
  if(t<30.7){mira.root.visible=leo.root.visible=wisp.visible=false;C.pu.open.value=.35;warmFill(.9);C.fill.color.set(0xc9b8ff);setCam(mix3(V(.9,2.2,5.6),V(.5,2.9,5.2),ss(28,30.7,t)),mix3(V(0,4.0,-6),V(0,3.4,-2),ss(28,30.7,t)),44,t,.03)}
  else if(t<32.4||(t>=34.7&&t<36)){kp.root.visible=false;front(.05);portalFill(1.5,0xffc0b0);setCam(mix3(V(-.7,4.2,-6.4),V(-.3,4.1,-5.8),ss(30.7,36,t)),V(0,3.45,2.6),48,t,.02)}
  else{mira.root.visible=leo.root.visible=wisp.visible=false;warmFill(1.5);C.fill.color.set(0xe0d4ff);C.halo.material.opacity*=.3;C.pu.pw.value*=.6;const k=ss(32.4,39,t);setCam(mix3(V(.8,4.55,5.0),V(.35,4.4,3.5),k),V(0,4.05,-1.2),37,t,.016)}}
function s5(t){chamber(t);kp.root.visible=true;put(kp,C.S,0,0,-1.2,0);const u=ss(39.2,41,t),z=lerp(2.6,1.0,u);put(leo,C.S,lerp(1,0,u),0,z,Math.PI);const x=t-BT,l=leo.face;leo.walk(t*8,.55*pulse(39,39.4,40.7,41.1,t));
  const g=ss(43.6,44.5,t);const cp=mix3(V(0,2.75,z-1.0),V(0,2.95,-.25),g);cIn(C.S);goldC();crane.m.scale.setScalar(.5);crane.set(1,Math.sin(t*2)*.05);crane.m.position.copy(cp);crane.m.rotation.set(0,.6+t*.15,0);
  const r=ss(38.6,39.1,t);for(const s of[-1,1])leo.reach(s<0?'L':'R',cp.clone().add(V(s*.22,-.08,.12)),r*(1-ss(44.6,45.1,t)));const kr=ss(43.2,44.2,t);for(const s of[-1,1])kp.reach(s<0?'R':'L',cp.clone().add(V(s*.24,-.08,-.12)),kr);
  const c=ss(.2,1.7,x),f=kFace(t);kTint(c);f.blank=.85*(1-c);f.blush=.25*c;f.tear=1;f.tear2=ss(43.5,45.5,t);f.wet=1;f.smile=lerp(-.2,.85,ss(.4,1.8,x));f.browA=.75;f.browY=.35;f.gy=lerp(.5,.15,ss(1.4,2,x));f.open=.9;kp.neck.rotation.x=lerp(.25,.05,ss(1.4,2,x));
  const go=ss(3.5,4.9,x);kFade(1-go);wispK.visible=x>.3;wispK.position.set(0,.2,-1.2);wispK.u.t.value=t*(1.5+go*2);wispK.u.a.value=ss(.3,1,x)*(1+go);crane.m.scale.setScalar(.5*(1-ss(4,4.8,x)));
  const fd=x<0?.78-.16*flick(t):lerp(.7,1,ss(.3,2,x));lFade(fd);lw(C.S,t,x<0?1:1-ss(1,2,x));l.browA=.7;l.browY=.35;l.smile=.45;l.wet=1;l.tear=.8;l.gy=-.35;l.mouth=mouth('leo',t)*.8;leo.neck.rotation.x=-.16;leo.life(t);kp.life(t,1.5+go*2);
  if(t<40.9){kp.root.visible=false;front(.05);portalFill(1.6);setCam(mix3(V(.9,3.9,-5.4),V(.6,3.8,-4.6),ss(39,40.9,t)),V(lerp(.6,0,u),3.3,z),42,t,.02)}
  else if(t<43.1){kp.root.visible=false;front(.04);portalFill(1.7);setCam(mix3(V(.7,3.85,-4.5),V(.35,3.75,-3.7),ss(40.9,43.1,t)),V(0,3.15,1.0),36,t,.014)}
  else if(x<.45){warmFill(.9);C.fill.position.set(12,7,1);front(.45);setCam(mix3(V(8.9,3.7,.6),V(8.0,3.6,.2),ss(43.1,45.4,t)),V(0,3.3,-.1),47,t,.02+.1*(x>0?Math.exp(-x*4):0))}
  else{leo.root.visible=wisp.visible=false;warmFill(1.7);C.halo.material.opacity*=.35;C.pu.pw.value*=.75;setCam(mix3(V(.9,4.6,5.2),V(.4,4.5,4.2),ss(.4,5,x)),V(0,3.95,-1.2),38,t,.016)}}
function s6(t){const f=mira.face,l=leo.face;lFade(1);wisp.visible=wispK.visible=false;
  if(t<53){chamber(t);duo();const e=ss(51,51.6,t);leo.reach('L',V(.0+1.45,3.1,1.5),1);l.gy=lerp(.5,-.1,e);l.gx=-.5*e;leo.neck.rotation.set(lerp(.25,-.1,e),.5*e,0);mira.neck.rotation.set(.12,-.45,0);f.gx=.4;f.gy=.3;f.smile=lerp(.1,1,e);l.smile=lerp(0,1,e);f.browY=l.browY=.4;f.browA=l.browA=.35;f.wet=l.wet=1;f.tear=.9;l.tear=.6;l.mouth=.5*pulse(51,51.4,52.6,53,t);mira.life(t);leo.life(t);front(.05);portalFill(1.8,0xffdca0);setCam(mix3(V(-.6,4.2,-6.5),V(-.2,4.1,-5.8),ss(50,53,t)),V(0,3.45,2.6),48,t,.018);return}
  const o=K;o.su.t.value=t;o.dust.u.t.value=t;o.crane.m.visible=crane.m.visible=false;grade.uniforms.warm.value=1;const rn=ss(55.9,56.5,t),z=15-(t-53)*.5-Math.pow(Math.max(0,t-55.9),1.3)*1.2;
  put(mira,K.S,-1.05,0,z,Math.PI);put(leo,K.S,1.0,0,z-rn*1.1,Math.PI);const ph=t*lerp(5.5,12,rn>.5?1:0);mira.walk(ph,lerp(.45,.9,rn));leo.walk(ph+.6,lerp(.5,.95,rn));for(const c of[mira,leo])for(const[n,q]of[['R',0],['L',3.14]])c.arm(n,Math.sin(ph+q)*lerp(.35,.9,rn),.1,lerp(.2,1,rn));
  if(rn<1){const h=V(.12,1.8,z);mira.reach('L',h,1-rn);leo.reach('R',h,1-rn)}
  const lk=pulse(53.2,53.7,55.6,56,t);mira.neck.rotation.y=-.95*lk;leo.neck.rotation.y=.95*lk;leo.neck.rotation.x=-.15*lk;f.smile=l.smile=1;f.gx=.5;l.gx=-.5;f.mouth=mouth('mira',t)*.9;l.mouth=mouth('leo',t)*.9;mira.life(t,2);leo.life(t);
  K.key.position.set(-11,10,z-13);K.key.target.position.set(0,0,z);K.key.target.updateMatrixWorld();
  const k=ss(53,60,t);setCam(mix3(V(.3,3.4,24),V(0,4.6,24.8),k),mix3(V(0,3.6,0),V(0,9.5,-10),k),44,t,.02)}
export const CAP=[];
function wrap(txt,max){const o=[];let l='';for(const w of txt.split(' ')){const n=l?l+' '+w:w;if(cx.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l);return o}
function captions(t){cx.direction='ltr';cx.textAlign='center';cx.textBaseline='middle';
  for(const c of CAP)if(t>=c.a&&t<c.b){const k=clamp((t-c.a)/.12),s=.9+.1*k*(2-k);cx.save();cx.translate(W/2,1385);cx.scale(s,s);cx.globalAlpha=Math.min(1,k*1.5);
    if(c.w==='sys'){cx.font='600 50px Fredoka';const L=wrap(c.t,720),h=L.length*64+72;let w=0;L.forEach(x=>w=Math.max(w,cx.measureText(x).width));w+=110;cx.fillStyle='rgba(24,14,4,.72)';cx.strokeStyle='#ffc24a';cx.lineWidth=4;cx.beginPath();cx.roundRect(-w/2,-h/2,w,h,20);cx.fill();cx.stroke();cx.fillStyle='#ffdf94';L.forEach((x,i)=>cx.fillText(x,0,(i-(L.length-1)/2)*64+3))}
    else{cx.font='700 68px Fredoka';const L=wrap(c.t,860);cx.lineJoin='round';L.forEach((x,i)=>{const y=(i-(L.length-1)/2)*80;cx.lineWidth=16;cx.strokeStyle='rgba(12,8,20,.92)';cx.strokeText(x,0,y);cx.fillStyle=c.w==='leo'?'#7ff0ea':c.w==='keeper'?'#d9c4ff':'#ffe070';cx.fillText(x,0,y)})}cx.restore()}
  const T=[[56.6,58.5,'Love was the price.',1400,66,'#fff4d6'],[57.2,58.5,'And it was enough.',1486,66,'#fff4d6'],[58.6,59.75,'THE END',1430,120,'#ffffff']];for(const[a,b,x,y,z,col]of T){const k=ss(a,a+.45,t)*(1-ss(b-.25,b,t));if(k<=0)continue;cx.save();cx.globalAlpha=k;cx.font=`700 ${z}px Fredoka`;cx.lineWidth=14;cx.lineJoin='round';cx.strokeStyle='rgba(10,6,16,.92)';cx.strokeText(x,W/2,y);cx.fillStyle=col;cx.fillText(x,W/2,y);cx.restore()}}
export function renderAt(t){let S=C.S;const g=grade.uniforms;g.flash.value=0;g.sat.value=1.08;g.red.value=0;K.key.position.set(-11,10,-13);K.key.target.position.set(0,0,0);K.key.target.updateMatrixWorld();if(t>=18||t<7)lFade(1);
  if(t<7)s1(t);else if(t<18){s2(t);S=K.S}else if(t<28)s3(t);else if(t<39)s4(t);else if(t<50)s5(t);else{s6(t);if(t>=53)S=K.S}
  if(t<7)g.red.value=.88;else if(t>13&&t<18)g.red.value=.32*ss(13,14,t)+.08*Math.sin(t*6);else if(t>=18&&t<39)g.red.value=t<28?.3:.3*(1-ss(31,33,t))+.06;else if(t>=39&&t<BT)g.red.value=.06;
  if(t>BT&&t<BT+1.6)g.flash.value=.85*Math.exp(-(t-BT)*4.5);
  bloom.strength=S===K.S?.22:.48;bloom.threshold=S===K.S?1.0:.92;g.t.value=t;rp.scene=S;comp.render();
  cx.globalAlpha=1;cx.imageSmoothingQuality='high';cx.drawImage(R.domElement,0,0,W,H);
  const dip=(a,b,c)=>t<a||t>c?0:t<b?ss(a,b-.05,t):1-ss(b,c,t);const wh=dip(52.6,53,53.6);if(wh>0){cx.fillStyle=`rgba(255,240,205,${wh})`;cx.fillRect(0,0,W,H)}const bl=Math.max(dip(6.7,7,7.5),dip(17.5,18,18.5),ss(59.6,59.95,t));
  if(bl>0){cx.fillStyle=`rgba(0,0,0,${bl})`;cx.fillRect(0,0,W,H)}captions(t)}
