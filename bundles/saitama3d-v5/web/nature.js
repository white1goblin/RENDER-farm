import * as THREE from 'three';
import {tmat,rng} from './env.js';
// --- simple 3D value noise
function hash(x,y,z){let h=x*374761393+y*668265263+z*1274126177;h=(h^(h>>>13))*1274126177;return ((h^(h>>>16))>>>0)/4294967296;}
function vnoise(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);const xf=x-xi,yf=y-yi,zf=z-zi;const s=t=>t*t*(3-2*t);const u=s(xf),v=s(yf),w=s(zf);
  const l=(a,b,t)=>a+(b-a)*t;const c=(i,j,k)=>hash(xi+i,yi+j,zi+k);
  return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w);}
const fbm=(x,y,z)=>vnoise(x,y,z)*0.6+vnoise(x*2.1,y*2.1,z*2.1)*0.3+vnoise(x*4.3,y*4.3,z*4.3)*0.1;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};
const ctex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
// leaf-card texture: a cluster of small leaves
function leafTex(seed,cols){const [c,x]=cv(256,256);const r=rng(seed);for(let i=0;i<70;i++){const a=r()*6.28,d=r()*95;const px=128+Math.cos(a)*d,py=128+Math.sin(a)*d;x.save();x.translate(px,py);x.rotate(r()*6.28);
  x.fillStyle=cols[Math.floor(r()*cols.length)];x.beginPath();x.ellipse(0,0,15,7,0,0,7);x.fill();x.strokeStyle='rgba(20,40,15,0.35)';x.lineWidth=1.5;x.beginPath();x.moveTo(-13,0);x.lineTo(13,0);x.stroke();x.restore();}return ctex(c);}
function blob(r0,seed,det=3){const g=new THREE.IcosahedronGeometry(r0,det);const p=g.attributes.position;const v=new THREE.Vector3();const col=[];
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();const k=1+(fbm(n.x*2.2+seed,n.y*2.2,n.z*2.2)-0.5)*0.55+(fbm(n.x*7+seed,n.y*7,n.z*7)-0.5)*0.18;v.copy(n).multiplyScalar(r0*k);v.y*=0.82;p.setXYZ(i,v.x,v.y,v.z);
    const t=THREE.MathUtils.clamp((n.y+1)/2,0,1);col.push(0.55+t*0.5,0.55+t*0.5,0.55+t*0.5);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;}
function branch(a,b,r1,r2,m){const d=new THREE.Vector3().subVectors(b,a);const L=d.length();const g=new THREE.CylinderGeometry(r2,r1,L,8,1);g.translate(0,L/2,0);const mesh=new THREE.Mesh(g,m);mesh.position.copy(a);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;return mesh;}
export function makeTree(seed,{h=6.5,palette=0}={}){const r=rng(seed);const g=new THREE.Group();
  const PAL=[['#3f7f33','#4f9a3e','#67ad48','#82c25a'],['#356f3a','#467f44','#5e9a52','#7cb565'],['#4a8a2e','#5fa23a','#7dbb4a','#9ccf62']][palette%3];
  const trunkM=tmat({color:0x5e4130});const leafM=tmat({color:new THREE.Color(PAL[1]),vertexColors:true});const leafM2=tmat({color:new THREE.Color(PAL[2]),vertexColors:true});
  const base=new THREE.Vector3(0,0,0),top=new THREE.Vector3((r()-0.5)*0.4,h*0.5,(r()-0.5)*0.4);g.add(branch(base,top,0.24,0.17,trunkM));
  // root flare
  const fl=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.38,0.35,8),trunkM);fl.position.y=0.17;g.add(fl);
  const tips=[];const nb=4+Math.floor(r()*2);for(let i=0;i<nb;i++){const a=i/nb*6.28+r()*0.6;const len=h*(0.22+r()*0.12);const s=top.clone().add(new THREE.Vector3(0,-r()*h*0.12,0));const e=s.clone().add(new THREE.Vector3(Math.cos(a)*len*0.75,len*(0.6+r()*0.4),Math.sin(a)*len*0.75));g.add(branch(s,e,0.12,0.06,trunkM));tips.push(e);}
  tips.push(top.clone().add(new THREE.Vector3(0,h*0.35,0)));
  const lt=leafTex(seed,PAL);const cardM=new THREE.MeshToonMaterial({map:lt,alphaTest:0.5,side:THREE.DoubleSide});
  for(const [i,t] of tips.entries()){const rr=h*(0.17+r()*0.07);const b=new THREE.Mesh(blob(rr,seed+i*3.7),i%2?leafM:leafM2);b.position.copy(t);b.rotation.y=r()*6.28;b.castShadow=true;b.receiveShadow=true;b.userData.outlineParameters={thickness:0.004,color:[0.08,0.16,0.06]};g.add(b);
    // leaf cards poking out of each clump
    for(let k=0;k<9;k++){const q=new THREE.Mesh(new THREE.PlaneGeometry(rr*0.9,rr*0.9),cardM);const d=new THREE.Vector3(r()-0.5,r()*0.9-0.3,r()-0.5).normalize();q.position.copy(t).addScaledVector(d,rr*0.88);q.lookAt(t.clone().addScaledVector(d,rr*3));q.rotateZ(r()*6.28);q.userData.noOutline=true;q.material.userData.outlineParameters={visible:false};g.add(q);}}
  return g;}
