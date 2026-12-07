import * as THREE from 'three';
import {OutlineEffect} from './jsm/effects/OutlineEffect.js';
import {loadFighter,applyPose,setExpr,setMouth,preloadTalk,toonMat,makeGrad} from './fighter.js';import {LIP} from './lipsync.js';
function lipAt(w,t){const a=LIP[w];if(!a)return 0;let lv=0;for(const [tt,l] of a){if(tt>t)break;lv=l;}return lv;}
preloadTalk();
import {P,lerpP,toBones,pose as mkPose} from './poses.js';
import {buildEnv,applyRig,mixRig,RIGS,rng,crackTex} from './env.js';
import * as F2 from './fx2d.js';
import * as ST from './story.js';
const W=1080,H=1920,FPS=60;
try{
await document.fonts.load('80px Mont');await document.fonts.load('80px Bang');await document.fonts.load('80px Dela','ドン');
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H);ren.setPixelRatio(1);ren.outputColorSpace=THREE.SRGBColorSpace;
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
const out=document.getElementById('c');const ctx=out.getContext('2d');
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(40,W/H,0.05,1200);
const E=buildEnv(scene);{const ENV=await import('./env.js');E.makeCar=ENV.makeCar;const PR=await import('./props.js');await PR.dress(E,scene,ENV.tmat);}
const RIMA={color:new THREE.Color(1,0.8,0.6),str:{value:0.5}},RIMB={color:new THREE.Color(0.6,0.85,1),str:{value:0.5}};
const FA=await loadFighter(RIMA);const FB=await loadFighter(RIMB,{cape:0xe4ecff});
scene.add(FA.obj,FB.obj);
// ghosts for afterimages
const ghostMat=c=>{const m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.35,depthWrite:false});return m;};
const GH=[];for(let i=0;i<3;i++){const g=await loadFighter(RIMB);g.obj.traverse(o=>{if(o.isMesh){o.material=ghostMat(0x9fe6ff);o.castShadow=false;o.material.userData.outlineParameters={visible:false};}});g.obj.visible=false;scene.add(g.obj);GH.push(g);}
await new Promise(r=>{let done=false;const fin=()=>{if(!done){done=true;r();}};THREE.DefaultLoadingManager.onLoad=fin;setTimeout(fin,9000);});await new Promise(r=>setTimeout(r,500)); // textures
const outline=new OutlineEffect(ren,{defaultThickness:0.0035,defaultColor:[0.07,0.04,0.06]});
scene.traverse(o=>{if(o.userData.noOutline&&o.material){o.material.userData.outlineParameters={visible:false};}});
// rest foot height
const tmpV=new THREE.Vector3();
function boneW(f,name,v=new THREE.Vector3()){f.bones[name][0].getWorldPosition(v);return v;}
applyPose(FA,{});FA.obj.updateMatrixWorld(true);const REST_FOOT=Math.min(boneW(FA,'TOE1_R').y,boneW(FA,'CLANK_R').y);
// ---------- FX pools
const FX=new THREE.Group();scene.add(FX);
const ringMats=[],rings=[];for(let i=0;i<24;i++){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:false});const g=new THREE.Mesh(new THREE.RingGeometry(0.86,1,64),m);g.visible=false;g.userData.noOutline=true;m.userData.outlineParameters={visible:false};FX.add(g);rings.push(g);}
const DEB_N=900;const debM=toonMat({color:0x8c847c},RIMA);debM.userData.outlineParameters={thickness:0.002,color:[0.1,0.07,0.08]};
const debris=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5,0),debM,DEB_N);debris.castShadow=true;debris.frustumCulled=false;FX.add(debris);
// dust puffs
const pc=document.createElement('canvas');pc.width=pc.height=256;{const x=pc.getContext('2d');const r=rng(5);for(const [col,dy,s] of [['#a89a8c',14,1],['#d9cdbf',0,0.85],['#f2e9dd',-14,0.6]]){x.fillStyle=col;for(let i=0;i<9;i++){x.beginPath();x.arc(128+(r()-0.5)*110,128+dy+(r()-0.5)*70,s*(30+r()*30),0,7);x.fill();}}}
const puffT=new THREE.CanvasTexture(pc);puffT.colorSpace=THREE.SRGBColorSpace;
const puffs=[];for(let i=0;i<160;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,color:0xffffff}));s.visible=false;FX.add(s);puffs.push(s);}
const decals=[];
// ---------- props
const props=ST.buildProps?ST.buildProps(scene,toonMat,RIMA):{};
// preprocess story
const S=ST.build({E,THREE});
// precompute pose objects for keys
function prepTrack(tr){for(const k of tr){k._p=typeof k.pose==='string'?mkPose(k.pose,k.over):P(k.pose||{});}tr.sort((a,b)=>a.t-b.t);}
prepTrack(S.A);prepTrack(S.B);
// mocap clips (retargeted BVH)
const MO=await import('./mocap.js');const CLIPS={};S.mocap=S.mocap||[];
for(const ev of S.mocap){ev.key=ev.clip+(ev.mirror?'M':'');if(!CLIPS[ev.key]){const [file,kind]=S.clipFiles[ev.clip];CLIPS[ev.key]=await MO.bake('mocap/'+file,kind,FA,60,!!ev.mirror);}}
for(const k in FA.bones)for(const b of FA.bones[k])b.quaternion.copy(b.userData.restQ);
// ---- special fx setup
const decalM=[];const holeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const r=rng(9);x.fillStyle='#1a1215';x.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,rr=80+r()*45;x.lineTo(128+Math.cos(a)*rr,128+Math.sin(a)*rr);}x.fill();x.fillStyle='#3a2a2a';x.beginPath();x.arc(128,128,60,0,7);x.fill();return new THREE.CanvasTexture(c);})();
for(const ev of S.fx){
  if(ev.type==='decal'){const m=new THREE.Mesh(new THREE.PlaneGeometry(ev.size,ev.size),new THREE.MeshBasicMaterial({map:crackTex(ev.seed||1),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(...ev.pos);m.userData.ev=ev;m.material.userData.outlineParameters={visible:false};scene.add(m);decalM.push(m);}
  if(ev.type==='hole'){const s=4.5;const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:holeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(...ev.pos);m.lookAt(-0.95,1.1,0.2);m.position.addScaledVector(new THREE.Vector3(-0.95,1.1,0.2).sub(m.position).normalize(),0.05);m.userData.ev=ev;m.material.userData.outlineParameters={visible:false};scene.add(m);decalM.push(m);}
  if(ev.type==='flatten'){const o=new THREE.Vector2(...ev.origin),d=new THREE.Vector2(...ev.dir).normalize();let nd=0;
    const list=E.buildings.map(b=>{const rel=new THREE.Vector2(b.position.x,b.position.z).sub(o);const along=rel.dot(d);const lat=Math.abs(rel.x*d.y-rel.y*d.x);return {b,along,lat};}).filter(q=>q.along>4&&q.along<ev.maxD&&q.lat<6+q.along*ev.cone).sort((a,b)=>a.along-b.along);
    for(const q of list){q.b.userData.flatT=ev.t+q.along/ev.speed;if(nd++<18)S.fx.push({type:'dust',t:q.b.userData.flatT,pos:[q.b.position.x,0.3,q.b.position.z],n:6,rad:6,size:6,dur:3.2,col:0xe6dccd,seed:nd*7,rise:2,h:2});}
    for(const c of E.cars){const rel=new THREE.Vector2(c.position.x,c.position.z).sub(o);const along=rel.dot(d);const lat=Math.abs(rel.x*d.y-rel.y*d.x);if(along>2&&along<60&&lat<6+along*ev.cone){c.userData.flyT=ev.t+along/ev.speed;c.userData.flyV=[d.x*14,9,d.y*14];}}}
}
if(window.DBG)console.log('FLAT',E.buildings.filter(b=>b.userData.flatT!==undefined).map(b=>b.position.x.toFixed(0)+','+b.position.z.toFixed(0)+'@'+b.userData.flatT.toFixed(2)).join(' '),'N',E.buildings.length);
{const im=E.skyline,M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();E.skyBase=[];for(let i=0;i<im.count;i++){im.getMatrixAt(i,M);M.decompose(p,q,sc);const it={p:p.clone(),s:sc.clone(),ft:undefined};for(const ev of S.fx){if(ev.type!=='flatten')continue;const along=(p.x-ev.origin[0])*ev.dir[0]+(p.z-ev.origin[1])*ev.dir[1];const lat=Math.abs((p.x-ev.origin[0])*ev.dir[1]-(p.z-ev.origin[1])*ev.dir[0]);if(along>0&&lat<6+along*ev.cone){it.ft=ev.t+along/ev.speed;}}E.skyBase.push(it);}}
E.buildings.forEach(b=>{(b.userData.props||[]).forEach(p=>p.userData.y0=p.position.y);});
E.clouds.forEach(c=>c.userData.h0=c.position.clone());
const moonTex0=E.moonTex;const moonCr=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(E.moonCanvas,0,0);x.strokeStyle='#2a1c1c';x.lineCap='round';const r=rng(13);for(let i=0;i<9;i++){let px=128,py=128,a=i/9*6.28;x.lineWidth=6;x.beginPath();x.moveTo(px,py);for(let k=0;k<6;k++){a+=(r()-0.5)*0.8;px+=Math.cos(a)*18;py+=Math.sin(a)*18;x.lineWidth=Math.max(1,6-k);x.lineTo(px,py);}x.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const evT=(type)=>(S.fx.find(e=>e.type===type)||{}).t;const T_SPLIT=evT('cloudSplit')??999,T_MOON=evT('moonCrack')??999;
function updateWorld(ts){
  for(const m of decalM){const ev=m.userData.ev;m.visible=ts>=ev.t;if(m.visible&&ev.type==='decal'){const s=Math.min(1,(ts-ev.t)/0.12);m.scale.set(s,s,1);}}
  for(const b of E.buildings){const ft=b.userData.flatT;let s=1;if(ft!==undefined&&ts>ft)s=1-0.86*Math.min(1,(ts-ft)/0.35)**0.6;b.scale.y=s;for(const p of (b.userData.props||[])){p.position.y=(p.userData.y0-0.18)*s+0.18;p.visible=s>0.5;}}
  for(const c of E.cars){const ft=c.userData.flyT;if(ft!==undefined&&ts>ft){const lt=ts-ft,v=c.userData.flyV;c.position.set(c.userData.home.x+v[0]*lt,Math.max(0,v[1]*lt-4.9*lt*lt),c.userData.home.z+v[2]*lt);c.rotation.set(lt*3,c.userData.homeR+lt*2,lt*4);}else{c.position.copy(c.userData.home);c.rotation.set(0,c.userData.homeR,0);}}
  {const im=E.skyline,M=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3();E.skyBase.forEach((it,i)=>{let s=1;if(it.ft!==undefined&&ts>it.ft)s=1-0.9*Math.min(1,(ts-it.ft)/0.4);sc.copy(it.s);sc.y*=s;M.compose(it.p,q,sc);im.setMatrixAt(i,M);});im.instanceMatrix.needsUpdate=true;}
  const sp=ts>T_SPLIT?(1-Math.exp(-(ts-T_SPLIT)*1.8)):0;for(const c of E.clouds){const h=c.userData.h0;c.position.set(h.x+Math.sign(h.x||1)*sp*(h.z<-250?60+Math.abs(h.x)*0.9:220),h.y+sp*(h.z<-250?8:30),h.z);}
  E.moon.material.map=ts>T_MOON?moonCr:moonTex0;E.moon.visible=!(ts>=2.4&&ts<28.4);
  // clock: 5:59 -> 6:00
  const tick=46.6;const mins=ts<tick?59:60+Math.min(0,0);const wob=ts>tick&&ts<tick+0.3?Math.sin((ts-tick)*60)*0.08*(1-(ts-tick)/0.3):0;
  E.hMin.rotation.z=-(mins/60)*Math.PI*2+wob;E.hHour.rotation.z=-((5+mins/60)/12)*Math.PI*2;
}

const EASE={io:u=>u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,lin:u=>u,out:u=>1-Math.pow(1-u,3),in:u=>u*u*u,snap:u=>{const c=2.4;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);},snapH:u=>1-Math.pow(1-u,5),step:u=>0,hold:u=>0};
function sim(t){for(const h of S.holds){if(t>=h[0]&&t<h[0]+h[1])return h[0];}return t;}
function evalTrack(tr,t){let i=0;while(i<tr.length-1&&tr[i+1].t<=t)i++;const k0=tr[i],k1=tr[Math.min(i+1,tr.length-1)];
  if(k1===k0||t<=k0.t)return {p:k0._p,pos:k0.pos,ry:k0.ry,k:k0,u:0};
  const u0=(t-k0.t)/(k1.t-k0.t);const u=(EASE[k1.ease||'io'])(u0);
  const pos=k0.pos.map((v,j)=>v+(k1.pos[j]-v)*u);if(k1.arc)pos[1]+=Math.sin(u0*Math.PI)*k1.arc;
  let dr=k1.ry-k0.ry;return {p:lerpP(k0._p,k1._p,u),pos,ry:k0.ry+dr*u,k:u0<0.5?k0:k1,u:u0,k0,k1};}
function life(p,t,ph){const q=JSON.parse(JSON.stringify(p));const b=Math.sin(t*2.3+ph),c=Math.sin(t*1.1+ph*2);q.lean=(q.lean||0)+1.4*b;q.side=(q.side||0)+0.8*c;q.head=[q.head[0]-1.2*b,q.head[1]+1.5*c,q.head[2]];
  q.aR.down+=1.5*b;q.aL.down+=1.5*b;q.aR.clav=(q.aR.clav||0)+1.2*b;q.aL.clav=(q.aL.clav||0)+1.2*b;q.cape=(q.cape||0)+0.06*c;return q;}
const _mq=new THREE.Quaternion();
function applyMocap(f,who,t){let off=null;for(const ev of S.mocap){if(ev.who!==who||t<ev.t0||t>ev.t1)continue;const c=CLIPS[ev.key];const s=ev.from+(t-ev.t0)*(ev.speed||1);
  const w=Math.min(1,(t-ev.t0)/(ev.fin??0.1),(ev.t1-t)/(ev.fout??0.15))*(ev.w??1);const sm=MO.sample(c,s);
  for(const k in sm.q){if(ev.skip&&ev.skip.includes(k))continue;const b=f.bones[k][0];b.quaternion.slerp(sm.q[k],w);}
  if(ev.root){const r0=MO.sample(c,ev.from).root;off=sm.root.clone().sub(r0).multiplyScalar(w);off.y=0;}}
  return off;}
function poseFighter(f,tr,t){const st=evalTrack(tr,t);const p=f.ghost?st.p:life(st.p,t,f===FA?0:1.7);applyPose(f,toBones(p,t));
  const who=f===FA||f.whoA?'A':(f===FB?'B':(f.who||null));const moOff=who?applyMocap(f,who,t):null;
  f.obj.position.set(st.pos[0],0,st.pos[2]);f.obj.rotation.set(0,st.ry*Math.PI/180,0);if(moOff){moOff.applyAxisAngle(new THREE.Vector3(0,1,0),st.ry*Math.PI/180);f.obj.position.x+=moOff.x;f.obj.position.z+=moOff.z;}
  setExpr(f,lastExpr(tr,t));if(!f.ghost)setMouth(f,(f===FA||f===FB)?lipAt(f===FA?'A':'B',t):0);
  f.obj.updateMatrixWorld(true);
  const air=(st.k0&&st.k0.air)||(st.k1&&st.k1.air)||st.k.air;
  let y=st.pos[1];if(!air){const foot=Math.min(boneW(f,'TOE1_R').y,boneW(f,'TOE1_L').y,boneW(f,'CLANK_R').y,boneW(f,'CLANK_L').y);y+=REST_FOOT-foot+0.18;}
  f.obj.position.y=y;f.obj.updateMatrixWorld(true);return st;}
function lastExpr(tr,t){let e='Default';for(const k of tr){if(k.t>t)break;if(k.expr)e=k.expr;}return e;}
// camera
function resolveV(v,t){if(Array.isArray(v))return new THREE.Vector3(...v);const f=v.f==='A'?FA:FB;const b=boneW(f,v.b||'SPINE2');return b.add(new THREE.Vector3(...(v.off||[0,0,0])));}
function evalCam(t){const sh=S.shots.find(s=>t>=s.t0&&t<s.t1)||S.shots[S.shots.length-1];const ks=sh.cam;let i=0;while(i<ks.length-1&&ks[i+1].t<=t)i++;const k0=ks[i],k1=ks[Math.min(i+1,ks.length-1)];
  let u=k1===k0?0:Math.max(0,Math.min(1,(t-k0.t)/(k1.t-k0.t)));u=(EASE[k1.ease||'io'])(u);
  const p=resolveV(k0.pos,t).lerp(resolveV(k1.pos,t),u),g=resolveV(k0.tgt,t).lerp(resolveV(k1.tgt,t),u);const fov=k0.fov+(k1.fov-k0.fov)*u;const roll=(k0.roll||0)+((k1.roll||0)-(k0.roll||0))*u;return {p,g,fov,roll,sh};}
function rigAt(t){let R=RIGS[S.rigs[0].rig];for(const r of S.rigs){if(t<r.t)break;const from=R,to=RIGS[r.rig];const u=Math.min(1,(t-r.t)/(r.dur||0.0001));R=mixRig(from,to,u);}return R;}
// --------- render one frame
const PR=new THREE.Vector3();function proj(v){PR.copy(v).project(cam);return [(PR.x+1)/2*W,(1-PR.y)/2*H,PR.z];}
window.renderAt=function(frame){
  const t=frame/FPS;const ts=sim(t);
  // fighters
  const sA=poseFighter(FA,S.A,ts),sB=poseFighter(FB,S.B,ts);
  // locks
  for(const L of S.locks){if(ts<L.t0||ts>L.t1)continue;const w=Math.min(1,(ts-L.t0)/(L.blend||0.04),(L.t1-ts)/(L.blend||0.04),1)*(L.w??1);const f=L.who==='A'?FA:FB,o=L.to==='A'?FA:FB;
    const a=boneW(f,L.bone),b=(L.point?new THREE.Vector3(...L.point):boneW(o,L.toBone)).add(new THREE.Vector3(...(L.off||[0,0,0])));const d=b.sub(a).multiplyScalar(w);if(L.noY)d.y=0;f.obj.position.add(d);f.obj.updateMatrixWorld(true);}
  // ghosts
  GH.forEach(g=>g.obj.visible=false);
  for(const G of S.ghosts){if(ts<G.t0||ts>G.t1)continue;for(let i=0;i<G.n;i++){const g=GH[(G.base||0)+i];g.who=G.who;poseFighter(g,G.who==='A'?S.A:S.B,ts-(i+1)*G.lag);g.obj.visible=true;g.obj.traverse(o=>{if(o.isMesh&&o.material.opacity!==undefined)o.material.opacity=0.38-i*0.1;});}}
  // props
  if(ST.updateProps)ST.updateProps(props,ts,{FA,FB,boneW,THREE});
  updateWorld(ts);if(frame===1452){const v=new THREE.Vector3();const L=[];scene.traverse(o=>{if(o.isMesh&&o.visible){o.getWorldPosition(v);if(v.distanceTo(new THREE.Vector3(0.9,1.5,0))<4){const c=o.material.color;L.push(o.name+'/'+o.type+'/'+(c?c.getHexString():'')+'@'+v.toArray().map(x=>x.toFixed(1)).join(','));}}});console.log('DBG',L.join(' | '));}
  // FX 3D
  let ri=0;for(const ev of S.fx){const lt=ts-ev.t;
    if(ev.type==='ring'){if(lt<0||lt>ev.dur)continue;const g=rings[ri++];if(!g)continue;const u=lt/ev.dur,e=1-Math.pow(1-u,3);const r=ev.r0+(ev.r1-ev.r0)*e;g.visible=true;g.position.set(...ev.pos);g.scale.set(r,r,r);
      g.rotation.set(0,0,0);if(ev.axis==='x')g.rotation.y=Math.PI/2;else if(ev.axis==='y')g.rotation.x=-Math.PI/2;g.material.opacity=(ev.a||0.9)*(1-u);g.material.color.set(ev.col||0xffffff);g.geometry===g.geometry;}
  }
  for(;ri<rings.length;ri++)rings[ri].visible=false;
  // debris
  const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),SC=new THREE.Vector3();let di=0;
  for(const ev of S.fx){if(ev.type!=='debris')continue;const lt=ts-ev.t;if(lt<0||lt>(ev.dur||4))continue;const r=rng(ev.seed||1);
    for(let i=0;i<ev.n&&di<DEB_N;i++){const a=r()*Math.PI*2,el=(ev.cone??0.6)*r()+(ev.el||0.2),sp=ev.speed*(0.4+r()*0.8);let vx=Math.cos(a)*Math.cos(el)*sp,vz=Math.sin(a)*Math.cos(el)*sp,vy=Math.sin(el)*sp*(ev.up||1);
      if(ev.dir){vx=vx*0.35+ev.dir[0]*sp;vy=vy*0.5+ev.dir[1]*sp;vz=vz*0.35+ev.dir[2]*sp;}
      let x=ev.pos[0]+vx*lt,z=ev.pos[2]+vz*lt,y=ev.pos[1]+vy*lt-(ev.float?-0.0:4.9)*lt*lt*(ev.g??1);
      if(ev.float){y=ev.pos[1]+Math.min(ev.float,lt*(0.6+r()*0.8))+Math.sin(lt*2+i)*0.15;x=ev.pos[0]+Math.cos(a)*(2+r()*9);z=ev.pos[2]+Math.sin(a)*(2+r()*9);}
      if(y<0.2){y=0.2;}const s=(ev.size||0.25)*(0.4+r()*1.0);Q.setFromEuler(new THREE.Euler(lt*(3+r()*6),lt*(2+r()*5),r()*3));M4.compose(V.set(x,y,z),Q,SC.set(s,s*0.8,s));debris.setMatrixAt(di++,M4);}}
  for(let i=di;i<DEB_N;i++){M4.compose(V.set(0,-50,0),Q.identity(),SC.set(0.001,0.001,0.001));debris.setMatrixAt(i,M4);}debris.instanceMatrix.needsUpdate=true;
  // dust
  let pi=0;for(const ev of S.fx){if(ev.type!=='dust')continue;const lt=ts-ev.t;if(lt<0||lt>(ev.dur||2.5))continue;const r=rng(ev.seed||3);const u=lt/(ev.dur||2.5);
    for(let i=0;i<ev.n&&pi<puffs.length;i++){const s=puffs[pi++];const a=r()*Math.PI*2,d=(ev.rad||3)*(0.3+r()*0.9)*(1-Math.pow(1-u,2.5)),h=(ev.h||0.6)*r()+u*(ev.rise||1)*r();
      s.position.set(ev.pos[0]+Math.cos(a)*d,ev.pos[1]+h,ev.pos[2]+Math.sin(a)*d);const sz=(ev.size||1.6)*(0.6+r()*0.8)*(0.5+u*1.2);s.scale.set(sz,sz,1);s.material.opacity=(1-u)*(ev.a||0.95);s.material.color.set(ev.col||0xffffff);s.material.rotation=r()*6;s.visible=true;}}
  for(;pi<puffs.length;pi++)puffs[pi].visible=false;
  // rig
  const camS=evalCam(t);const R=rigAt(ts);const center=new THREE.Vector3((FA.obj.position.x+FB.obj.position.x)/2,0,(FA.obj.position.z+FB.obj.position.z)/2);
  if(camS.sh.lightAt)center.set(...camS.sh.lightAt);
  applyRig(E,R,center,RIMA);RIMB.color.set(R.rim).lerp(new THREE.Color(0x7fd6ff),0.55);RIMB.str.value=R.rimI;
  // camera + shake
  let sx=0,sy=0,sr=0;for(const ev of S.shakes){const lt=t-ev.t;if(lt<0||lt>ev.dur)continue;const d=Math.pow(1-lt/ev.dur,2)*ev.amp;const r=rng(frame*13+7);sx+=(r()-0.5)*d;sy+=(r()-0.5)*d;sr+=(r()-0.5)*d*0.02;}
  cam.position.copy(camS.p);cam.fov=camS.fov;cam.updateProjectionMatrix();cam.lookAt(camS.g);
  const right=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
  cam.position.addScaledVector(right,sx*0.08).addScaledVector(up,sy*0.08);cam.rotateZ((camS.roll||0)*Math.PI/180+sr);cam.updateMatrixWorld(true);
  if(props.h1&&props.h1.visible){props.h1.lookAt(cam.position);props.h1.rotateY(0.25);props.h2.lookAt(cam.position);props.h2.rotateY(-0.25);}
  outline.render(scene,cam);
  // ---------- 2D
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(ren.domElement,0,0);
  const ctxObj={ctx,t,ts,frame,proj,FA,FB,boneW,cam,F2,W,H,out,THREE,evalTrack,S};
  for(const ev of S.o2d){ev.fn(ctxObj);}
  // grade
  if(R.band>0.5){F2.grade(ctx,'rgba(80,0,0,1)','rgba(255,60,20,1)','soft-light',0.2);}
  else F2.grade(ctx,'rgba(60,90,170,1)','rgba(255,190,120,1)','soft-light',0.1);
  F2.vignette(ctx,0.45);F2.grain(ctx,frame,0.06);
  for(const ev of S.post){ev.fn(ctxObj);}
};
window.S_EXPORT={holes:S.fx.filter(e=>e.type==='hole').map(e=>e.t),flat:[]};window.ready=true;window.READY=true;
}catch(e){window.err=String(e&&e.stack||e);console.log('ERR',window.err);window.READY=true;}
