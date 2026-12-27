import * as THREE from 'three';
import {V,mat,box,ball,Crane,Character,clamp,lerp,ss} from './rig.js';
export const rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(90210);
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
export const shader=(u,fs,o={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vUv;'+NOISE+fs,transparent:true,depthWrite:false,...o});
export function dust(n,box3,size,color,mode){ // mode 0 drift, 1 burst, 2 inward spiral to portal
  const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n*4);
  for(let i=0;i<n;i++){p[i*3]=(rnd()-.5)*box3[0];p[i*3+1]=rnd()*box3[1];p[i*3+2]=(rnd()-.5)*box3[2];for(let j=0;j<4;j++)s[i*4+j]=rnd()}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,4));
  const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:1},c:{value:new THREE.Color(color)},px:{value:1920},sz:{value:size}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec4 s;uniform float t,px,sz;varying float vA;void main(){vec3 p=position;float k=1.;
   ${mode===1?`float th=s.x*6.2832,ph=acos(2.*s.y-1.);vec3 d=vec3(sin(ph)*cos(th),cos(ph)*.8+.15,abs(sin(ph)*sin(th))*1.3+.1);float e=1.-exp(-max(t,0.)*(1.1+s.z*1.4));p=d*e*(4.+s.w*11.);p.y-=t*t*.12*s.z;p.xz+=vec2(sin(t*1.5+s.x*20.),cos(t*1.3+s.y*20.))*.3*e;k=t<0.?0.:exp(-t*(.35+s.w*.5))*(.6+.4*sin(t*14.*s.x+s.y*30.));`
   :mode===2?`float q=fract(s.x+t*(.1+s.y*.1));float r=mix(7.,2.3,q),an=s.z*6.2832+q*4.;p=vec3(cos(an)*r,sin(an)*r,(1.-q)*(3.+s.w*3.));k=sin(q*3.1416);`
   :`p.y=mod(p.y+t*(.12+s.x*.25),${box3[1].toFixed(1)});p.x+=sin(t*.5+s.y*20.)*.5;p.z+=cos(t*.4+s.z*20.)*.5;k=.35+.65*pow(.5+.5*sin(t*(1.+s.w*2.)+s.x*30.),2.);`}
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(sz*(.4+s.w)*px/-mv.z,px*.022);vA=k*smoothstep(.6,3.,-mv.z);}`,
  fragmentShader:`uniform vec3 c;uniform float a;varying float vA;void main(){float d=length(gl_PointCoord-.5);float g=exp(-d*d*22.)-.004;if(g<=0.)discard;gl_FragColor=vec4(c*2.2,g*vA*a);}`});
  const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.u=m.uniforms;return pt}
function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const glowTex=()=>canvasTex(256,256,c=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(.6,'rgba(255,255,255,.09)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,256,256)});
const glow=(c,s,o)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glow.t||(glow.t=glowTex()),color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m};
export function buildChamber(){
  const S=new THREE.Scene();S.background=new THREE.Color(0x0a0818);S.fog=new THREE.FogExp2(0x140f2c,.024);const o={S};
  const st=[0x4b4668,0x57517a,0x403b5c,0x5e5880].map(c=>mat(c,{roughness:.92}));const stone=()=>st[(rnd()*4)|0];const trim=mat(0x7a6a52,{roughness:.6,metalness:.4});
  // floor rings of blocks
  const fl=new THREE.Mesh(new THREE.CircleGeometry(34,64),mat(0x1d1a33));fl.rotation.x=-Math.PI/2;fl.position.y=-.16;fl.receiveShadow=true;S.add(fl);
  const tile=new RBGeo(1,1,1);const cnt=[];for(let r=0;r<9;r++){const R=1.9+r*2.05,n=Math.round(R*3.3);for(let i=0;i<n;i++)cnt.push([R,i/n*Math.PI*2+r*.3,2*Math.PI*(R-.9)/n-.03])}
  const im=new THREE.InstancedMesh(tile,mat(0xffffff,{roughness:.8}),cnt.length),d=new THREE.Object3D(),col=new THREE.Color();
  cnt.forEach(([R,a,w],i)=>{d.position.set(Math.sin(a)*R,-.2+rnd()*.05,Math.cos(a)*R);d.rotation.set(0,a,0);d.scale.set(w,.4,1.95);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col.setHSL(.69+rnd()*.03,.2,.24+rnd()*.09))});im.receiveShadow=true;im.castShadow=false;S.add(im);
  // rune circle
  const rune=canvasTex(1024,1024,c=>{c.translate(512,512);c.strokeStyle=c.fillStyle='#fff';for(const[r,w]of[[500,6],[410,4],[250,5],[232,2]]){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
    for(let i=0;i<28;i++){c.save();c.rotate(i/28*Math.PI*2);c.translate(0,-455);c.lineWidth=7;c.beginPath();const q=()=>((rnd()*3)|0)*18-18;c.moveTo(q(),-24);c.lineTo(q(),0);c.lineTo(q(),24);if(rnd()>.4){c.moveTo(-18,q()*.8);c.lineTo(18,q()*.8)}c.stroke();c.restore()}
    c.lineWidth=4;for(let k=0;k<2;k++){c.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2+k*Math.PI/4;c[i?'lineTo':'moveTo'](Math.cos(a)*410,Math.sin(a)*410)}c.closePath();c.stroke()}});
  o.rune=new THREE.Mesh(new THREE.PlaneGeometry(9.4,9.4),new THREE.MeshBasicMaterial({map:rune,color:0xffb638,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));o.rune.rotation.x=-Math.PI/2;o.rune.position.y=.045;S.add(o.rune);
  // steps + portal frame
  for(let i=0;i<3;i++){const b=box(9.4-i*1.3,.42,5.2-i*1.25,mat(0x575078,{roughness:.9}),.06);b.position.set(0,.18+i*.42,-6.6-i*.35);S.add(b)}
  const PC=o.PC=V(0,5.35,-7.6);const P=o.portal=new THREE.Group();P.position.copy(PC);P.scale.setScalar(1.32);S.add(P);o.runes=[];
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2;const b=box(1.02,1.15,1.25,stone(),.1);b.position.set(Math.sin(a)*3.35,Math.cos(a)*3.35,0);b.rotation.z=-a;b.scale.y=1+(i%2)*.14;P.add(b);
    const r=box(.34,.5,.08,new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffa51e,emissiveIntensity:3}),.03);r.position.set(Math.sin(a)*3.35,Math.cos(a)*3.35,.64);r.rotation.z=-a+Math.PI/4*(i%2);P.add(r);o.runes.push(r)}
  const tr=new THREE.Mesh(new THREE.TorusGeometry(2.78,.12,12,80),new THREE.MeshStandardMaterial({color:0xffc95a,metalness:.8,roughness:.3,emissive:0xff9a10,emissiveIntensity:.9}));tr.position.z=.3;P.add(tr);
  o.pu={t:{value:0},pw:{value:1},open:{value:0}};
  P.add(new THREE.Mesh(new THREE.CircleGeometry(2.8,72),shader(o.pu,`uniform float t,pw,open;void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);float sw=a+2.6*(1.-r)+t*.35;vec2 q=vec2(cos(sw),sin(sw))*r*2.4;float f=fbm(q+vec2(0,-t*.25)),g=fbm(q*2.+f*2.3+t*.15);float arms=.5+.5*sin(a*3.+r*9.-t*2.2+f*4.);
    vec3 c=mix(vec3(.32,.09,.01),vec3(1.,.52,.07),smoothstep(.25,.75,g));c=mix(c,vec3(1.5,1.12,.5),pow(arms*g,2.)*1.1);c+=vec3(1.5,1.05,.5)*exp(-r*r*(5.-2.6*open))*(.12+.75*open);c+=vec3(1.4,.75,.15)*smoothstep(.8,1.,r)*.9;gl_FragColor=vec4(c*pw,1.);}`,{transparent:false,depthWrite:true})));
  o.halo=glow(0xffa030,13,.42);o.halo.position.set(0,0,.9);P.add(o.halo);
  // pillars, walls, arches
  const wall=(x,y,z,w,h,dd,ry=0)=>{const b=box(w,h,dd,stone(),.1);b.position.set(x,y,z);b.rotation.y=ry;S.add(b);return b};
  for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2,R=14;if(Math.cos(a)>.9)continue;const x=Math.sin(a)*R,z=Math.cos(a)*R;wall(x,.5,z,2.8,1.1,2.8,a);const hh=i%5===3?5:13;for(let y=0;y<hh/2.1;y++){const b=wall(x,2+y*2.05,z,1.85+rnd()*.1,2,1.85+rnd()*.1,a+(rnd()-.5)*.05)}if(hh>9){wall(x,15.2,z,2.7,.9,2.7,a);
      const c=box(.22,1.5,.1,new THREE.MeshStandardMaterial({color:0,emissive:i%2?0x5b6cff:0xffa51e,emissiveIntensity:2.2}),.03);c.position.set(Math.sin(a)*(R-1),5.4,Math.cos(a)*(R-1));c.rotation.y=a;S.add(c)}}
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2;for(let y=0;y<5;y++)wall(Math.sin(a+(y%2)*.1)*20,1.7+y*3.4,Math.cos(a+(y%2)*.1)*20,4.4,3.3,1.6+rnd()*.8,a+(y%2)*.1)}
  // crystals, rubble, floating stones
  const cr=new THREE.MeshStandardMaterial({color:0x7a6cff,emissive:0x4a3cff,emissiveIntensity:1.1,roughness:.2,flatShading:true});
  for(let i=0;i<9;i++){const a=.55+i*.7,R=9.5+rnd()*2;for(let j=0;j<4;j++){const m=new THREE.Mesh(new THREE.ConeGeometry(.2+rnd()*.2,1+rnd()*1.7,5),cr);m.position.set(Math.sin(a)*R+(rnd()-.5)*1.1,.6,Math.cos(a)*R+(rnd()-.5)*1.1);m.rotation.set((rnd()-.5)*.8,rnd()*3,(rnd()-.5)*.8);m.castShadow=true;S.add(m)}}
  for(let i=0;i<34;i++){const a=rnd()*6.28,R=7.5+rnd()*6,s=.25+rnd()*.7;const b=wall(Math.sin(a)*R,s*.4,Math.cos(a)*R,s,s*.8,s,rnd()*3);if(Math.cos(a)*R>7)b.visible=Math.abs(Math.sin(a)*R)>4}
  o.rocks=[];for(let i=0;i<16;i++){const a=rnd()*6.28,s=.3+rnd()*.6;const b=wall(Math.sign(Math.sin(a))*(5.6+rnd()*3),3+rnd()*9,-8.5+rnd()*4,s,s,s,rnd()*3);b.userData={y:b.position.y,p:rnd()*6};o.rocks.push(b)}
  // light shafts
  o.rays=[];for(let i=0;i<7;i++){const u={t:{value:0},a:{value:.1},k:{value:i}};const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,17),shader(u,`uniform float t,a,k;void main(){float e=smoothstep(0.,.45,vUv.x)*smoothstep(1.,.55,vUv.x);gl_FragColor=vec4(vec3(1.,.72,.35),e*pow(vUv.y,1.4)*a*(.6+.4*sin(t*.6+k*2.)));}`,{blending:THREE.AdditiveBlending,side:2}));m.position.set(-8+i*2.7,8,-9.5+(i%3)*1.4);m.rotation.z=.22-(i*.05);S.add(m);o.rays.push(u)}
  o.dust=dust(420,[24,13,24],.032,0xffc56a,0);S.add(o.dust);o.spiral=dust(520,[1,1,1],.045,0xffb040,2);o.spiral.position.copy(PC);S.add(o.spiral);
  o.burst=dust(3800,[1,1,1],.085,0xffb53d,1);o.burst.position.copy(PC);S.add(o.burst);
  // orb with crane
  o.orb=new THREE.Group();S.add(o.orb);o.oc=new Crane(1.5);o.oc.m.scale.setScalar(.36);o.orb.add(o.oc.m);
  o.ou={t:{value:0},a:{value:1}};const om=new THREE.ShaderMaterial({uniforms:o.ou,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 N,E;varying vec2 u;void main(){vec4 m=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);E=normalize(-m.xyz);u=uv;gl_Position=projectionMatrix*m;}',fragmentShader:NOISE+'uniform float t,a;varying vec3 N,E;varying vec2 u;void main(){float f=clamp(1.-abs(dot(normalize(N),normalize(E))),0.001,1.);float s=fbm(u*vec2(10.,6.)+t*.6);gl_FragColor=vec4(vec3(1.6,.95,.28)*(pow(f,2.8)*.9+s*.05)*a,1.);}'});
  o.orb.add(new THREE.Mesh(new THREE.SphereGeometry(.56,40,28),om));o.og=glow(0xffa020,2.3,.3);o.orb.add(o.og);o.ol=new THREE.PointLight(0xffb545,0,11,1.6);o.orb.add(o.ol);
  // lights
  S.add(new THREE.HemisphereLight(0x8a86d8,0x3a2a30,.85));
  o.key=new THREE.SpotLight(0xffb45a,520,46,.85,.7,1.7);o.key.position.set(0,7.2,-6.4);o.key.target.position.set(0,1.5,5);S.add(o.key,o.key.target);o.key.castShadow=true;o.key.shadow.mapSize.set(2048,2048);o.key.shadow.bias=-.0006;o.key.shadow.normalBias=.03;o.key.shadow.radius=5;
  o.fill=new THREE.DirectionalLight(0xa9b4ff,1.15);o.fill.position.set(5,8,12);S.add(o.fill);o.rim=new THREE.DirectionalLight(0x6f7bff,.9);o.rim.position.set(-9,6,-3);S.add(o.rim);
  // memory cards
  o.cards=[];for(let i=0;i<6;i++){const u={m:{value:null},d:{value:0},a:{value:0},t:{value:0}};const c=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.72),shader(u,`uniform sampler2D m;uniform float d,a,t;void main(){vec2 e=abs(vUv-.5)*2.;float b=max(e.x,e.y);float k=fbm(vUv*5.);k=(k-.2)/.6;float x=k-d*1.15;if(x<0.)discard;vec3 c=texture2D(m,vUv).rgb;c=pow(c,vec3(.85))*vec3(1.15,1.,.78);c=mix(c,vec3(1.8,1.2,.5),step(.93,b));if(d>0.)c+=vec3(3.,1.5,.3)*exp(-x*22.);gl_FragColor=vec4(c,a);}`,{side:2}));c.u=u;c.visible=false;S.add(c);o.cards.push(c)}
  return o}
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
class RBGeo extends RoundedBoxGeometry{constructor(a,b,c){super(a,b,c,2,.03)}}
export function buildPark(){
  const S=new THREE.Scene();S.fog=new THREE.Fog(0xffb27a,26,95);const o={S};
  const su=o.su={t:{value:0}};const sky=new THREE.Mesh(new THREE.SphereGeometry(140,40,24),shader(su,`uniform float t;void main(){float y=(vUv.y-.5)*2.;vec3 c=mix(vec3(.95,.36,.06),vec3(.8,.15,.08),smoothstep(0.,.2,y));c=mix(c,vec3(.27,.06,.24),smoothstep(.16,.46,y));c=mix(c,vec3(.05,.04,.2),smoothstep(.38,.85,y));float cl=fbm(vec2(vUv.x*26.+t*.02,y*15.));c=mix(c,vec3(1.,.45,.14),smoothstep(.5,.78,cl)*.7*smoothstep(.01,.08,y)*smoothstep(.6,.2,y));gl_FragColor=vec4(c,1.);}`,{side:1,transparent:false,fog:false}));S.add(sky);
  const sun=glow(0xff9a40,46,.75);sun.material.fog=false;sun.position.set(2,25,-80);S.add(sun);const s2=new THREE.Mesh(new THREE.CircleGeometry(4.6,48),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.55,.85),fog:false}));s2.position.set(2,25,-81);S.add(s2);
  const g=new THREE.Mesh(new THREE.CircleGeometry(100,60),mat(0x6d9a3c,{roughness:1}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;S.add(g);
  const d=new THREE.Object3D(),col=new THREE.Color();
  const gb=new THREE.ConeGeometry(.06,.5,4);gb.translate(0,.25,0);const gr=new THREE.InstancedMesh(gb,mat(0xffffff,{roughness:1}),5200);for(let i=0;i<5200;i++){const a=rnd()*6.28,R=2+Math.sqrt(rnd())*26;d.position.set(Math.sin(a)*R,0,Math.cos(a)*R-4);const path=Math.abs(d.position.z-2.6+Math.sin(d.position.x*.2))<1.7;d.rotation.set((rnd()-.5)*.5,rnd()*3,(rnd()-.5)*.5);d.scale.setScalar(path?0:.6+rnd()*.9);d.updateMatrix();gr.setMatrixAt(i,d.matrix);gr.setColorAt(i,col.setHSL(.2+rnd()*.07,.5,.3+rnd()*.16))}gr.receiveShadow=true;S.add(gr);
  const pm=[0xcfa678,0xbd9468,0xd9b487].map(c=>mat(c,{roughness:.95}));for(let i=0;i<70;i++){const x=-21+i*.6;for(let j=0;j<4;j++){const b=box(.56,.12,.72,pm[(rnd()*3)|0],.04);b.position.set(x,.02,2.6-Math.sin(x*.2)-1.1+j*.75);S.add(b)}}
  // blocky trees
  const tk=mat(0x6b4226,{roughness:1}),lf=[0xe08a2e,0x7da03a,0xc9702a,0x94ad3f,0xd9a336].map(c=>mat(c,{roughness:.95}));o.leaves=[];
  const tree=(x,z,s)=>{const T=new THREE.Group();T.position.set(x,0,z);T.scale.setScalar(s);const b=box(1,5,1,tk,.12);b.position.y=2.4;T.add(b);const c=new THREE.Group();c.position.y=5.6;T.add(c);const m=lf[(rnd()*5)|0];for(let i=0;i<9;i++){const w=1.9+rnd()*1.6;const q=box(w,w*.85,w,rnd()>.3?m:lf[(rnd()*5)|0],.3);q.position.set((rnd()-.5)*3.6,(rnd()-.3)*3,(rnd()-.5)*3.4);q.rotation.y=rnd();c.add(q)}o.leaves.push(c);S.add(T)};
  tree(-8.6,-7,1.15);tree(9.4,-9,1.25);tree(-13,-16,1.4);tree(14,-19,1.5);tree(-7,-40,1.2);tree(-20,-22,1.9);tree(20,-25,1.9);tree(-12,-33,1.3);tree(13,-38,1.5);tree(-28,-9,1.5);tree(26,-11,1.5);tree(8,12,1.2);tree(-9,14,1.2);
  for(const[x,z,r]of[[-32,-75,24],[24,-82,30],[60,-66,22],[-68,-60,24]]){const h=ball(r,mat(0x8a7a4a,{roughness:1}),1.6,.5,1);h.castShadow=false;h.position.set(x,-3,z);S.add(h)}
  const pond=new THREE.Mesh(new THREE.CircleGeometry(8,48),new THREE.MeshStandardMaterial({color:0xffa870,metalness:.55,roughness:.12,emissive:0xff8a50,emissiveIntensity:.28}));pond.rotation.x=-Math.PI/2;pond.scale.x=1.5;pond.position.set(-4,.05,-17);S.add(pond);
  // bench, lamp, flowers
  const w=mat(0x9a5f34,{roughness:.8}),ir=mat(0x2d2b33,{metalness:.5,roughness:.5});for(let i=0;i<4;i++){const b=box(5.6,.14,.36,w,.04);b.position.set(0,1.5,-.62+i*.42);S.add(b)}for(let i=0;i<3;i++){const b=box(5.6,.36,.13,w,.04);b.position.set(0,2.05+i*.46,-.93-i*.06);S.add(b)}for(const s of[-1,1]){for(const z of[-.75,.6]){const l=box(.2,1.45,.2,ir,.04);l.position.set(s*2.4,.72,z);S.add(l)}const l=box(.18,1.9,.16,ir,.04);l.position.set(s*2.4,2.3,-1.06);S.add(l)}
  const lp=box(.24,7,.24,ir,.05);lp.position.set(4.4,3.5,-2.2);S.add(lp);const lh=box(.8,.9,.8,new THREE.MeshStandardMaterial({color:0xffe0a0,emissive:0xffb050,emissiveIntensity:2.2}),.1);lh.position.set(4.4,7.3,-2.2);S.add(lh);const lc=box(1.1,.2,1.1,ir,.05);lc.position.set(4.4,7.85,-2.2);S.add(lc);
  for(let i=0;i<60;i++){const a=rnd()*6.28,R=4+rnd()*9;const x=Math.sin(a)*R,z=Math.cos(a)*R-3;if(Math.abs(z-2.6)<2.6)continue;const f=box(.2,.2,.2,mat([0xfff2d0,0xff7f8a,0xffd23e][(rnd()*3)|0]),.05);f.position.set(x,.5,z);f.castShadow=false;S.add(f)}
  o.dust=dust(260,[22,8,20],.03,0xffd890,0);S.add(o.dust);
  S.add(new THREE.HemisphereLight(0xffcfb0,0x7a6a50,1.55));o.key=new THREE.DirectionalLight(0xffb066,3.6);o.key.position.set(-11,10,-13);S.add(o.key);o.key.castShadow=true;o.key.shadow.mapSize.set(2048,2048);Object.assign(o.key.shadow.camera,{left:-11,right:11,top:12,bottom:-8,near:1,far:50});o.key.shadow.bias=-.0006;o.key.shadow.normalBias=.04;o.key.shadow.radius=5;
  const f=new THREE.DirectionalLight(0xffd9bd,1.5);f.position.set(5,6,12);S.add(f);
  o.crane=new Crane(.08);S.add(o.crane.m);return o}