// --- cabbage
function cabLeafTex(light){const [c,x]=cv(512,512);
  const base=light?['#cfe9a2','#e9f6c9']:['#4f9a3a','#9fd172'];
  // leaf silhouette (wavy edge), base at bottom
  x.beginPath();for(let a=0;a<=6.3;a+=0.03){const rx=236+Math.sin(a*11)*9+Math.sin(a*23)*4,ry=250+Math.sin(a*9+1)*8;const px=256+Math.cos(a)*rx,py=262+Math.sin(a)*ry*(Math.sin(a)>0?1.0:1.0);x.lineTo(px,Math.min(512,py));}x.closePath();
  const g=x.createRadialGradient(256,470,40,256,280,330);g.addColorStop(0,base[1]);g.addColorStop(1,base[0]);x.fillStyle=g;x.fill();
  x.save();x.clip();
  // puckered texture: darker blobs between veins
  for(let i=0;i<260;i++){x.fillStyle=light?'rgba(160,200,110,0.22)':'rgba(40,90,30,0.22)';x.beginPath();x.ellipse(Math.random()*512,Math.random()*512,8+Math.random()*14,5+Math.random()*9,Math.random()*3,0,7);x.fill();}
  // side veins branching from midrib, curving up and out
  for(let k=0;k<9;k++){const y0=480-k*52;for(const sgn of [-1,1]){x.strokeStyle=light?'rgba(250,253,235,0.95)':'rgba(225,245,195,0.95)';x.lineWidth=7-k*0.5;x.beginPath();x.moveTo(256,y0);x.bezierCurveTo(256+sgn*60,y0-30,256+sgn*150,y0-70,256+sgn*250,y0-150);x.stroke();
      x.lineWidth=2;for(let j=1;j<4;j++){const t=j/4;const px=256+sgn*250*t,py=y0-150*t*t-20*t;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+sgn*20,py-25,px+sgn*28,py-55);x.stroke();}}}
  // midrib: thick, pale, widening toward base
  x.fillStyle=light?'#fbfdf0':'#eef8dc';x.beginPath();x.moveTo(242,512);x.quadraticCurveTo(250,250,254,20);x.lineTo(258,20);x.quadraticCurveTo(262,250,270,512);x.fill();
  x.strokeStyle='rgba(120,160,90,0.5)';x.lineWidth=2;x.stroke();
  x.restore();
  // dark rim along the edge
  x.strokeStyle=light?'rgba(130,170,90,0.9)':'rgba(40,80,28,0.9)';x.lineWidth=5;x.beginPath();for(let a=0;a<=6.3;a+=0.03){const rx=236+Math.sin(a*11)*9+Math.sin(a*23)*4,ry=250+Math.sin(a*9+1)*8;x.lineTo(256+Math.cos(a)*rx,Math.min(512,262+Math.sin(a)*ry));}x.stroke();
  const t=ctex(c);return t;}
