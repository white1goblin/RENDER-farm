// Z-City street at an intersection: anime-graphic environment, lighting rigs, props, destructibles
import * as THREE from 'three';
import {GRAD,toonMat} from './fighter.js';
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};
const ctex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}return t;};
const ENVRIM={color:new THREE.Color(1,0.8,0.6),str:{value:0.0}};
function tmat(o){const m=toonMat(o,ENVRIM);return m;}
// ---------- textures
function facadeTex(r,kind){
  const [c,x]=cv(256,512);
  const pal=[['#d8cfc0','#bfb3a0'],['#9aa7b4','#7f8c99'],['#c9a27e','#a8835f'],['#e6e1d6','#c9c2b3'],['#7d8a7a','#66725f'],['#b9b2c9','#9c94ae']];
  const [b1,b2]=pal[kind%pal.length];x.fillStyle=b1;x.fillRect(0,0,256,512);
  // vertical shade strip and floor bands
  x.fillStyle=b2;for(let y=0;y<512;y+=64)x.fillRect(0,y+54,256,10);
  const cols=kind%3===0?4:kind%3===1?3:5, cw=256/cols;
  for(let y=0;y<512;y+=64)for(let i=0;i<cols;i++){
    const wx=i*cw+cw*0.16,wy=y+12,ww=cw*0.68,wh=38;
    const lit=r()<0.18;
    const g=x.createLinearGradient(0,wy,0,wy+wh);
    if(lit){g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#ffc663');}else{g.addColorStop(0,'#9fc3dc');g.addColorStop(0.55,'#4d6f8a');g.addColorStop(1,'#2f4558');}
    x.fillStyle='#3a3a40';x.fillRect(wx-2,wy-2,ww+4,wh+4);x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
    if(!lit){x.fillStyle='rgba(255,255,255,0.35)';x.beginPath();x.moveTo(wx+ww*0.1,wy+wh);x.lineTo(wx+ww*0.45,wy);x.lineTo(wx+ww*0.6,wy);x.lineTo(wx+ww*0.25,wy+wh);x.fill();}
    x.fillStyle='#55555c';x.fillRect(wx+ww/2-1,wy,2,wh);
    if(kind%2===0&&r()<0.4){x.fillStyle='#6b6b72';x.fillRect(wx-4,wy+wh+2,ww+8,6);}  // balcony rail
  }
  // grime
  for(let i=0;i<60;i++){x.fillStyle=`rgba(40,30,30,${0.03+r()*0.05})`;x.fillRect(r()*256,r()*512,2+r()*6,20+r()*60);}
  return ctex(c,true);
}
function asphaltTex(){
  const [c,x]=cv(1024,1024);const r=rng(7);
  x.fillStyle='#4a4850';x.fillRect(0,0,1024,1024);
  for(let i=0;i<26000;i++){const v=55+r()*60|0;x.fillStyle=`rgba(${v},${v},${v+6},0.35)`;x.fillRect(r()*1024,r()*1024,1+r()*2,1+r()*2);}
  for(let i=0;i<14;i++){x.fillStyle=`rgba(30,28,34,${0.08+r()*0.1})`;x.beginPath();x.ellipse(r()*1024,r()*1024,40+r()*140,20+r()*80,r()*3,0,7);x.fill();}
  x.strokeStyle='rgba(25,22,28,0.5)';x.lineWidth=2;for(let i=0;i<10;i++){x.beginPath();let px=r()*1024,py=r()*1024;x.moveTo(px,py);for(let k=0;k<8;k++){px+=(r()-0.5)*80;py+=(r()-0.5)*80;x.lineTo(px,py);}x.stroke();}
  return ctex(c,true);
}
function tileTex(){const [c,x]=cv(256,256);x.fillStyle='#b8b0a6';x.fillRect(0,0,256,256);x.strokeStyle='#8f877e';x.lineWidth=3;for(let i=0;i<=256;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(256,i);x.stroke();}
  const r=rng(3);for(let i=0;i<3000;i++){x.fillStyle=`rgba(90,80,70,${r()*0.15})`;x.fillRect(r()*256,r()*256,2,2);}return ctex(c,true);}
export function crackTex(seed){const [c,x]=cv(512,512);const r=rng(seed);x.translate(256,256);x.strokeStyle='#1c1418';x.lineCap='round';
  for(let i=0;i<14;i++){let a=i/14*Math.PI*2+r()*0.4,px=0,py=0;x.lineWidth=7;x.beginPath();x.moveTo(0,0);for(let k=0;k<7;k++){a+=(r()-0.5)*0.7;const l=20+r()*22;px+=Math.cos(a)*l;py+=Math.sin(a)*l;x.lineWidth=Math.max(1,7-k);x.lineTo(px,py);}x.stroke();}
  const g=x.createRadialGradient(0,0,0,0,0,120);g.addColorStop(0,'rgba(20,12,16,0.85)');g.addColorStop(0.5,'rgba(40,30,34,0.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,130,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);return t;}
function cloudTex(seed){const [c,x]=cv(512,256);const r=rng(seed);const blobs=[];for(let i=0;i<16;i++){blobs.push([80+r()*350,120+r()*70-(i<6?40:0),35+r()*55]);}
  // shadow base
  const layer=(col,dy,shrink)=>{x.fillStyle=col;for(const [bx,by,br] of blobs){x.beginPath();x.arc(bx,by+dy,Math.max(4,br-shrink),0,7);x.fill();}};
  layer('#c9cfe6',0,0);layer('#ffffff',-14,10);layer('#fffdf6',-24,26);
  x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#000');g.addColorStop(0.86,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,256);
  return ctex(c);}
function signTex(lines,bg,fg,w=512,h=128){const [c,x]=cv(w,h);x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  lines.forEach((l,i)=>{x.font=`${l[1]}px Montserrat Black, sans-serif`;x.fillText(l[0],w/2,h*(i+0.5)/lines.length);});return ctex(c);}
function clockTex(){const [c,x]=cv(256,256);x.fillStyle='#f4eedc';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.lineWidth=10;x.strokeStyle='#2b2228';x.stroke();
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.lineWidth=i%3?4:9;x.beginPath();x.moveTo(128+Math.sin(a)*96,128-Math.cos(a)*96);x.lineTo(128+Math.sin(a)*112,128-Math.cos(a)*112);x.stroke();}return ctex(c);}
// ---------- build
export function buildEnv(scene){
  const E={scene,groups:{},dyn:[],flatten:[]};const r=rng(1234);
  // sky dome
  E.skyU={top:{value:new THREE.Color('#3d5fa8')},mid:{value:new THREE.Color('#8ec5ea')},hor:{value:new THREE.Color('#ffe2b5')},sunDir:{value:new THREE.Vector3(0.3,0.25,-1).normalize()},sunC:{value:new THREE.Color('#fff2c4')},band:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(500,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:E.skyU,
    vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform vec3 top,mid,hor,sunC,sunDir;uniform float band;varying vec3 vP;
      void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):mix(hor,mid,smoothstep(-0.02,0.18,h));
      float s=dot(normalize(vP),normalize(sunDir));c+=sunC*(smoothstep(0.9965,0.9975,s)*1.2+pow(max(s,0.0),40.0)*0.35);
      float b=step(0.5,fract(h*40.0))*band*0.05;c-=b;gl_FragColor=vec4(c,1.0);}`}));
  sky.renderOrder=-10;sky.userData.noOutline=true;scene.add(sky);E.sky=sky;
  // moon
  const [mc,mx]=cv(256,256);mx.fillStyle='#f3efe0';mx.beginPath();mx.arc(128,128,120,0,7);mx.fill();const mr=rng(9);for(let i=0;i<14;i++){mx.fillStyle='rgba(180,170,160,0.45)';mx.beginPath();mx.arc(40+mr()*176,40+mr()*176,6+mr()*22,0,7);mx.fill();}
  E.moonCtx=mx;E.moonCanvas=mc;E.moonTex=ctex(mc);
  E.moon=new THREE.Mesh(new THREE.CircleGeometry(14,40),new THREE.MeshBasicMaterial({map:E.moonTex,transparent:true,fog:false,depthWrite:false}));E.moon.position.set(30,200,-380);E.moon.lookAt(0,0,0);E.moon.userData.noOutline=true;scene.add(E.moon);
  // clouds
  E.clouds=[];for(let i=0;i<14;i++){const tx=cloudTex(100+i);const m=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,fog:false,color:0xffffff});
    const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);const a=(i/14)*Math.PI*2+r()*0.3,d=300+r()*120;const s=90+r()*120;p.scale.set(s,s/2,1);p.position.set(Math.sin(a)*d,40+r()*90,-Math.cos(a)*d);p.lookAt(0,p.position.y*0.6,0);p.userData.noOutline=true;p.userData.home=p.position.clone();p.renderOrder=-9;scene.add(p);E.clouds.push(p);}
  // a wall of clouds in the -z sky (the one that gets split by the serious punch)
  for(let i=0;i<12;i++){const tx=cloudTex(300+i);const m=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,fog:false});const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);const s=110+r()*60;p.scale.set(s,s/2,1);p.position.set(-260+i*47+r()*10,110+r()*50,-270-r()*20);p.userData.noOutline=true;p.renderOrder=-8;scene.add(p);E.clouds.push(p);}
  // ground
  const asp=asphaltTex();asp.repeat.set(40,40);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),tmat({map:asp,color:0xffffff}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.userData.noOutline=true;scene.add(ground);E.ground=ground;
  // road markings: roads along x and z, width 14 (|z|<7 , |x|<7)
  const white=new THREE.MeshBasicMaterial({color:0xe9e6dc});const yel=new THREE.MeshBasicMaterial({color:0xe8b23c});
  const mk=(w,d,x,z,m)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);q.rotation.x=-Math.PI/2;q.position.set(x,0.012,z);q.userData.noOutline=true;q.receiveShadow=true;scene.add(q);return q;};
  for(let s=-1;s<=1;s+=2){for(let d=12;d<180;d+=6){mk(3,0.22,s*d,0,yel);mk(0.22,3,0,s*d,yel);} 
    for(let k=-6;k<=6;k+=1.2){mk(0.7,3.2,k,s*9.2,white);mk(3.2,0.7,s*9.2,k,white);} // crosswalks
    mk(0.25,360,s*6.6,0,white);mk(360,0.25,0,s*6.6,white);}

  // v2 road detail decals: Japanese road text, manholes, tar patches, stains
  {const dm=(c,w,d,x,z,ry=0,y=0.014)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshToonMaterial({map:t,transparent:true,depthWrite:false}));q.rotation.x=-Math.PI/2;q.rotation.z=ry;q.position.set(x,y,z);q.userData.noOutline=true;q.material.userData.outlineParameters={visible:false};q.receiveShadow=true;scene.add(q);return q;};
   const txt=(s)=>{const [c,x]=cv(512,1024);x.fillStyle='rgba(235,232,222,0.92)';x.font='300px Dela, sans-serif';x.textAlign='center';x.textBaseline='middle';const ch=[...s];ch.forEach((k,i)=>{x.save();x.translate(256,180+i*330);x.scale(1,1.0);x.fillText(k,0,0);x.restore();});return c;};
   const r=rng(91);
   // 止まれ before each crosswalk (text reads toward the intersection)
   for(const s of [-1,1]){dm(txt('止まれ'),2.2,4.4,s*12.8,-3.4,s>0?Math.PI/2:-Math.PI/2);dm(txt('止まれ'),2.2,4.4,3.4,s*12.8,s>0?0:Math.PI);}
   const man=()=>{const [c,x]=cv(256,256);x.fillStyle='#2a272c';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#5a5560';x.lineWidth=10;x.beginPath();x.arc(128,128,110,0,7);x.stroke();x.lineWidth=5;for(let i=-90;i<=90;i+=22){x.beginPath();x.moveTo(128+i,128-Math.sqrt(100*100-i*i));x.lineTo(128+i,128+Math.sqrt(100*100-i*i));x.stroke();}x.fillStyle='#6a6470';x.beginPath();x.arc(128,128,26,0,7);x.fill();return c;};
   for(const p of [[-4.5,3.5],[5,-4],[22,2.5],[-24,-3],[3.8,20],[-3,-26]])dm(man(),0.9,0.9,p[0],p[1]);
   const patch=()=>{const [c,x]=cv(512,256);x.fillStyle='rgba(38,36,42,0.85)';x.fillRect(10,10,492,236);const rr=rng(Math.floor(r()*999));for(let i=0;i<4000;i++){const v=40+rr()*40|0;x.fillStyle=`rgba(${v},${v},${v+4},0.5)`;x.fillRect(rr()*512,rr()*256,2,2);}x.strokeStyle='rgba(20,18,22,0.9)';x.lineWidth=6;x.strokeRect(10,10,492,236);return c;};
   for(let i=0;i<14;i++){const a=r()<0.5;const x0=a?(r()-0.5)*60:(r()-0.5)*10,z0=a?(r()-0.5)*10:(r()-0.5)*60;dm(patch(),2+r()*4,1+r()*2,x0,z0,r()*0.3,0.011);}
   const stain=()=>{const [c,x]=cv(256,256);const rr=rng(Math.floor(r()*999));for(let i=0;i<8;i++){x.fillStyle=`rgba(15,12,18,${0.12+rr()*0.15})`;x.beginPath();x.ellipse(128+(rr()-0.5)*80,128+(rr()-0.5)*80,30+rr()*70,20+rr()*50,rr()*3,0,7);x.fill();}return c;};
   for(let i=0;i<26;i++)dm(stain(),1.5+r()*2.5,1.5+r()*2.5,(r()-0.5)*80*(r()<0.5?1:0.15),(r()-0.5)*80*(r()<0.5?0.15:1),r()*3,0.010);
   // stop lines
   for(const s of [-1,1]){mk(0.45,6,s*11.2,-3.3,white);mk(6,0.45,3.3,s*11.2,white);} }
  // sidewalks: 4 corner blocks raised
  const tt=tileTex();tt.repeat.set(30,30);const sideM=tmat({map:tt});const curbM=tmat({color:0x9c958c});
  for(const sx of [-1,1])for(const sz of [-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(190,0.18,190),sideM);b.position.set(sx*(10.5+95),0.09,sz*(10.5+95));b.receiveShadow=true;b.userData.noOutline=true;scene.add(b);}
  // buildings
  const facs=[0,1,2,3,4,5].map(k=>facadeTex(rng(50+k),k));
  E.buildings=[];
  const roofM=tmat({color:0x8d8680});
  const addB=(x,z,w,d,h,k,tag)=>{const ft=facs[k].clone();ft.needsUpdate=true;ft.repeat.set(Math.max(1,Math.round(w/7)),Math.max(1,Math.round(h/12)));const ft2=facs[k].clone();ft2.needsUpdate=true;ft2.repeat.set(Math.max(1,Math.round(d/7)),Math.max(1,Math.round(h/12)));
    const fm=tmat({map:ft}),fm2=tmat({map:ft2});const g=new THREE.BoxGeometry(w,h,d);g.translate(0,h/2,0);
    const m=new THREE.Mesh(g,[fm2,fm2,roofM,roofM,fm,fm]);m.position.set(x,0.18,z);m.castShadow=true;m.receiveShadow=true;m.userData.outlineParameters={thickness:0.002,color:[0.12,0.08,0.1]};
    scene.add(m);
    // roof props
    if(r()<0.7){const t=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,2,12),tmat({color:0x7a8a96}));t.position.set(x+(r()-0.5)*w*0.5,h+1.2,z+(r()-0.5)*d*0.5);scene.add(t);m.userData.props=[t];}
    const parapet=new THREE.Mesh(new THREE.BoxGeometry(w+0.4,0.6,d+0.4),roofM);parapet.position.set(x,h+0.3+0.18,z);scene.add(parapet);(m.userData.props=m.userData.props||[]).push(parapet);
    m.userData.h=h;m.userData.tag=tag;E.buildings.push(m);return m;};
  for(const sx of [-1,1])for(const sz of [-1,1]){
    let off=12;let k=0;
    while(off<110){const w=7+r()*9;const h=10+r()*34+(off>40?r()*20:0);addB(sx*(off+w/2),sz*(12.5+5),w,9,h,(k++ + (sx+2)*(sz+3))%6,`${sx},${sz},x`);off+=w+0.6;}
    off=12+9+1;while(off<110){const d=7+r()*9;const h=10+r()*34+(off>40?r()*20:0);addB(sx*(12.5+5),sz*(off+d/2),9,d,h,(k++ + 3)%6,`${sx},${sz},z`);off+=d+0.6;}
    // back rows
    for(let i=0;i<10;i++){const w=8+r()*10,h=20+r()*50;addB(sx*(26+r()*80),sz*(30+r()*70),w,w,h,(i+k)%6,'back');}
  }
  // distant skyline ring (instanced, fog-faded silhouettes)
  const N=260;const skT=facadeTex(rng(77),1);skT.repeat.set(2,6);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,0.5,0),tmat({map:skT,color:0xb8c2d8}),N);const M=new THREE.Matrix4();
  for(let i=0;i<N;i++){const a=r()*Math.PI*2,d=150+r()*150,w=10+r()*18,h=25+r()*90;M.compose(new THREE.Vector3(Math.sin(a)*d,0,Math.cos(a)*d),new THREE.Quaternion(),new THREE.Vector3(w,h,w));im.setMatrixAt(i,M);}
  im.userData.noOutline=true;scene.add(im);E.skyline=im;
  // street props
  const poleM=tmat({color:0x5d5a5e}),lampM=new THREE.MeshBasicMaterial({color:0xfff2c8});
  E.lamps=[];
  for(const sx of [-1,1])for(let d=14;d<100;d+=16){for(const axis of [0,1]){
    const p=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,6.5,8),poleM);pole.position.y=3.25;const arm=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.1,0.1),poleM);arm.position.set(-0.6,6.4,0);const head=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.15,0.3),lampM);head.position.set(-1.2,6.3,0);head.userData.noOutline=true;p.add(pole,arm,head);
    if(axis===0){p.position.set(sx*d,0.18,8);p.rotation.y=Math.PI/2*(sx>0?1:1);} else {p.position.set(8,0.18,sx*d);}
    scene.add(p);E.lamps.push(p);}}
  // utility poles + wires along z=-8.4
  const wireM=new THREE.LineBasicMaterial({color:0x1d1a20});
  const polesX=[];for(let x=-100;x<=100;x+=20){if(Math.abs(x)<9)continue;const p=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.18,10,8),tmat({color:0x8a7f74}));p.position.set(x,5.18,-8.6);scene.add(p);const cb=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.12,1.6),poleM);cb.position.set(x,9.2,-8.6);scene.add(cb);polesX.push(x);}
  for(const dz of [-0.6,0,0.6]){const pts=[];for(let i=0;i<polesX.length-1;i++){const a=polesX[i],b=polesX[i+1];if(b-a>25)continue;for(let k=0;k<=10;k++){const u=k/10;pts.push(new THREE.Vector3(a+(b-a)*u,9.2-Math.sin(u*Math.PI)*0.7,-8.6+dz));}}
    const g=new THREE.BufferGeometry().setFromPoints(pts);const l=new THREE.Line(g,wireM);l.userData.noOutline=true;scene.add(l);}
  // vending machines & trees & parked cars
  const vmM=[tmat({color:0xd23a3a}),tmat({color:0x2f6fc4})];
  [[-10.5,-9.4,0],[-11.6,-9.4,1],[10.8,9.6,1]].forEach(([x,z,k])=>{const v=new THREE.Mesh(new THREE.BoxGeometry(1,1.85,0.75),vmM[k]);v.position.set(x,0.18+0.92,z);v.castShadow=true;scene.add(v);const f=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.9),new THREE.MeshBasicMaterial({color:0xe8f4ff}));f.position.set(x,1.5,z+(z<0?0.38:-0.38));if(z>0)f.rotation.y=Math.PI;f.userData.noOutline=true;scene.add(f);});
  const leafM=tmat({color:0x5b9a4a}),trunkM=tmat({color:0x6b4a32});
  for(const [x,z] of [[-20,-8.7],[-36,-8.7],[22,-8.7],[38,-8.7],[-20,8.7],[26,8.7],[-8.7,24],[8.7,-30]]){const g=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.2,2.4,8),trunkM);tr.position.y=1.2;g.add(tr);for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1+r()*0.5,1),leafM);s.position.set((r()-0.5)*1.2,2.8+r()*1.0,(r()-0.5)*1.2);s.castShadow=true;g.add(s);}g.position.set(x,0.18,z);scene.add(g);}
  const carCols=[0xe8e3da,0x3b5b92,0xc44f3a,0x2d2d33];E.cars=[];
  [[-24,-5.2,0],[-31,-5.2,1],[30,5.2,2],[18,-5.2,3],[-5.2,28,0],[5.2,-30,2]].forEach(([x,z,k],i)=>{E.cars.push(makeCar(scene,x,z,carCols[k],(Math.abs(z)>Math.abs(x))?0:Math.PI/2));});
  // clock tower (behind, visible in wide shots)
  const tw=new THREE.Mesh(new THREE.BoxGeometry(6,48,6).translate(0,24,0),tmat({color:0xc9b79c}));tw.position.set(-30,0,-46);tw.castShadow=true;scene.add(tw);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(4.6,7,4).translate(0,3.5,0),tmat({color:0x7a3b33}));roof.rotation.y=Math.PI/4;roof.position.set(-30,48,-46);scene.add(roof);
  E.clockFace=new THREE.Mesh(new THREE.CircleGeometry(2.4,32),new THREE.MeshBasicMaterial({map:clockTex()}));E.clockFace.position.set(-30,40,-42.95);E.clockFace.userData.noOutline=true;scene.add(E.clockFace);
  const hm=new THREE.MeshBasicMaterial({color:0x1d1418});E.hHour=new THREE.Mesh(new THREE.BoxGeometry(0.22,1.2,0.05).translate(0,0.6,0),hm);E.hMin=new THREE.Mesh(new THREE.BoxGeometry(0.14,1.9,0.05).translate(0,0.95,0),hm);
  for(const h of [E.hHour,E.hMin]){h.position.set(-30,40,-42.9);h.userData.noOutline=true;scene.add(h);}
  // supermarket: on corner block (+x,-z) facing road z=-8.5? put it on x-road side at x 40..60, z -10
  const sm=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(22,9,12).translate(0,4.5,0),tmat({color:0xf1ede4}));body.castShadow=true;sm.add(body);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(22.2,1.2,12.2),tmat({color:0x2f9a55}));stripe.position.y=6.2;sm.add(stripe);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(14,2.6),new THREE.MeshBasicMaterial({map:signTex([['SUPER MARKET',78]],'#2f9a55','#ffffff',1024,190)}));sign.position.set(0,7.8,6.02);sign.userData.noOutline=true;sm.add(sign);
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(16,3.6),new THREE.MeshBasicMaterial({map:signTex([['',10]],'#9fd3e8','#7fb3c8',512,128)}));glass.position.set(0,2.0,6.02);glass.userData.noOutline=true;sm.add(glass);
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(6.5,2.4),new THREE.MeshBasicMaterial({map:signTex([['CABBAGE -50%',70],['6:00 PM ONLY',52]],'#ffe14d','#d2231e',512,190)}));banner.position.set(6.5,4.6,6.05);banner.userData.noOutline=true;sm.add(banner);
  sm.position.set(48,0.18,-20);sm.rotation.y=0;scene.add(sm);E.market=sm;sm.traverse(o=>{if(o.isMesh)o.userData.noOutline=true;});
  // remove buildings overlapping market
  E.buildings=E.buildings.filter(b=>{if(b.position.x>34&&b.position.x<64&&b.position.z<-11&&b.position.z>-30){scene.remove(b);(b.userData.props||[]).forEach(p=>scene.remove(p));return false;}return true;});
  // produce stand with cabbages in front of market
  const stand=new THREE.Mesh(new THREE.BoxGeometry(3,0.9,1.4).translate(0,0.45,0),tmat({color:0x9b6b3d}));stand.position.set(44,0.18,-12.6);scene.add(stand);
  E.cabbageStand=stand;
  // lights
  E.hemi=new THREE.HemisphereLight(0xbfd9ff,0x6a5a50,1.1);scene.add(E.hemi);
  E.sun=new THREE.DirectionalLight(0xfff0d0,2.4);E.sun.castShadow=true;E.sun.shadow.mapSize.set(2048,2048);const sc=E.sun.shadow.camera;sc.left=-26;sc.right=26;sc.top=26;sc.bottom=-26;sc.near=1;sc.far=160;E.sun.shadow.bias=-0.0006;E.sun.shadow.normalBias=0.02;
  scene.add(E.sun);scene.add(E.sun.target);
  E.fill=new THREE.DirectionalLight(0x9fb8ff,0.6);scene.add(E.fill);
  E.rimL=new THREE.DirectionalLight(0xffd0a0,0.0);scene.add(E.rimL);
  scene.fog=new THREE.Fog(0xffe2b5,60,330);
  return E;
}
export function makeCar(scene,x,z,col,rot){const g=new THREE.Group();const m=tmat({color:col});const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.7,4.2).translate(0,0.65,0),m);const c=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.6,2.2).translate(0,1.3,-0.2),m);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(1.62,0.45,2.0).translate(0,1.32,-0.2),tmat({color:0x2c3e55}));const wm=tmat({color:0x1b1b1f});
  g.add(b,c,gl);for(const [wx,wz] of [[-0.85,1.3],[0.85,1.3],[-0.85,-1.3],[0.85,-1.3]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.25,14),wm);w.rotation.z=Math.PI/2;w.position.set(wx,0.34,wz);g.add(w);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.position.set(x,0.0,z);g.rotation.y=rot;scene.add(g);g.userData.home=g.position.clone();g.userData.homeR=rot;return g;}
// ---------- lighting rigs
export const RIGS={
 day:{top:'#2f57a8',mid:'#8cc4ec',hor:'#ffe3bd',sun:[40,60,30],sunC:'#fff4dc',sunI:3.0,hemiS:'#dceaff',hemiG:'#8a7a6e',hemiI:1.5,fill:'#a9c0ff',fillI:0.5,fog:'#e9e3d6',fogN:70,fogF:330,rim:'#fff0d0',rimI:0.45,cloud:'#ffffff',sunDir:[0.3,0.35,-1],band:0},
 dusk:{top:'#2c2456',mid:'#d56a5f',hor:'#ffb76b',sun:[-60,18,-50],sunC:'#ffb35c',sunI:2.6,hemiS:'#ffb8a0',hemiG:'#40304a',hemiI:0.95,fill:'#7c7fe0',fillI:0.55,fog:'#e69a78',fogN:50,fogF:300,rim:'#ffb070',rimI:0.75,cloud:'#ffc4a8',sunDir:[-0.6,0.12,-0.8],band:0},
 serious:{top:'#1a0306',mid:'#7a0d10',hor:'#ff4a1c',sun:[30,30,-50],sunC:'#ffc8a8',sunI:2.6,hemiS:'#ffa890',hemiG:'#3a1418',hemiI:1.0,fill:'#5a7aff',fillI:0.7,fog:'#7a1a14',fogN:30,fogF:240,rim:'#ff3a20',rimI:0.9,cloud:'#5a1418',sunDir:[0.3,0.1,-1],band:1},
 white:{top:'#ffffff',mid:'#fff6ea',hor:'#ffffff',sun:[0,50,40],sunC:'#ffffff',sunI:3.2,hemiS:'#ffffff',hemiG:'#d8d0e0',hemiI:1.8,fill:'#ffffff',fillI:0.8,fog:'#ffffff',fogN:10,fogF:120,rim:'#ffffff',rimI:1,cloud:'#ffffff',sunDir:[0,0.5,-1],band:0},
 night:{top:'#060a1e',mid:'#1b2450',hor:'#3d4a86',sun:[-30,50,40],sunC:'#b8c8ff',sunI:1.2,hemiS:'#5b6fb8',hemiG:'#1a1420',hemiI:0.7,fill:'#ff9a5a',fillI:0.5,fog:'#232c58',fogN:40,fogF:260,rim:'#8fd0ff',rimI:0.8,cloud:'#3a4478',sunDir:[-0.4,0.4,-1],band:0},
};
const C=s=>new THREE.Color(s);
export function mixRig(a,b,t){if(t<=0)return a;if(t>=1)return b;const o={};for(const k in a){const va=a[k],vb=b[k];if(typeof va==='string')o[k]='#'+C(va).lerp(C(vb),t).getHexString();else if(Array.isArray(va))o[k]=va.map((v,i)=>v+(vb[i]-v)*t);else o[k]=va+(vb-va)*t;}return o;}
export function applyRig(E,R,center,fighterRim){
  E.skyU.top.value.set(R.top);E.skyU.mid.value.set(R.mid);E.skyU.hor.value.set(R.hor);E.skyU.sunC.value.set(R.sunC);E.skyU.sunDir.value.set(...R.sunDir).normalize();E.skyU.band.value=R.band;
  E.sun.color.set(R.sunC);E.sun.intensity=R.sunI;E.sun.position.set(center.x+R.sun[0],R.sun[1],center.z+R.sun[2]);E.sun.target.position.copy(center);
  E.hemi.color.set(R.hemiS);E.hemi.groundColor.set(R.hemiG);E.hemi.intensity=R.hemiI;
  E.fill.color.set(R.fill);E.fill.intensity=R.fillI;E.fill.position.set(center.x-R.sun[0],20,center.z-R.sun[2]);
  E.scene.fog.color.set(R.fog);E.scene.fog.near=R.fogN;E.scene.fog.far=R.fogF;
  for(const c of E.clouds)c.material.color.set(R.cloud);
  fighterRim.color.set(R.rim);fighterRim.str.value=R.rimI;
}
