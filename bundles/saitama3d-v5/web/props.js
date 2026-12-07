import * as THREE from 'three';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
import {tmat,rng} from './env.js';
const L=new GLTFLoader();const CACHE={};
export async function load(name){if(CACHE[name])return CACHE[name];
  const g=await new Promise((res,rej)=>L.load('props/'+name+'.glb',res,undefined,rej));const root=g.scene;
  root.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];const nm=ms.map(m=>{if(m.map){m.map.colorSpace=THREE.SRGBColorSpace;m.map.magFilter=THREE.NearestFilter;}return tmat({map:m.map||null,color:m.map?0xffffff:m.color});});o.material=Array.isArray(o.material)?nm:nm[0];o.castShadow=true;o.receiveShadow=true;o.userData.outlineParameters={thickness:0.003,color:[0.1,0.07,0.09]};}});
  root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root);CACHE[name]={root,bb,size:bb.getSize(new THREE.Vector3())};return CACHE[name];}
// place a clone: fit = {h:height} | {l:longest horizontal} ; base at y
export function place(P,parent,{x=0,y=0.18,z=0,ry=0,h,l,s}){const c=P.root.clone(true);let k=s||1;if(h)k=h/P.size.y;if(l)k=l/Math.max(P.size.x,P.size.z);c.scale.setScalar(k);
  const cx=(P.bb.min.x+P.bb.max.x)/2,cz=(P.bb.min.z+P.bb.max.z)/2;const inner=new THREE.Group();c.position.set(-cx*k,-P.bb.min.y*k,-cz*k);inner.add(c);inner.position.set(x,y,z);inner.rotation.y=ry;parent.add(inner);return inner;}
export const NAMES={cars:['car/sedan','car/taxi','car/suv','car/van','car/police','car/delivery','car/hatchback-sports','car/truck','car/suv-luxury','car/sedan-sports'],
  road:['road/traffic-light','road/road-sign-stop','road/road-sign-street','road/dumpster','road/construction-cone','road/construction-barrier','road/light-square'],
  com:['com/building-a','com/building-b','com/building-c','com/building-d','com/building-e','com/building-f','com/building-g','com/building-h','com/detail-awning','com/detail-awning-wide','com/detail-parasol-a','com/detail-parasol-b'],
  nat:['nat/tree_oak','nat/tree_default','nat/tree_detailed','nat/tree_fat','nat/plant_bushLarge','nat/plant_bush','nat/plant_bushDetailed','sub/planter','sub/tree-large','sub/tree-small','sub/fence-low']};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};