function crossTex(){const [c,x]=cv(512,512);x.fillStyle='#4f9a3a';x.beginPath();x.arc(256,256,252,0,7);x.fill();
  for(let L=0;L<12;L++){const R=238-L*20;x.beginPath();for(let a=0;a<=6.30;a+=0.02){const w=R+Math.sin(a*(4+L%4)+L*1.7)*(6+L*0.7)+Math.sin(a*11+L)*2.5;x.lineTo(256+Math.cos(a)*w,262+Math.sin(a)*w*0.95);}x.closePath();
    x.fillStyle=L===0?'#8cc965':L===1?'#c9e59a':(L%2?'#f2f8d8':'#e2f0bb');x.fill();x.strokeStyle='rgba(140,185,95,0.75)';x.lineWidth=3;x.stroke();}
  x.fillStyle='#f7f3dc';x.beginPath();x.moveTo(256,170);x.quadraticCurveTo(304,300,256,420);x.quadraticCurveTo(208,300,256,170);x.fill();x.strokeStyle='#cddc9a';x.lineWidth=4;x.stroke();
  return ctex(c);}
let LT=null,LT2=null;const tx=()=>{if(!LT){LT=cabLeafTex(false);LT2=cabLeafTex(true);}};
function leaf(R,phiLen,th0,map,seed){const geo=new THREE.SphereGeometry(R,26,20,-phiLen/2,phiLen,th0,Math.PI-th0);const p=geo.attributes.position;const v=new THREE.Vector3();
  for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);const n=v.clone().normalize();const top=Math.max(0,n.y);v.multiplyScalar(1+(fbm(n.x*6+seed,n.y*6,n.z*6)-0.5)*0.1+top*top*0.12);p.setXYZ(k,v.x,v.y,v.z);}geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,tmat({map,side:THREE.DoubleSide,alphaTest:0.5,transparent:false}));m.castShadow=true;m.userData.outlineParameters={thickness:0.003,color:[0.08,0.2,0.06]};return m;}
export function makeCabbage(){tx();const g=new THREE.Group();
  const core=new THREE.Mesh(blob(0.15,4.2,3),tmat({color:0xd9efb2,vertexColors:true}));g.add(core);
  // inner pale leaves wrapping tight
  for(let i=0;i<5;i++){const l=leaf(0.158+i*0.003,2.2,0.35,LT2,i);l.rotation.set(0.15,i*1.3,0);g.add(l);}
  // outer green leaves, cupping up from the base, a few curling open
  for(let i=0;i<7;i++){const l=leaf(0.175+i*0.006,2.4,0.55+(i%3)*0.18,LT,i+9);l.rotation.y=i*0.9+0.3;l.rotateX(-0.08-(i%3)*0.07);g.add(l);}
  g.scale.set(1,0.92,1);return g;}
export function makeHalf(){tx();const g=new THREE.Group();
  // shell behind the cut (local -z), cut face on +z so lookAt(camera) shows it
  const sh=new THREE.SphereGeometry(0.18,32,20,Math.PI,Math.PI);const shell=new THREE.Mesh(sh,tmat({map:LT,side:THREE.DoubleSide}));shell.userData.outlineParameters={thickness:0.003,color:[0.08,0.2,0.06]};g.add(shell);
  for(let i=0;i<3;i++){const l=leaf(0.188+i*0.004,1.3,0.6,LT,i+3);l.rotation.y=Math.PI+(i-1)*0.55;g.add(l);}
  const cut=new THREE.Mesh(new THREE.CircleGeometry(0.182,48),tmat({map:crossTex()}));cut.position.z=0.002;cut.userData.outlineParameters={thickness:0.003,color:[0.08,0.2,0.06]};g.add(cut);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g;}
