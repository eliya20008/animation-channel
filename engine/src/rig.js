import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*x*(x*(x*6-15)+10)};
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:0,...o});
export const box=(w,h,d,m,r=.09)=>{const g=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),m);g.castShadow=g.receiveShadow=true;return g};
export const ball=(r,m,sx=1,sy=1,sz=1)=>{const g=new THREE.Mesh(new THREE.SphereGeometry(r,28,20),m);g.scale.set(sx,sy,sz);g.castShadow=g.receiveShadow=true;return g};
const at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
const DOWN=V(0,-1,0);
export class Character{
  constructor(kind){
    this.kind=kind;const M=kind==='mira';
    const skin=mat(M?0xf2bd94:0xf5c49d,{roughness:.6}),jean=mat(0x23252e,{roughness:.9}),shoe=mat(M?0xf7f7f4:0xf2efe8),sole=mat(M?0xd8d8d8:0xc23a34);
    const top=mat(M?0xf7bd1e:0x169a9c,{roughness:.85}),topD=mat(M?0xdc9d0c:0x0d7678,{roughness:.9}),white=mat(0xf6f3ea),hair=mat(M?0x5e3520:0x54301c,{roughness:.6});
    this.root=new THREE.Group();this.hips=new THREE.Group();this.hips.position.y=2.1;this.root.add(this.hips);
    this.torso=new THREE.Group();this.hips.add(this.torso);
    const T=this.torso;T.add(at(box(1.7,1.9,.95,top,.14),0,.97,0));T.add(at(box(1.74,.2,.99,topD,.08),0,.1,0));
    if(M){
      T.add(at(box(1.05,.55,.12,topD,.06),0,.52,.47));
      const hood=new THREE.Mesh(new THREE.TorusGeometry(.56,.2,14,30),top);hood.castShadow=true;T.add(at(hood,0,1.93,-.08,Math.PI/2-.18));
      T.add(at(ball(.52,topD,1,.75,.55),0,1.68,-.5));
      for(const s of[-1,1]){T.add(at(box(.055,.55,.055,white,.02),s*.2,1.52,.5));T.add(at(ball(.05,white),s*.2,1.23,.5))}
    }else{
      T.add(at(box(.56,1.72,.06,white,.02),0,1.02,.465));
      for(const s of[-1,1]){T.add(at(box(.09,1.75,.09,topD,.03),s*.3,1.0,.475));T.add(at(box(.4,.34,.07,topD,.03),s*.57,.45,.465));T.add(at(box(.5,.26,.28,topD,.08),s*.4,1.88,.32,0,s*.5,-s*.25))}
      T.add(at(box(1.2,.3,.3,topD,.1),0,1.9,-.35));
    }
    this.neck=new THREE.Group();this.neck.position.y=1.93;T.add(this.neck);
    const H=this.head=new THREE.Group();this.neck.add(H);if(!M)H.scale.setScalar(1.12);
    const pts=[];const R=.64,h=1.22,r=.2;pts.push(new THREE.Vector2(0,0));
    for(let i=0;i<=8;i++){const a=-Math.PI/2+i*Math.PI/16;pts.push(new THREE.Vector2(R-r+Math.cos(a)*r,r+Math.sin(a)*r))}
    for(let i=0;i<=8;i++){const a=i*Math.PI/16;pts.push(new THREE.Vector2(R-r+Math.cos(a)*r,h-r+Math.sin(a)*r))}
    pts.push(new THREE.Vector2(0,h));
    const hd=new THREE.Mesh(new THREE.LatheGeometry(pts,48),skin);hd.castShadow=hd.receiveShadow=true;H.add(hd);
    this.fc=document.createElement('canvas');this.fc.width=this.fc.height=640;this.fx=this.fc.getContext('2d');
    this.ft=new THREE.CanvasTexture(this.fc);this.ft.colorSpace=THREE.SRGBColorSpace;this.ft.anisotropy=8;
    const fm=new THREE.MeshStandardMaterial({map:this.ft,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2});
    const fg=new THREE.Mesh(new THREE.CylinderGeometry(R+.006,R+.006,1.06,36,1,true,-.9,1.8),fm);fg.position.y=.58;fg.receiveShadow=true;H.add(fg);
    if(M){
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.73,36,20,0,Math.PI*2,0,Math.PI*.52),hair);cap.castShadow=true;H.add(at(cap,0,.82,-.05,-.25));cap.scale.set(1,.78,1.02);
      H.add(at(ball(.62,hair,1.1,.95,.62),0,.72,-.36));
      [[-.44,1.05,.46,.5],[-.2,1.13,.58,.3],[.08,1.15,.6,.05],[.33,1.09,.52,-.35],[.5,1.0,.38,-.55]].forEach(([x,y,z,rz])=>H.add(at(ball(.21,hair,.95,1.0,.55),x,y,z,-.25,x*.8,rz)));
      for(const s of[-1,1]){H.add(at(ball(.17,hair,.7,2.1,.9),s*.65,.66,.2,0,0,s*.05))}
      H.add(at(ball(.17,mat(0xf7bd1e),1.1,1.1,.8),0,1.12,-.76));
      this.tail=[];let p=new THREE.Group();at(p,0,1.12,-.8,.0);H.add(p);
      [[.27,.36],[.29,.36],[.26,.34],[.21,.3],[.14,.24]].forEach(([rr,l],i)=>{this.tail.push(p);p.add(at(ball(rr,hair,1,1.25,.95),0,-l*.4,-.05));const n=new THREE.Group();n.position.y=-l;p.add(n);p=n});
    }else{
      const red=mat(0xd0282b,{roughness:.95}),redD=mat(0xa91c20,{roughness:.95});
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.73,36,20,0,Math.PI*2,0,Math.PI*.5),red);cap.castShadow=true;H.add(at(cap,0,.98,-.03,-.12));cap.scale.set(1,.92,1);
      const cuff=new THREE.Mesh(new THREE.TorusGeometry(.665,.125,14,44),redD);cuff.castShadow=true;H.add(at(cuff,0,1.01,-.03,Math.PI/2-.12));cuff.scale.set(1,1,1.35);
      for(let i=0;i<26;i++){const a=i/26*Math.PI*2;H.add(at(box(.035,.26,.05,red,.015),Math.sin(a)*.785,1.01+Math.cos(a)*.09,Math.cos(a)*.785-.03,0,a))}
      H.add(at(ball(.14,redD),0,1.68,-.1));
      for(let i=0;i<15;i++){const a=.95+i/14*(Math.PI*2-1.9),j=Math.sin(i*12.9)*.5;H.add(at(ball(.17,hair,.75,1.45,.6),Math.sin(a)*.62,.74+j*.08,Math.cos(a)*.62,j*.4,a,j*.7))}
      [[-.42,.1],[-.24,-.35],[-.02,.3],[.2,-.25],[.4,.2]].forEach(([x,rz])=>H.add(at(ball(.12,hair,.85,1.0,.5),x,1.0,Math.sqrt(.42-x*x),-.15,x,rz)));
    }
    this.arms={};this.legs={};
    for(const [n,s] of[['R',-1],['L',1]]){
      const a=new THREE.Group();a.position.set(s*1.13,1.62,0);T.add(a);a.add(at(box(.6,1.0,.62,top,.16),0,-.3,0));
      const e=new THREE.Group();e.position.y=-.72;a.add(e);e.add(at(box(.57,.72,.59,top,.14),0,-.2,0));e.add(at(box(.6,.16,.62,topD,.06),0,-.52,0));
      e.add(at(box(.46,.36,.48,skin,.14),0,-.72,0));e.add(at(box(.15,.28,.17,skin,.06),-s*.25,-.7,.12,0,0,-s*.3));
      this.arms[n]={u:a,l:e,s};
      const l=new THREE.Group();l.position.set(s*.43,0,0);this.hips.add(l);l.add(at(box(.8,1.12,.86,jean,.13),0,-.45,0));
      const k=new THREE.Group();k.position.y=-1;l.add(k);k.add(at(box(.76,.9,.82,jean,.12),0,-.4,0));
      k.add(at(box(.78,.3,1.08,shoe,.12),0,-.9,.12));k.add(at(box(.82,.1,1.14,sole,.04),0,-1.05,.12));
      this.legs[n]={u:l,l:k,s};
    }
    if(!M)this.root.scale.setScalar(.8);
    this.face={};this.reset();
  }
  reset(){this.hips.position.set(0,2.1,0);this.hips.rotation.set(0,0,0);this.torso.rotation.set(0,0,0);this.neck.rotation.set(0,0,0);
    for(const n of'RL'){this.arms[n].u.quaternion.identity();this.arms[n].l.quaternion.identity();this.arms[n].u.rotation.z=this.arms[n].s*.07;this.legs[n].u.rotation.set(0,0,0);this.legs[n].l.rotation.set(0,0,0)}
    Object.assign(this.face,{open:1,browY:0,browA:0,smile:.3,mouth:0,gx:0,gy:0,wet:0,tear:0,tear2:0,blush:.25,blank:0})}
  arm(n,rx,rz,el){const a=this.arms[n];a.u.rotation.set(rx,0,a.s*rz);a.l.rotation.set(-el,0,0)}
  // hand reaches a world point; k blends from the pose already set
  reach(n,target,k=1,pole=null){
    if(k<=0)return;const a=this.arms[n];this.root.updateWorldMatrix(true,true);
    const t=this.torso.worldToLocal(target.clone()).sub(a.u.position);const L1=.72,L2=.76;
    let d=clamp(t.length(),.35,L1+L2-.01);const dir=t.normalize();const p=(pole||V(a.s*.55,-1,-.35)).clone();
    p.addScaledVector(dir,-p.dot(dir)).normalize();const c=(L1*L1+d*d-L2*L2)/(2*L1*d),s=Math.sqrt(Math.max(0,1-c*c));
    const e=dir.clone().multiplyScalar(L1*c).addScaledVector(p,L1*s);const w=dir.multiplyScalar(d).sub(e).normalize();
    const qu=new THREE.Quaternion().setFromUnitVectors(DOWN,e.normalize()),ql=new THREE.Quaternion().setFromUnitVectors(DOWN,w);
    ql.premultiply(qu.clone().invert());a.u.quaternion.slerp(qu,k);a.l.quaternion.slerp(ql,k)}
  hand(n){this.root.updateWorldMatrix(true,true);return this.arms[n].l.localToWorld(V(0,-.86,.0))}
  walk(ph,amp=1){for(const[n,o]of[['R',0],['L',Math.PI]]){const s=Math.sin(ph+o);this.legs[n].u.rotation.x=-s*.85*amp;this.legs[n].l.rotation.x=Math.max(0,Math.cos(ph+o))*1.25*amp+.1*amp}this.hips.position.y=2.1+Math.abs(Math.cos(ph))*.16*amp}
  sit(y){this.hips.position.y=y;for(const n of'RL'){this.legs[n].u.rotation.x=-1.5;this.legs[n].l.rotation.x=1.45;this.legs[n].u.rotation.y=this.legs[n].s*.06}}
  life(t,sway=1){const M=this.kind==='mira',o=M?0:2;this.torso.rotation.x+=Math.sin(t*1.7+o)*.012;this.torso.scale.y=1+Math.sin(t*1.7+o)*.006;
    const b=(t*.31+(M?.2:.65))%1;if(b<.035)this.face.open*=Math.abs(b/.035*2-1);
    if(this.tail)this.tail.forEach((g,i)=>{g.rotation.x=(i?-.1:.28)+Math.sin(t*1.9-i*.6)*.05*sway;g.rotation.z=Math.sin(t*1.4-i*.55)*.07*sway});this.draw(t)}
  draw(t){const c=this.fx,f=this.face,M=this.kind==='mira';c.clearRect(0,0,640,640);c.lineCap=c.lineJoin='round';
    if(f.blush>0)for(const s of[-1,1]){const g=c.createRadialGradient(320+s*205,385,5,320+s*205,385,75);g.addColorStop(0,`rgba(240,90,70,${f.blush})`);g.addColorStop(1,'rgba(240,90,70,0)');c.fillStyle=g;c.fillRect(320+s*205-80,300,160,170)}
    for(const s of[-1,1]){const x=320+s*122,y=285,w=54,h=72*Math.max(.04,f.open);
      if(f.open<.12){c.strokeStyle='#2a1712';c.lineWidth=13;c.beginPath();c.moveTo(x-w,y+8);c.quadraticCurveTo(x,y+(f.smile>.5?-22:30),x+w,y+8);c.stroke()}
      else{c.save();c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle='#fffdf8';c.fill();c.clip();
        const ix=x+f.gx*24,iy=y+f.gy*24+4;const g=c.createRadialGradient(ix,iy+22,6,ix,iy,50);
        const b=f.blank;g.addColorStop(0,M?`rgb(${lerp(176,150,b)|0},${lerp(104,140,b)|0},${lerp(48,130,b)|0})`:'#a8642c');g.addColorStop(1,M?`rgb(${lerp(70,96,b)|0},${lerp(34,86,b)|0},${lerp(18,80,b)|0})`:'#44220f');
        c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,41,51,0,0,7);c.fill();c.fillStyle='#140a08';c.beginPath();c.ellipse(ix,iy,20,27,0,0,7);c.fill();
        c.fillStyle=`rgba(255,255,255,${.95*(1-b)})`;c.beginPath();c.ellipse(ix-15,iy-21,14,17,0,0,7);c.fill();c.beginPath();c.arc(ix+16,iy+20,7,0,7);c.fill();
        if(f.wet>0){c.fillStyle=`rgba(190,228,255,${f.wet*.6})`;c.beginPath();c.ellipse(x,y+h*.95,w*.95,21+Math.sin(t*5)*3,0,0,7);c.fill();c.fillStyle=`rgba(255,255,255,${f.wet*.9})`;c.beginPath();c.arc(x+20+Math.sin(t*4)*3,y+h*.72,6,0,7);c.fill()}
        c.fillStyle='rgba(40,20,20,.18)';c.fillRect(x-w,y-h,w*2,15);c.restore();
        c.strokeStyle='#2a1712';c.lineWidth=M?14:11;c.beginPath();c.ellipse(x,y,w,h,0,Math.PI*1.08,Math.PI*1.92);c.stroke();
        if(M){c.lineWidth=9;c.beginPath();c.moveTo(x+s*w*.93,y-h*.3);c.lineTo(x+s*(w+17),y-h*.3-15);c.stroke()}}
      c.strokeStyle=M?'#4a2817':'#432414';c.lineWidth=17;const by=178-f.browY*34;c.beginPath();c.moveTo(x-s*46,by-f.browA*30);c.quadraticCurveTo(x,by-16,x+s*48,by+f.browA*20+4);c.stroke();
      const tr=s<0?f.tear:f.tear2;if(tr>0){const x0=x+s*8,y0=y+66,y1=y0+tr*215;const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(200,232,255,.25)');g.addColorStop(1,'rgba(214,240,255,.85)');c.strokeStyle=g;c.lineWidth=11;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+s*16,(y0+y1)/2,x0+s*8,y1);c.stroke();c.fillStyle='rgba(225,245,255,.96)';c.beginPath();c.ellipse(x0+s*8,y1,12,17,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x0+s*8-4,y1-5,4,0,7);c.fill()}
    }
    const mx=320,my=462,w=62+f.smile*16-f.mouth*14,sm=f.smile*34,o=f.mouth;
    if(o>.07){c.fillStyle='#5d1c1c';c.beginPath();c.moveTo(mx-w,my-sm*.45);c.quadraticCurveTo(mx,my-sm*.2-o*12,mx+w,my-sm*.45);c.bezierCurveTo(mx+w*.85,my+o*78+sm*.5,mx-w*.85,my+o*78+sm*.5,mx-w,my-sm*.45);c.closePath();c.fill();c.strokeStyle='#3d1512';c.lineWidth=13;c.stroke();c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-w,my-sm*.5-14,w*2,22);c.fillStyle='#e0736c';c.beginPath();c.ellipse(mx,my+o*62+12,w*.55,22,0,0,7);c.fill();c.restore()}
    else{c.strokeStyle='#4a1d18';c.lineWidth=12;c.beginPath();c.moveTo(mx-w,my-sm*.5);c.quadraticCurveTo(mx,my+sm*.95,mx+w,my-sm*.5);c.stroke()}
    this.ft.needsUpdate=true}
}
// paper crane whose vertices travel from a flat sheet (fold=0) to the finished bird (fold=1)
export class Crane{
  constructor(glow=0){
    const P=[ // name: crane xyz, flat xz
     [0,.16,0, 0,0],[.0,-.14,.2, .25,.25],[.0,-.14,-.2,-.25,-.25],[.13,0,0,.3,-.3],[-.13,0,0,-.3,.3],
     [.95,.3,-.08,.7,-.7],[-.95,.3,-.08,-.7,.7],[0,.52,.62,.55,.55],[0,.4,.86,.7,.7],[0,.62,-.78,-.7,-.7],[.05,.02,.2,.5,.1],[-.05,.02,.2,.1,.5],[.05,.02,-.2,-.1,-.5],[-.05,.02,-.2,-.5,-.1]];
    const F=[[0,10,5],[0,5,12],[3,10,5],[3,5,12],[0,6,11],[0,13,6],[4,6,11],[4,13,6],[1,10,7],[1,7,11],[0,7,10],[0,11,7],[7,8,10],[7,8,11],[2,9,12],[2,13,9],[0,12,9],[0,9,13],[1,3,10],[1,2,3],[2,12,3],[1,11,4],[1,4,2],[2,4,13]];
    this.P=P;this.F=F;this.pos=new Float32Array(F.length*9);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));
    this.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xffcf2b,side:2,flatShading:true,roughness:.8,emissive:0xffb400,emissiveIntensity:glow}));this.m.castShadow=true;this.m.frustumCulled=false;this.set(1,0)}
  set(k,flap=0){let i=0;for(const f of this.F)for(const v of f){const p=this.P[v];let y=p[1];if(v===5||v===6)y+=flap;this.pos[i++]=lerp(p[3],p[0],k);this.pos[i++]=lerp(Math.sin(v*3)*.02,y,k);this.pos[i++]=lerp(p[4],p[2],k)}
    this.m.geometry.attributes.position.needsUpdate=true;this.m.geometry.computeVertexNormals()}
}