const ctex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
const SHOPS=[['ラーメン','#c8352c'],['コンビニ','#2f8f4e'],['薬局','#2a62b8'],['カフェ','#7a4a2e'],['本屋','#5a3f8f'],['居酒屋','#a8282a'],['寿司','#1f5f8b'],['クリーニング','#3a9ab0'],['花屋','#d65a8c'],['パン屋','#d98c2a'],['定食','#6b6b2a'],['ゲーム','#e0482f']];
function shopTex(r,name,col){const [c,x]=cv(512,320);x.fillStyle='#3a3438';x.fillRect(0,0,512,320);
  x.fillStyle=col;x.fillRect(0,0,512,84);x.fillStyle='rgba(255,255,255,0.18)';x.fillRect(0,0,512,10);
  x.fillStyle='#fff';x.font=`${name.length>4?48:62}px Dela, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(name,256,46);
  // glass
  const g=x.createLinearGradient(0,100,0,320);g.addColorStop(0,'#bfe3f2');g.addColorStop(1,'#6e9fb8');x.fillStyle=g;x.fillRect(14,98,484,212);
  x.fillStyle='rgba(255,250,230,0.55)';for(let i=0;i<5;i++){x.fillRect(30+r()*400,130+r()*120,20+r()*50,8+r()*40);} // goods
  x.strokeStyle='#2b2628';x.lineWidth=8;for(const px of [14,135,256,377,498]){x.beginPath();x.moveTo(px,98);x.lineTo(px,312);x.stroke();}x.strokeRect(14,98,484,214);
  x.fillStyle='rgba(255,255,255,0.35)';x.beginPath();x.moveTo(40,104);x.lineTo(90,104);x.lineTo(40,200);x.fill();
  x.fillStyle=col;x.fillRect(200,190,112,46);x.fillStyle='#fff';x.font='30px Bang, sans-serif';x.fillText(r()<0.5?'OPEN':'SALE',256,214);return ctex(c);}
function kanbanTex(name,col){const [c,x]=cv(128,512);x.fillStyle=col;x.fillRect(0,0,128,512);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(8,8,112,496);x.fillStyle='#fff';x.font='88px Dela, sans-serif';x.textAlign='center';x.textBaseline='middle';const ch=[...name].slice(0,5);ch.forEach((k,i)=>x.fillText(k,64,60+i*(400/Math.max(ch.length,1))+((5-ch.length)*30)));return ctex(c);}
function awnTex(col){const [c,x]=cv(256,64);for(let i=0;i<8;i++){x.fillStyle=i%2?'#f4f0e6':col;x.fillRect(i*32,0,32,64);}return ctex(c);}
export async function dress(E,scene,tmatF){const r=rng(777);
  const recolor=(P)=>{P.root.traverse(o=>{if(o.isMesh){const c=o.material.color;if(c.g>c.r*1.05)o.material.color.set(r()<0.5?0x4f9a3e:0x67ad48);else o.material.color.set(0x6b4a32);}});};
  const cars=await Promise.all(NAMES.cars.map(load));
  const trees=[await load('sub/tree-large'),await load('nat/tree_oak'),await load('nat/tree_detailed'),await load('sub/tree-small')];recolor(trees[1]);recolor(trees[2]);
  const [tl,stop,street,dump,cone,barr,planter,paraA,paraB]=await Promise.all(['road/traffic-light','road/road-sign-stop','road/road-sign-street','road/dumpster','road/construction-cone','road/construction-barrier','sub/planter','com/detail-parasol-a','com/detail-parasol-b'].map(load));
  const dressCar=(g,i)=>{g.clear();const m=place(cars[i%cars.length],g,{x:0,y:0,z:0,l:4.3});m.scale.x=0.85;};
  // extra parked cars, kept out of the fight area
  const extra=[];for(const s of [-1,1]){for(let d=40;d<110;d+=9+r()*6){if(r()<0.7)extra.push([d*s*(r()<0.5?1:1),-5.2*s,0]);if(r()<0.6)extra.push([5.2*s,d*s+3,1]);}}
  for(const [x,z,ax] of extra){if(x>34&&x<64&&z<0)continue;const g=E.makeCar(scene,x,z,0xffffff,ax?(r()<0.5?0:Math.PI):(Math.PI/2+(r()<0.5?0:Math.PI)));E.cars.push(g);}
  E.cars.forEach(dressCar);
  // trees along both roads
  const NT=await import('./nature.js');const TV=[0,1,2,3,4,5].map(i=>NT.makeTree(500+i*17,{h:5.6+(i%3)*0.7,palette:i}));
  const T=(x,z)=>{const t=TV[Math.floor(r()*TV.length)].clone();t.position.set(x,0.18,z);t.rotation.y=r()*6.28;const k=0.9+r()*0.25;t.scale.setScalar(k);scene.add(t);};
  for(const s of [-1,1])for(let d=16;d<110;d+=10+r()*3){if(!(s<0&&d>34&&d<64))T(d,-9.2*1);if(true)T(s*d,9.2);T(-9.2,s*d+2);T(9.2,s*d-2);}
  // traffic lights, signs
  for(const [x,z,ry] of [[-8.6,-8.6,Math.PI*0.25],[8.6,8.6,-Math.PI*0.75],[8.6,-8.6,-Math.PI*0.25],[-8.6,8.6,Math.PI*0.75]])place(tl,scene,{x,z,ry,h:5.2});
  place(stop,scene,{x:9.4,z:-13.5,ry:0,h:2.8});place(street,scene,{x:-9.4,z:13.5,ry:Math.PI/2,h:3.2});place(street,scene,{x:13.5,z:9.4,ry:0,h:3.2});
  // street furniture
  for(const [x,z,ry] of [[-30,12.3,0],[27,-12.3,Math.PI],[12.3,34,Math.PI/2]])place(dump,scene,{x,z,ry,l:2.2});
  for(let i=0;i<6;i++)place(cone,scene,{x:-60+i*1.6,y:0,z:-5.6,h:0.75});place(barr,scene,{x:-52,y:0,z:-5.0,ry:Math.PI/2,l:2.2});place(barr,scene,{x:-63,y:0,z:-5.0,ry:Math.PI/2,l:2.2});
  for(const [x,z] of [[-22,-11.6],[-25.5,-11.6],[24,11.6]]){place(r()<0.5?paraA:paraB,scene,{x,z,h:2.7});}
  for(let i=0;i<10;i++){const s=r()<0.5?-1:1;const d=14+r()*80;place(planter,scene,r()<0.5?{x:d*s,z:12.0*(r()<0.5?-1:1),l:1.6}:{x:12.0*(r()<0.5?-1:1),z:d*s,ry:Math.PI/2,l:1.6});}
  // shop fronts + vertical signs on the front row
  for(const b of E.buildings){const tag=b.userData.tag||'';if(tag==='back')continue;const p=b.geometry.parameters;const [sx,sz,ax]=tag.split(',');const n=ax==='x'?[0,-Math.sign(+sz)]:[-Math.sign(+sx),0];
    const half=ax==='x'?p.depth/2:p.width/2;const fw=(ax==='x'?p.width:p.depth)-0.6;const th=Math.atan2(n[0],n[1]);const fx=b.position.x+n[0]*(half+0.03),fz=b.position.z+n[1]*(half+0.03);
    const [name,col]=SHOPS[Math.floor(r()*SHOPS.length)];
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(fw,fw*320/512>3.8?3.8:fw*320/512),new THREE.MeshToonMaterial({map:shopTex(r,name,col)}));const hh=sh.geometry.parameters.height;sh.position.set(fx,0.18+hh/2,fz);sh.rotation.y=th;sh.userData.noOutline=true;scene.add(sh);
    const aw=new THREE.Mesh(new THREE.BoxGeometry(fw*0.92,0.08,1.3),tmatF({map:awnTex(col)}));aw.position.set(fx+n[0]*0.6,0.18+hh+0.15,fz+n[1]*0.6);aw.rotation.y=th;aw.rotation.x=0;aw.rotateX(0.22);scene.add(aw);
    if(r()<0.6&&p.height>12){const kb=new THREE.Mesh(new THREE.BoxGeometry(0.18,4.2,1.1),[tmatF({color:0x2b2628}),tmatF({color:0x2b2628}),tmatF({color:0x2b2628}),tmatF({color:0x2b2628}),new THREE.MeshToonMaterial({map:kanbanTex(name,col)}),new THREE.MeshToonMaterial({map:kanbanTex(name,col)})]);
      const side=r()<0.5?-1:1;const t=[n[1],-n[0]];kb.position.set(fx+n[0]*0.6+t[0]*side*(fw/2-0.6),0.18+hh+3.2,fz+n[1]*0.6+t[1]*side*(fw/2-0.6));kb.rotation.y=th+Math.PI/2;scene.add(kb);}
    // AC units
    for(let i=0;i<2;i++){if(r()<0.5)continue;const ac=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.6,0.35),tmatF({color:0xe6e2da}));const t=[n[1],-n[0]];const u=(r()-0.5)*(fw-1.5);ac.position.set(fx+n[0]*0.2+t[0]*u,0.18+hh+1.5+r()*(p.height-hh-3),fz+n[1]*0.2+t[1]*u);ac.rotation.y=th;ac.castShadow=true;scene.add(ac);}
  }
}
