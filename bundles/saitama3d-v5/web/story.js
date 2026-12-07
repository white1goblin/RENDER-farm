// SAITAMA vs SAITAMA — 60 s timeline (seconds). A = left/warm (faces +x), B = right/cool (faces -x).
import * as THREE from 'three';
import {rng,crackTex} from './env.js';
import {toonMat} from './fighter.js';
import {makeCabbage,makeHalf} from './nature.js';
const D=Math.PI/180;
let ENVREF=null,PROPS=null;
const flyerCanvas=()=>{const c=document.createElement('canvas');c.width=256;c.height=360;const x=c.getContext('2d');x.fillStyle='#fff6d8';x.fillRect(0,0,256,360);x.fillStyle='#d2231e';x.fillRect(0,0,256,70);x.fillStyle='#fff';x.font='44px Mont';x.textAlign='center';x.fillText('SALE!',128,52);
  x.fillStyle='#3e8f3a';x.beginPath();x.arc(128,150,58,0,7);x.fill();x.fillStyle='#7fc96a';x.beginPath();x.arc(118,140,40,0,7);x.fill();
  x.fillStyle='#d2231e';x.font='40px Mont';x.fillText('CABBAGE',128,250);x.font='54px Mont';x.fillText('-50%',128,305);x.fillStyle='#222';x.font='28px Mont';x.fillText('6:00 PM ONLY',128,345);return c;};
export function buildProps(scene,toonMatF,rim){
  const P={};const m=o=>{const mm=toonMat(o,rim);return mm;};
  // grocery bag
  const bag=new THREE.Group();const paper=m({color:0xc99a62});const b=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.42,0.22).translate(0,0.21,0),paper);b.castShadow=true;bag.add(b);
  const leek=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.4,8).translate(0,0.55,0.04),m({color:0x6fb34e}));leek.rotation.z=0.25;bag.add(leek);
  const leek2=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.032,0.16,8).translate(0,0.36,0.04),m({color:0xf1efe6}));leek2.rotation.z=0.25;bag.add(leek2);
  const handle=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.012,6,16,Math.PI),paper);handle.position.set(0,0.42,0);bag.add(handle);
  scene.add(bag);P.bag=bag;
  const ft=new THREE.CanvasTexture(flyerCanvas());ft.colorSpace=THREE.SRGBColorSpace;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.36),new THREE.MeshBasicMaterial({map:ft,side:THREE.DoubleSide}));fl.userData.noOutline=true;fl.material.userData.outlineParameters={visible:false};scene.add(fl);P.flyer=fl;
  // cabbage + halves
  const cabM=m({color:0x7cc25a}),cabM2=m({color:0xb9e08f});
  const mkCab=()=>{const g=new THREE.Group();const core=new THREE.Mesh(new THREE.IcosahedronGeometry(0.16,2),cabM2);g.add(core);for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(0.19,14,10,i*1.3,2.2,0.2,2.2),cabM);l.material.side=THREE.DoubleSide;l.rotation.set(i*0.6,i*1.1,0);g.add(l);}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g;};
  P.cab=makeCabbage();scene.add(P.cab);
  const half=(s)=>{const g=new THREE.Group();const h=new THREE.Mesh(new THREE.SphereGeometry(0.18,18,12,0,Math.PI),cabM);h.material=cabM;const cut=new THREE.Mesh(new THREE.CircleGeometry(0.18,18),m({color:0xe9f5c6}));cut.rotation.y=0;g.add(h,cut);if(s<0)g.rotation.y=Math.PI;g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g;};
  P.h1=makeHalf();P.h2=makeHalf();scene.add(P.h1,P.h2);
  // road slab for the table flip
  const slab=new THREE.Group();const asp=new THREE.MeshToonMaterial({color:0x5a5760});
  const sb=new THREE.Mesh(new THREE.BoxGeometry(14,0.9,13).translate(7,-0.45,0),[toonMat({color:0xb49a7e},rim),toonMat({color:0xb49a7e},rim),toonMat({color:0x4d4a52},rim),toonMat({color:0x3a2e26},rim),toonMat({color:0xb49a7e},rim),toonMat({color:0xb49a7e},rim)]);
  sb.castShadow=true;sb.receiveShadow=true;slab.add(sb);
  // markings on slab
  for(let k=0;k<2;k++){const q=new THREE.Mesh(new THREE.PlaneGeometry(3,0.22),new THREE.MeshBasicMaterial({color:0xe8b23c}));q.rotation.x=-Math.PI/2;q.position.set(3+k*6,0.012,0);q.userData.noOutline=true;q.material.userData.outlineParameters={visible:false};slab.add(q);}
  slab.position.set(-13,0.02,0);slab.visible=false;scene.add(slab);P.slab=slab;
  const pit=new THREE.Mesh(new THREE.PlaneGeometry(14,13),new THREE.MeshBasicMaterial({color:0x1a1214}));pit.rotation.x=-Math.PI/2;pit.position.set(-6,0.008,0);pit.visible=false;pit.userData.noOutline=true;pit.material.userData.outlineParameters={visible:false};scene.add(pit);P.pit=pit;
  // decals (craters, holes) created in build via ENV
  PROPS=P;return P;
}
// ---------- timeline
export function build({E}){
  ENVREF=E;
  const mocap=[];const clipFiles={pR:['punch_normal_002.bvh','bn'],pL:['punch_normal_001.bvh','bn'],kR:['kick_normal_001.bvh','bn'],rk:['135_07.bvh','cmu'],jk:['75_16.bvh','cmu'],up:['14_02.bvh','cmu'],jab:['144_20.bvh','cmu']};const PEAK={pR:1.75,pL:0.95,kR:2.0,rk:1.0,jk:1.95,up:35.0,jab:2.2};
  const ARMS=s=>['CLAVICLE_'+s,'SHOULDER_'+s,'ELBOW_'+s];const swapLR=l=>l&&l.map(n=>n.endsWith('_L')?n.slice(0,-2)+'_R':n.endsWith('_R')?n.slice(0,-2)+'_L':n);
  const mo=(who,hit,clip,o={})=>{const pre=o.pre??0.55,post=o.post??0.55,sp=o.speed??1;mocap.push(Object.assign({who,clip,mirror:who==='B',t0:hit-pre,t1:hit+post,from:PEAK[clip]+(o.shift||0)-pre*sp,speed:sp},o,{skip:who==='B'?swapLR(o.skip):o.skip}));};
  const A=[],B=[],shots=[],fx=[],o2d=[],post=[],holds=[],locks=[],ghosts=[],shakes=[],rigs=[],decals=[];
  const k=(tr,t,pos,ry,pose,o={})=>{tr.push(Object.assign({t,pos,ry,pose},o));};
  const shot=(t0,t1,cam,o={})=>shots.push(Object.assign({t0,t1,cam},o));
  const ck=(t,pos,tgt,fov,o={})=>Object.assign({t,pos,tgt,fov},o);
  const walk=(tr,t0,t1,p0,p1,ry,step=0.3,names=['walk1','walk2'],o={})=>{const n=Math.max(1,Math.round((t1-t0)/step));for(let i=0;i<=n;i++){const u=i/n;k(tr,t0+(t1-t0)*u,[p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u,p0[2]+(p1[2]-p0[2])*u],ry,names[i%2],Object.assign({ease:'lin'},o));}};
  const hold=(t,d)=>holds.push([t,d]);
  const shake=(t,dur,amp)=>shakes.push({t,dur,amp});
  const ring=(t,pos,axis,r0,r1,dur,o={})=>fx.push(Object.assign({type:'ring',t,pos,axis,r0,r1,dur},o));
  const deb=(t,pos,n,speed,o={})=>fx.push(Object.assign({type:'debris',t,pos,n,speed,seed:Math.floor(t*100)},o));
  const dust=(t,pos,n,rad,o={})=>fx.push(Object.assign({type:'dust',t,pos,n,rad,seed:Math.floor(t*37)},o));
  const lock=(t0,t1,who,bone,to,toBone,o={})=>locks.push(Object.assign({t0,t1,who,bone,to,toBone},o));
  const rig=(t,r,dur=0)=>rigs.push({t,rig:r,dur});
  const D2=(fn)=>o2d.push({fn});const PO=(fn)=>post.push({fn});
  const flash=(t,dur,col='#fff',a=1)=>PO(c=>{const lt=c.t-t;if(lt>=0&&lt<dur)c.F2.flash(c.ctx,col,a*(1-lt/dur));});
  const impact=(t,frames,mode)=>PO(c=>{if(c.frame>=Math.round(t*60)&&c.frame<Math.round(t*60)+frames)c.F2.impactFrame(c.out,c.ctx,mode,c.frame);});
  const cap=(t,dur,l1,l2,col,o={})=>PO(c=>c.F2.animeCaption(c.ctx,l1,l2,col,c.t-t,dur,o.y||c.H*0.18,(o.size||96)*1.3,Math.floor(t*10),o.jp));
  const sub=(t,dur,who,jp,en,col)=>PO(c=>c.F2.animeSub(c.ctx,who,jp,en,c.t-t,dur,col));
  const sfx=(t,dur,txt,who,bone,col='#ff3b1a',o={})=>PO(c=>{const lt=c.t-t;if(lt<0||lt>dur)return;let p=o.at||(who?c.proj(c.boneW(who==='A'?c.FA:c.FB,bone)):[c.W/2,c.H*0.42]);const hw=Math.min(500,[...txt].length*(o.size||200)*0.5+40);const x=Math.max(hw,Math.min(c.W-hw,p[0]+(o.dx||0))),y=Math.max(300,Math.min(c.H*0.68,p[1]+(o.dy??-240)));c.F2.sfxText(c.ctx,txt,x,y,lt,dur,col,o.rot??-0.15,o.size||200,Math.floor(t*17));});
  const SA='SAITAMA A',SB='SAITAMA B',CA='#ffb070',CB='#8fd8ff';
  const fistScreen=(c,f,bone)=>c.proj(c.boneW(f==='A'?c.FA:c.FB,bone));
  const speed=(t0,t1,amt,where,o={})=>D2(c=>{if(c.t<t0||c.t>t1)return;const e=Math.min(1,(c.t-t0)/0.06,(t1-c.t)/0.1);let p=[c.W/2,c.H/2];if(Array.isArray(where))p=where;else if(where)p=fistScreen(c,where[0],where[1]);c.F2.speedLines(c.ctx,p[0],p[1],amt*e,o.still?7:c.frame,o.col,o.inner);});
  const burst=(t,dur,who,bone,rad=260,col='#fff')=>D2(c=>{const lt=c.t-t;if(lt<0||lt>dur)return;const p=fistScreen(c,who,bone);const s=1-lt/dur;c.ctx.save();c.ctx.globalAlpha=Math.min(1,s*1.4);c.F2.radialBurst(c.ctx,p[0],p[1],rad*(0.6+0.6*(1-s)),Math.floor(t*99)+Math.floor(lt*30),col);c.F2.radialBurst(c.ctx,p[0],p[1],rad*0.45,Math.floor(t*77),'#fffbe8');c.ctx.restore();});
  const ringS=(t,dur,who,bone,r1=500,col='255,255,255')=>D2(c=>{const lt=c.t-t;if(lt<0||lt>dur)return;const p=fistScreen(c,who,bone);const u=lt/dur;c.F2.ring2d(c.ctx,p[0],p[1],40+r1*(1-Math.pow(1-u,3)),18*(1-u)+3,1-u,col);});
  const smearF=(t0,t1,who,bone)=>D2(c=>{if(c.t<t0||c.t>t1)return;const p=fistScreen(c,who,bone);const f=who==='A'?c.FA:c.FB;const tr=who==='A'?c.S.A:c.S.B;
    // approximate trail from shoulder direction
    const s=c.proj(c.boneW(f,bone==='WRIST_R'?'SHOULDER_R':'SHOULDER_L'));const u=1-(c.t-t0)/(t1-t0);c.F2.smear(c.ctx,s[0]+(p[0]-s[0])*0.1,s[1]+(p[1]-s[1])*0.1,p[0],p[1],70,0.75*u);});
  // standard clash: both fists or feet meet; FX at A's bone
  const clash=(t,boneA,boneB,o={})=>{lock(t-0.04,t+(o.lockDur||0.3),'B',boneB,'A',boneA,{off:o.off||[0.15,0,0],blend:0.04});hold(t,o.hold??0.12);shake(t,o.sh||0.45,o.amp||1.2);
    burst(t,0.22,'A',boneA,o.rad||300);ringS(t,0.35,'A',boneA,o.r2||520);ringS(t+0.05,0.45,'A',boneA,(o.r2||520)*1.5,'255,220,160');flash(t,0.06,'#fff',0.5);if(o.imp!==false)impact(t,2,o.mode??0);
    speed(t,t+0.35,1.1,['A',boneA]);fx.push({type:'ringA',t,bone:boneA});if(o.sfx)sfx(t,0.5,o.sfx,'A',boneA,o.sfxCol||'#ff3b1a',{dy:-260,rot:o.rot??-0.15});};
  // =============== RIG TIMELINE
  rig(0,'serious');rig(2.4,'day');rig(28.4,'serious',1.0);rig(41.75,'white',0.05);rig(42.05,'dusk',0.8);
  // =============== 0 HOOK (0-2.4)
  k(A,0,[-0.82,0,0],90,'seriousPunch',{expr:'Ohno'});k(B,0,[0.82,0,0],-90,'seriousPunchM',{expr:'Ohno'});
  lock(0,2.41,'B','WRIST_L','A','WRIST_R',{off:[0.16,0,0],blend:0.0001});k(A,2.39,[-0.82,0,0],90,'seriousPunch');k(B,2.39,[0.82,0,0],-90,'seriousPunchM');
  shot(0,2.4,[ck(0,{f:'A',b:'WRIST_R',off:[0.12,-0.28,1.75]},{f:'A',b:'WRIST_R',off:[0.1,0.02,0]},40),ck(2.4,{f:'A',b:'WRIST_R',off:[0.12,-0.26,1.5]},{f:'A',b:'WRIST_R',off:[0.1,0.02,0]},40,{ease:'lin'})]);
  speed(0,1.95,1.0,['A','WRIST_R'],{still:true,col:'rgba(255,235,220,',inner:180});
  D2(c=>{if(c.t>1.95)return;const p=fistScreen(c,'A','WRIST_R');c.F2.ring2d(c.ctx,p[0]+60,p[1],230,16,0.9);c.F2.ring2d(c.ctx,p[0]+60,p[1],420,10,0.6);c.F2.ring2d(c.ctx,p[0]+60,p[1],640,6,0.35,'255,200,160');});
  D2(c=>{if(c.t>1.95)return;const p=fistScreen(c,'A','WRIST_R');c.F2.radialBurst(c.ctx,p[0]+60,p[1],190,4,'rgba(255,255,255,0.9)');});
  flash(0,0.1,'#fff',1);impact(0.1,9,1);
  cap(0.25,1.65,'HE FINALLY MET','HIS MATCH','#ffd23a',{y:1920*0.17,jp:'宿敵'});sub(0.45,1.35,SA,'強い！','"...Strong!"',CA);
  PO(c=>c.F2.vsCard2(c.ctx,c.t-1.85,0.62));
  // =============== 1 A walks in with groceries (2.4-4.1)
  k(A,2.4,[-7.2,0,0.9],90,'walk1',{expr:'Default'});walk(A,2.4,3.5,[-7.2,0,0.9],[-2.75,0,0.9],90,0.3,['walk1','walk2']);
  k(A,3.5,[-2.75,0,0.9],90,'holdBag',{ease:'out'});k(A,3.78,[-2.75,0,0.9],90,'setdown');k(A,4.1,[-2.75,0,0.9],90,'relaxed');
  k(B,2.4,[2.6,70,0],-90,'dive',{air:true});k(B,4.6,[2.6,26,0],-90,'dive',{air:true,ease:'lin'});
  shot(2.4,4.1,[ck(2.4,[-4.6,1.15,5.2],{f:'A',off:[0,0.1,0]},38),ck(4.1,[-3.4,1.0,4.6],{f:'A',off:[0,-0.1,0]},38,{ease:'lin'})]);
  shot(4.1,4.55,[ck(4.1,[-2.1,0.66,2.6],[-2.3,0.36,1.38],30),ck(4.55,[-2.14,0.62,2.4],[-2.3,0.36,1.38],30,{ease:'lin'})]);
  // =============== 2 B lands (4.55-6.3)
  const LT=4.78;k(B,LT,[2.6,0,0],-90,'land',{ease:'in',expr:'Default'});k(B,5.25,[2.6,0,0],-90,'land');k(B,5.85,[2.6,0,0],-90,'relaxed');
  hold(LT,0.08);shake(LT,0.7,2.2);fx.push({type:'decal',t:LT,pos:[2.6,0.205,0],size:6,seed:11});
  ring(LT,[2.6,0.3,0],'y',0.5,9,0.55);ring(LT+0.05,[2.6,0.4,0],'y',0.5,14,0.8,{a:0.6});dust(LT,[2.6,0.2,0],26,3.6,{size:1.7,dur:2.4,rise:1.0});deb(LT,[2.6,0.3,0],60,6,{el:0.6,cone:0.8,size:0.12});
  flash(LT,0.1,'#fff',0.7);impact(LT,3,0);sfx(LT,0.6,'ドォン',null,null,'#ffb020',{at:[540,1150],rot:-0.1,size:240});
  k(A,5.0,[-2.75,0,0.9],90,'relaxed',{expr:'Default'});
  shot(4.55,6.3,[ck(4.55,[0.6,0.3,8.4],[2.6,3.0,0],50),ck(6.3,[0.8,0.35,7.6],[2.4,1.5,0],50)]);
  // =============== 3 dialogue (6.3-9.4)
  walk(A,6.3,7.5,[-2.75,0,0.9],[-0.35,0,0.1],90,0.3);k(A,7.7,[-0.35,0,0.1],90,'relaxed');
  walk(B,6.9,7.8,[2.6,0,0],[1.15,0,0],-90,0.3);k(B,8.0,[1.15,0,0],-90,'relaxed');
  shot(6.3,9.4,[ck(6.3,[1.6,0.55,7.6],[0.4,1.45,0],50),ck(9.4,[1.3,0.6,6.2],[0.4,1.45,0],48,{ease:'lin'})]);
  sub(6.15,1.75,SA,'俺はサイタマ、ヒーローだよ','"I\'m Saitama. A hero."',CA);sub(7.95,1.75,SB,'趣味でヒーローをやっている者だ','"...I\'m a hero for fun."',CB);
  // =============== 4 A's casual punch (9.4-12.9)
  const P1=10.0;k(A,9.4,[-0.35,0,0.1],90,'relaxed');k(A,9.74,[-0.5,0,0.1],90,'windR',{ease:'out'});k(A,P1,[0.0,0,0.05],90,'punchR',{ease:'snap'});k(A,P1+0.5,[0.0,0,0.05],90,'punchR');k(A,11.2,[-0.3,0,0.1],90,'relaxed');
  k(B,P1-0.02,[1.15,0,0],-90,'relaxed');k(B,P1+0.05,[1.2,0,0],-90,'relaxed',{over:{head:[-14,-6,0],lean:-6,cape:2.6},ease:'snapH'});k(B,P1+0.7,[1.2,0,0],-90,'relaxed',{over:{cape:1.2}});k(B,12.0,[1.2,0,0],-90,'relaxed');
  mo('A',P1,'pR',{pre:0.5,post:0.8,speed:1.1});lock(P1-0.03,P1+0.45,'A','WRIST_R','B','HEAD',{off:[-0.16,0.0,0.0],blend:0.03});
  hold(P1,0.16);shake(P1,0.6,1.6);flash(P1,0.06,'#fff',0.6);impact(P1,3,0);sfx(P1,0.55,'バキッ','A','WRIST_R','#ff3b1a',{dy:-300});burst(P1,0.25,'A','WRIST_R',280);ringS(P1,0.4,'A','WRIST_R',600);
  ring(P1+0.05,[1.2,1.6,0],'x',0.3,4,0.5);ring(P1+0.12,[3,1.6,0],'x',0.5,9,0.6,{a:0.7});
  fx.push({type:'flatten',t:P1+0.25,origin:[1.2,0],dir:[1,0],speed:260,maxD:320,cone:1.3});
  shot(9.4,10.45,[ck(9.4,[0.55,1.35,-4.0],[0.62,1.4,0],46),ck(10.45,[0.6,1.35,-3.4],[0.65,1.4,0],44,{ease:'lin'})]);
  shot(10.45,11.4,[ck(10.45,[-1.5,4.5,4.5],[40,3,-2],56),ck(11.4,[-1.2,5.0,4.2],[40,4,-2],56,{ease:'lin'})]);
  shot(11.4,12.9,[ck(11.4,{f:'B',b:'HEAD',off:[-1.2,-0.05,0.7]},{f:'B',b:'HEAD',off:[0,-0.12,0]},32),ck(12.9,{f:'B',b:'HEAD',off:[-1.05,-0.05,0.6]},{f:'B',b:'HEAD',off:[0,-0.12,0]},32,{ease:'lin'})]);
  sub(11.5,1.3,SB,'そっか','"I see."',CB);
  // =============== 5 B punches back (12.9-15.6)
  const P2=13.3;k(B,12.9,[1.2,0,0],-90,'relaxed');k(B,13.04,[1.3,0,0],-90,'windRM',{ease:'out'});k(B,P2,[0.75,0,0],-90,'punchL',{ease:'snap'});k(B,P2+0.5,[0.75,0,0],-90,'punchL');k(B,14.4,[1.1,0,0],-90,'relaxed');
  k(A,12.9,[-0.3,0,0.1],90,'relaxed');k(A,P2-0.02,[-0.3,0,0.1],90,'relaxed');k(A,P2+0.05,[-0.36,0,0.1],90,'relaxed',{over:{head:[-14,6,0],lean:-6,cape:2.6},ease:'snapH'});k(A,P2+0.7,[-0.36,0,0.1],90,'relaxed',{over:{cape:1.2}});k(A,15.55,[-0.36,0,0.1],90,'relaxed');
  mo('B',P2,'pR',{pre:0.5,post:0.8,speed:1.1});lock(P2-0.03,P2+0.45,'B','WRIST_L','A','HEAD',{off:[0.16,0,0],blend:0.03});
  hold(P2,0.16);shake(P2,0.6,1.6);flash(P2,0.06,'#fff',0.6);impact(P2,3,1);sfx(P2,0.55,'ドゴッ','B','WRIST_L','#3aa0ff',{dy:-300,rot:0.15});burst(P2,0.25,'B','WRIST_L',280);ringS(P2,0.4,'B','WRIST_L',600,'200,235,255');
  ring(P2+0.05,[-1.3,1.6,0.2],'x',0.3,4,0.5);fx.push({type:'flatten',t:P2+0.25,origin:[-1.3,0],dir:[-1,0],speed:260,maxD:320,cone:1.3});
  shot(12.9,13.7,[ck(12.9,[0.2,1.35,-4.0],[0.2,1.4,0],46),ck(13.7,[0.15,1.35,-3.4],[0.15,1.4,0],44,{ease:'lin'})]);
  shot(13.7,14.5,[ck(13.7,[1.5,4.5,4.5],[-40,3,-2],56),ck(14.5,[1.2,5.0,4.2],[-40,4,-2],56,{ease:'lin'})]);
  shot(14.5,15.6,[ck(14.5,{f:'A',b:'HEAD',off:[1.2,-0.05,0.7]},{f:'A',b:'HEAD',off:[0,-0.12,0]},32),ck(15.6,{f:'A',b:'HEAD',off:[1.05,-0.05,0.6]},{f:'A',b:'HEAD',off:[0,-0.12,0]},32,{ease:'lin'})]);
  sub(14.6,1.0,SA,'オッケー','"Okay."',CA);
  // =============== 6 Barrage (15.6-22.2)
  const C1=15.9,C2=16.7,C3=17.55,C4=18.35,C5=19.05;
  k(A,15.6,[-1.15,0,0.2],90,'guard');k(B,15.6,[1.15,0,0],-90,'guardM');
  k(A,C1-0.2,[-1.1,0,0.2],90,'windR');k(B,C1-0.2,[1.1,0,0],-90,'windRM');k(A,C1,[-0.85,0,0.2],90,'punchR',{ease:'snap'});k(B,C1,[0.85,0,0],-90,'punchL',{ease:'snap'});
  mo('A',C1,'pR',{pre:0.4,post:0.35,speed:1.25});mo('B',C1,'pR',{pre:0.4,post:0.35,speed:1.25});clash(C1,'WRIST_R','WRIST_L',{sfx:'ガッ'});k(A,C1+0.3,[-0.9,0,0.2],90,'punchR');k(B,C1+0.3,[0.9,0,0],-90,'punchL');
  k(A,C2-0.25,[-1.2,0,0.2],90,'guard');k(B,C2-0.25,[1.2,0,0],-90,'guardM');k(A,C2,[-1.15,0,0.2],90,'kickR',{ease:'snap'});k(B,C2,[1.15,0,0],-90,'kickRM',{ease:'snap'});
  mo('A',C2,'kR',{pre:0.45,post:0.4,speed:1.3});mo('B',C2,'kR',{pre:0.45,post:0.4,speed:1.3});clash(C2,'TOE1_R','TOE1_L',{mode:1,sfx:'ゴッ',rot:0.12});k(A,C2+0.3,[-1.15,0,0.2],90,'kickR');k(B,C2+0.3,[1.15,0,0],-90,'kickRM');
  k(A,C3-0.35,[-1.2,0,0.2],90,'land');k(B,C3-0.35,[1.2,0,0],-90,'landM');k(A,C3,[-1.1,2.0,0.2],90,'kickR',{air:true,ease:'out'});k(B,C3,[1.1,2.0,0],-90,'kickRM',{air:true,ease:'out'});
  mo('A',C3,'jk',{pre:0.35,post:0.4,speed:0.9});mo('B',C3,'jk',{pre:0.35,post:0.4,speed:0.9});clash(C3,'TOE1_R','TOE1_L',{mode:0,r2:700,sfx:'ドンッ'});k(A,C3+0.12,[-1.1,2.0,0.2],90,'kickR',{air:true});k(B,C3+0.12,[1.1,2.0,0],-90,'kickRM',{air:true});
  k(A,C3+0.45,[-1.3,0,0.2],90,'land',{ease:'in'});k(B,C3+0.45,[1.3,0,0],-90,'landM',{ease:'in'});
  k(A,C4-0.15,[-1.0,0,0.2],90,'guard');k(B,C4-0.15,[1.0,0,0],-90,'guardM');k(A,C4,[-0.75,0,0.2],90,'upper',{ease:'snap'});k(B,C4,[0.75,0,0],-90,'upperM',{ease:'snap'});
  mo('A',C4,'up',{pre:0.3,post:0.35,speed:1.2,skip:ARMS('L')});mo('B',C4,'up',{pre:0.3,post:0.35,speed:1.2,skip:ARMS('L')});clash(C4,'WRIST_R','WRIST_L',{mode:1,off:[0.12,0.05,0],sfx:'バンッ',rot:0.12});k(A,C4+0.3,[-0.8,0,0.2],90,'upper');k(B,C4+0.3,[0.8,0,0],-90,'upperM');
  k(A,C5-0.15,[-1.1,0,0.2],90,'windL');k(B,C5-0.15,[1.1,0,0],-90,'windR');k(A,C5,[-0.85,0,0.2],90,'punchL',{ease:'snap'});k(B,C5,[0.85,0,0],-90,'punchLM',{ease:'snap'});
  mo('A',C5,'pL',{pre:0.4,post:0.4,speed:1.25});mo('B',C5,'pR',{pre:0.4,post:0.4,speed:1.25});clash(C5,'WRIST_L','WRIST_L',{mode:2,off:[0.15,0,0],sfx:'ガキィン'});sub(17.55,1.75,SB,'なんなんだお前！','"What ARE you?!"',CB);
  shot(15.6,16.4,[ck(15.6,[0.4,1.3,-5.0],[0,1.4,0],46),ck(16.4,[0.3,1.3,-4.4],[0,1.4,0],46,{ease:'lin'})]);
  shot(16.4,17.2,[ck(16.4,[1.2,0.5,-4.8],[0,1.3,0],50,{roll:8}),ck(17.2,[1.0,0.55,-4.3],[0,1.3,0],50,{roll:8,ease:'lin'})]);
  shot(17.2,18.0,[ck(17.2,[-1.6,0.25,-5.6],[0,2.6,0],52),ck(18.0,[-1.4,0.3,-5.2],[0,2.4,0],52,{ease:'lin'})]);
  shot(18.0,18.75,[ck(18.0,[-0.6,0.6,-5.0],[0,1.9,0.1],50,{roll:-6}),ck(18.75,[-0.5,0.65,-4.5],[0,1.9,0.1],50,{roll:-6,ease:'lin'})]);
  shot(18.75,19.4,[ck(18.75,[1.6,1.5,-4.2],[0,1.4,0],44),ck(19.4,[1.4,1.5,-3.7],[0,1.4,0],44,{ease:'lin'})]);
  // CNP flurry 19.4-21.7
  {const r=rng(42);let i=0;for(let t=19.4;t<21.7;t+=0.05,i++){const a=i%2?'punchR':'punchL';const b=i%2?'punchLM':'punchL';k(A,t,[-0.95,0,0.2],90,a,{over:{aR:{fwd:80+r()*20},aL:{fwd:80+r()*20}},ease:'snap'});k(B,t+0.025,[0.95,0,0],-90,i%2?'punchL':'punchRM',{over:{aR:{fwd:80+r()*20},aL:{fwd:80+r()*20}},ease:'snap'});}}
  shot(19.4,21.7,[ck(19.4,[1.9,1.4,5.2],[0,1.42,0],46),ck(21.7,[1.4,1.4,4.0],[0,1.42,0],46,{ease:'lin'})]);
  shake(19.4,2.3,1.1);mo('A',19.4,'jab',{pre:0,post:2.3,speed:2.4,skip:[...ARMS('L'),...ARMS('R')],w:0.9});mo('B',19.43,'jab',{pre:0,post:2.27,speed:2.4,shift:0.25,skip:[...ARMS('L'),...ARMS('R')],w:0.9});
  D2(c=>{if(c.t<19.4||c.t>21.7)return;const r=rng(c.frame*3+1);const cx=c.W/2,cy=c.proj(new c.THREE.Vector3(0,1.42,0))[1];
    for(let i=0;i<26;i++){const y=cy+(r()-0.5)*420,len=200+r()*260,s=r()<0.5?-1:1;c.F2.smear(c.ctx,cx-s*len,y+(r()-0.5)*40,cx+(r()-0.5)*80,y,30+r()*30,0.5+r()*0.4);}
    for(let i=0;i<5;i++){c.F2.radialBurst(c.ctx,cx+(r()-0.5)*200,cy+(r()-0.5)*380,60+r()*90,c.frame*5+i,'rgba(255,255,255,0.9)');}
    c.F2.ring2d(c.ctx,cx,cy,120+(c.frame%6)*70,10,0.6);});
  speed(19.4,21.7,1.2,[540,820]);
  cap(19.5,2.1,'CONSECUTIVE','NORMAL PUNCHES','#ffd23a',{size:84,jp:'連続普通のパンチ'});sfx(19.55,2.0,'ドドドド',null,null,'#ffd23a',{at:[540,1250],rot:-0.08,size:190});
  for(let t=19.45;t<21.7;t+=0.18){ring(t,[0,1.42,0.2],'x',0.2,3.5,0.3,{a:0.5});}
  fx.push({type:'decal',t:19.6,pos:[-1.0,0.205,0.2],size:3.5,seed:21});fx.push({type:'decal',t:19.8,pos:[1.0,0.205,0],size:3.5,seed:22});
  dust(20.0,[0,0.2,0],10,3,{dur:1.6,size:1.1,h:0.2,rise:0.3});
  // =============== 7 B knocks A through buildings (21.7-28.4)
  const KO=22.25;k(A,21.75,[-0.95,0,0.2],90,'guard');k(B,21.75,[0.95,0,0],-90,'guardM');
  k(B,22.0,[1.1,0,0],-90,'windRM',{ease:'out'});k(B,KO,[0.9,0,0],-90,'punchL',{ease:'snap'});k(B,KO+0.6,[0.9,0,0],-90,'punchL');k(B,23.6,[0.9,0,0],-90,'relaxed');k(B,25.0,[0.9,0,0],-90,'relaxed');
  mo('B',KO,'pR',{pre:0.5,post:0.9,speed:1.15});k(A,KO,[-0.95,0,0.2],90,'guard');lock(KO-0.03,KO+0.12,'B','WRIST_L','A','HEAD',{off:[0.15,0,0],blend:0.03});
  hold(KO,0.14);shake(KO,0.7,2.0);flash(KO,0.06,'#fff',0.7);impact(KO,3,2);sfx(KO,0.7,'ドカーン','B','WRIST_L','#ff3b1a',{dy:-320,size:210});burst(KO,0.25,'B','WRIST_L',320);
  // flight path toward (-x,-z)
  const dir=new THREE.Vector3(-0.45,0.05,-1).normalize();const p0=new THREE.Vector3(-0.95,1.1,0.2);
  k(A,KO+0.14,[p0.x,p0.y,p0.z],180+24,'fly',{air:true,expr:'Default'});
  const FLYT=1.1;const pf=p0.clone().addScaledVector(dir,95);k(A,KO+0.14+FLYT,[pf.x,pf.y,pf.z],180+24,'fly',{air:true,ease:'lin'});
  // ray against buildings
  {const ray=new THREE.Ray(p0.clone(),dir);const hits=[];for(const b of E.buildings){const bb=new THREE.Box3().setFromObject(b);const hp=ray.intersectBox(bb,new THREE.Vector3());if(hp){const d=hp.distanceTo(p0);if(d<95)hits.push({d,hp,b});}}
    hits.sort((a,b)=>a.d-b.d);hits.slice(0,3).forEach((h,i)=>{const t=KO+0.14+FLYT*h.d/95;fx.push({type:'hole',t,pos:h.hp.toArray(),b:h.b});deb(t,h.hp.toArray(),40,9,{dir:[dir.x,0.1,dir.z],size:0.45,el:0.2});dust(t,h.hp.toArray(),16,5,{size:4,dur:3,col:0xe8dccb});shake(t,0.3,0.6-i*0.15);});
    S_HITS=hits.slice(0,3);}
  speed(KO,KO+0.5,1.2,['A','HEAD']);
  shot(21.7,KO+0.2,[ck(21.7,[0.6,1.45,-5.4],[0,1.45,0],46),ck(KO+0.2,[0.5,1.45,-4.6],[0,1.45,0],46,{ease:'lin'})]);
  shot(KO+0.2,23.7,[ck(KO+0.2,[2.2,2.0,6.5],{f:'A'},44),ck(23.7,[2.0,2.2,6.0],[-16,6,-40],36,{ease:'out'})]);
  shot(23.7,25.0,[ck(23.7,[3.2,0.9,5.2],[-0.5,1.6,-3],44),ck(25.0,[3.0,1.0,4.6],[-0.5,1.6,-3],44,{ease:'lin'})]);
  // A walks back out of dust
  dust(24.7,[-4.6,0.2,-10.5],26,4,{size:4.0,dur:4,col:0xe6d8c4,rise:0.6,h:1.2});
  k(A,24.9,[-4.6,0,-11],20,'walk1',{expr:'Default'});walk(A,25.0,27.8,[-4.6,0,-11],[-2.6,0,-4.2],20,0.34);k(A,28.0,[-2.6,0,-4.2],20,'relaxed');
  shot(25.0,28.4,[ck(25.0,[-1.4,0.55,-0.6],{f:'A',off:[0,0.3,0]},42),ck(28.4,[-1.5,0.6,-0.9],{f:'A',off:[0,0.4,0]},42,{ease:'lin'})]);
  sub(22.5,3.4,SB,'こんなに手応えのありそうな怪人は久しぶりだ','"Haven\'t met a monster this tough in ages."',CB);sub(26.0,3.1,SA,'もう終わりなのか…戦いは','"Is the fight... over already?"',CA);sub(29.7,1.6,SA,'俺は負けない','"I won\'t lose."',CA);sfx(28.5,1.2,'ゴゴゴゴ',null,null,'#c070ff',{at:[820,520],rot:0.1,size:150});
  // =============== 8 serious power-up (28.4-34.4)
  walk(A,28.4,29.4,[-2.6,0,-1.5],[-1.25,0,0],90,0.33);k(A,29.6,[-1.25,0,0],90,'relaxed',{over:{cape:1.2}});
  k(B,28.4,[0.9,0,0],-90,'relaxed');k(B,29.4,[1.25,0,0],-90,'relaxed',{over:{cape:1.2}});
  shot(28.4,29.6,[ck(28.4,[1.6,0.35,8.0],[0,1.9,0],50),ck(29.6,[1.4,0.4,7.2],[0,1.7,0],50,{ease:'lin'})]);
  fx.push({type:'debris',t:28.6,pos:[0,0.2,0],n:120,speed:0,float:3.5,size:0.3,dur:6,seed:77});
  shot(29.6,30.8,[ck(29.6,{f:'A',b:'HEAD',off:[1.35,0.02,0.12]},{f:'A',b:'HEAD',off:[0,0.06,0]},30),ck(30.8,{f:'A',b:'HEAD',off:[1.15,0.02,0.1]},{f:'A',b:'HEAD',off:[0,0.06,0]},30,{ease:'lin'})]);
  k(A,29.9,[-1.25,0,0],90,'relaxed',{expr:'Ohno',over:{cape:1.4}});
  flash(29.9,0.12,'#ff2a10',0.6);speed(29.9,30.8,0.9,[540,700],{col:'rgba(255,60,40,'});
  shot(30.8,32.0,[ck(30.8,{f:'B',b:'HEAD',off:[-1.35,0.02,0.12]},{f:'B',b:'HEAD',off:[0,0.06,0]},30),ck(32.0,{f:'B',b:'HEAD',off:[-1.15,0.02,0.1]},{f:'B',b:'HEAD',off:[0,0.06,0]},30,{ease:'lin'})]);
  k(B,31.1,[1.25,0,0],-90,'relaxed',{expr:'Ohno',over:{cape:1.4}});flash(31.1,0.12,'#ff2a10',0.6);speed(31.1,32.0,0.9,[540,700],{col:'rgba(255,60,40,'});
  k(A,32.0,[-1.25,0,0],90,'guard',{over:{cape:1.6}});k(B,32.0,[1.25,0,0],-90,'guardM',{over:{cape:1.6}});k(A,34.35,[-1.25,0,0],90,'guard',{over:{cape:1.6}});k(B,34.35,[1.25,0,0],-90,'guardM',{over:{cape:1.6}});
  shot(32.0,34.4,[ck(32.0,[-3.6,0.8,7.6],[0,1.5,0],50),ck(34.4,[3.6,1.0,7.6],[0,1.5,0],50,{ease:'lin'})]);
  fx.push({type:'decal',t:32.2,pos:[-1.25,0.206,0],size:4,seed:31});fx.push({type:'decal',t:32.2,pos:[1.25,0.207,0],size:4,seed:32});
  ring(32.2,[-1.25,0.3,0],'y',0.3,5,0.6,{col:0xff6040});ring(32.2,[1.25,0.3,0],'y',0.3,5,0.6,{col:0xff6040});shake(32.2,0.5,1.2);
  cap(32.3,1.9,'SERIOUS','SERIES','#ff3b2a',{jp:'マジシリーズ'});
  // =============== 9 side hops + table flip (34.4-40.0)
  {let side=1;for(let t=34.4,i=0;t<36.7;t+=0.2,i++){side=-side;k(A,t,[-1.5+Math.sin(i*1.7)*0.3,0,side*1.8],90,'hopR',{arc:0.35,ease:'out'});k(B,t+0.06,[1.5+Math.cos(i*1.3)*0.3,0,-side*1.8],-90,'hopRM',{arc:0.35,ease:'out'});}}
  ghosts.push({t0:34.4,t1:36.7,who:'B',n:2,lag:0.05,base:0});ghosts.push({t0:34.4,t1:36.7,who:'A',n:1,lag:0.05,base:2});
  shot(34.4,36.8,[ck(34.4,[1.8,2.4,7.4],[0,1.0,0],54),ck(36.8,[1.6,2.2,6.6],[0,1.0,0],54,{ease:'lin'})]);
  cap(34.5,2.1,'SERIOUS','SIDE HOPS','#ff3b2a',{jp:'マジ反復横跳び'});
  for(let t=34.5;t<36.7;t+=0.2)dust(t,[(Math.sin(t*7))*2,0.2,Math.cos(t*5)*2],3,1,{dur:0.8,size:1.2});
  // table flip: A stands on slab (x -13..1), B at 2.4 lifts edge
  k(A,36.8,[-2.2,0,0],90,'guard');k(B,36.8,[2.4,0,0],-90,'guardM');k(B,37.15,[2.3,0,0],-90,'grabLow');k(B,37.9,[2.3,0,0],-90,'lift',{ease:'out'});k(B,38.6,[2.3,0,0],-90,'lift');k(B,39.2,[2.3,0,0],-90,'guardM');
  k(A,38.15,[-2.2,0,0],90,'guard');k(A,38.35,[-2.2,0,0],90,'stompUp');k(A,38.55,[-2.2,0,0],90,'stomp',{ease:'snap'});k(A,39.3,[-2.2,0,0],90,'guard');
  FLIP={t0:37.2,t1:37.9,t2:38.5,t3:38.6};
  hold(38.55,0.1);shake(38.6,0.8,2.4);dust(38.6,[-6,0.2,0],34,9,{size:3,dur:1.3});deb(38.6,[-6,0.3,0],80,7,{size:0.35});ring(38.6,[-6,0.3,0],'y',1,16,0.7);flash(38.58,0.08,'#fff',0.8);impact(38.58,3,0);
  shot(36.8,39.95,[ck(36.8,[-5,3.2,24],[-5,4.2,0],48),ck(39.95,[-5,3.0,22],[-5,3.6,0],48,{ease:'lin'})]);
  cap(37.0,1.4,'SERIOUS','TABLE FLIP','#ff3b2a',{jp:'マジちゃぶ台返し'});sub(39.0,2.7,SA,'必殺マジシリーズ…マジ殴り','"Killer Move: Serious Series... SERIOUS PUNCH."',CA);cap(38.7,1.2,'','CANCELLED.','#ffd23a');
  // =============== 10 SERIOUS PUNCH (40.0-46.2)
  const SP=41.75;
  k(A,39.95,[-1.3,0,0],90,'guard');k(B,39.95,[1.3,0,0],-90,'guardM');
  k(A,40.4,[-1.25,0,0],90,'seriousWind',{over:{cape:1.5}});k(B,40.4,[1.25,0,0],-90,'seriousWindM',{over:{cape:1.5}});
  k(A,SP-0.12,[-1.3,0,0],90,'seriousWind',{over:{cape:1.8,aR:{elbow:140}}});k(B,SP-0.12,[1.3,0,0],-90,'seriousWindM',{over:{cape:1.8}});
  k(A,SP,[-0.9,0,0],90,'seriousPunch',{ease:'snap'});k(B,SP,[0.9,0,0],-90,'seriousPunchM',{ease:'snap'});
  lock(SP-0.04,46.0,'B','WRIST_L','A','WRIST_R',{off:[0.16,0,0],blend:0.04});
  k(A,44.4,[-0.9,0,0],90,'seriousPunch',{over:{cape:1.2}});k(B,44.4,[0.9,0,0],-90,'seriousPunchM',{over:{cape:1.2}});
  shot(40.0,40.9,[ck(40.0,[-0.25,1.45,1.35],[-1.3,1.35,0],32),ck(40.9,[-0.3,1.45,1.2],[-1.3,1.35,0],32,{ease:'lin'})]);
  shot(40.9,SP,[ck(40.9,[1.8,0.9,6.4],[0,1.4,0],46),ck(SP,[1.3,1.1,4.6],[0,1.4,0],46,{ease:'in'})]);
  speed(40.9,SP,1.0,[540,900],{col:'rgba(255,90,60,'});
  cap(40.1,1.55,'SERIOUS','PUNCH','#ff3b2a',{size:110,jp:'マジ殴り'});
  hold(SP,0.22);shake(SP,1.4,3.2);sfx(SP+0.22,1.0,'ゴオォン',null,null,'#ff3b1a',{at:[540,560],rot:-0.12,size:230});flash(SP,0.3,'#fff',1);impact(SP+0.05,2,1);impact(SP+0.09,2,0);impact(SP+0.13,2,2);impact(SP+0.17,2,1);
  shot(SP,42.05,[ck(SP,[1.2,1.15,4.4],[0,1.42,0],46),ck(42.05,[1.1,1.15,4.1],[0,1.42,0],46)]);
  ring(SP,[0,1.42,0.2],'x',0.3,12,0.5);ring(SP+0.05,[0,1.42,0.2],'x',0.3,25,0.8,{a:0.7});ring(SP+0.1,[0,0.4,0],'y',1,180,1.6,{a:0.8});
  deb(SP,[0,0.3,0],160,12,{size:0.4,el:0.3});dust(SP,[0,0.2,0],40,9,{size:3,dur:2.2,col:0xe9dccf,h:0.3,rise:0.4});
  fx.push({type:'decal',t:SP,pos:[0,0.208,0],size:12,seed:41});
  fx.push({type:'cloudSplit',t:42.05});fx.push({type:'moonCrack',t:43.1});
  shot(42.05,44.4,[ck(42.05,[4,2.5,26],[-20,120,-260],64),ck(44.4,[4,3.0,24],[-40,150,-260],62,{ease:'lin'})],{lightAt:[0,0,0]});
  flash(43.1,0.12,'#fff',0.6);shake(43.1,0.4,0.6);
  shot(44.4,46.2,[ck(44.4,[1.8,0.7,7.6],[0,1.5,0],48),ck(46.2,[1.5,0.75,6.6],[0,1.5,0],48,{ease:'lin'})]);
  k(A,45.4,[-1.2,0,0],90,'relaxed',{over:{cape:0.8}});k(B,45.4,[1.2,0,0],-90,'relaxed',{over:{cape:0.8}});
  // =============== 11 clock 6:00 (46.2-49.4)
  CLOCK={tick:46.6};
  shot(46.2,47.3,[ck(46.2,[-25,32,-17],[-30,40,-43],30),ck(47.3,[-25.5,33,-19],[-30,40,-43],28,{ease:'lin'})],{lightAt:[-30,0,-40]});
  D2(c=>{const lt=c.t-46.6;if(lt<0||lt>0.7||c.t>47.3)return;const p=c.proj(new c.THREE.Vector3(-30,40,-43));for(let i=0;i<3;i++)c.F2.ring2d(c.ctx,p[0],p[1],120+lt*900+i*90,10,0.7*(1-lt/0.7),'255,240,200');});
  k(A,47.3,[-1.2,0,0],90,'relaxed',{expr:'Ohno'});k(B,47.3,[1.2,0,0],-90,'relaxed',{expr:'Ohno'});
  k(A,47.55,[-1.2,0,0],90,'relaxed',{expr:'Shocked',over:{head:[-6,0,0]}});k(B,48.3,[1.2,0,0],-90,'relaxed',{expr:'Shocked',over:{head:[-6,0,0]}});
  shot(47.3,48.2,[ck(47.3,{f:'A',b:'HEAD',off:[1.3,0.02,0.15]},{f:'A',b:'HEAD',off:[0,0.06,0]},30),ck(48.2,{f:'A',b:'HEAD',off:[1.1,0.02,0.12]},{f:'A',b:'HEAD',off:[0,0.06,0]},30,{ease:'lin'})]);
  shot(48.2,49.4,[ck(48.2,{f:'B',b:'HEAD',off:[-1.3,0.02,0.15]},{f:'B',b:'HEAD',off:[0,0.06,0]},30),ck(49.4,{f:'B',b:'HEAD',off:[-1.1,0.02,0.12]},{f:'B',b:'HEAD',off:[0,0.06,0]},30,{ease:'lin'})]);
  speed(47.55,47.9,1.0,[540,760]);speed(48.3,48.65,1.0,[540,760]);
  cap(47.6,1.75,'THE','SALE.','#ffd23a',{size:120,y:1920*0.2,jp:'特売'});sub(47.35,1.0,SA,'そうか…','"...Oh."',CA);
  // =============== 12 race (49.4-54.7)
  walk(A,49.4,52.4,[-1.2,0,-1.2],[40.5,0,-2.0],90,0.17,['run1','run2'],{expr:'Shocked'});
  walk(B,49.4,52.4,[1.2,0,1.0],[41.5,0,0.2],90,0.17,['run2','run1'],{expr:'Shocked'});
  walk(A,52.4,53.3,[40.5,0,-2.0],[43.35,0,-11.35],180,0.17,['run1','run2']);walk(B,52.4,53.3,[41.5,0,0.2],[44.65,0,-11.35],180,0.17,['run2','run1']);
  const GR=53.55;k(A,GR,[43.35,0,-11.35],180,'grab',{ease:'snap'});k(B,GR,[44.65,0,-11.35],180,'grabM',{ease:'snap'});
  lock(GR-0.04,54.2,'A','WRIST_R','P',null,{point:[43.86,1.12,-12.45],blend:0.03,noY:true});lock(GR-0.04,54.2,'B','WRIST_L','P',null,{point:[44.14,1.12,-12.45],blend:0.03,noY:true});
  shot(49.4,50.6,[ck(49.4,{f:'A',off:[1,0.2,7]},{f:'A',off:[1.5,0.2,0]},44),ck(50.6,{f:'A',off:[1,0.2,7]},{f:'A',off:[1.5,0.2,0]},44,{ease:'lin'})]);
  shot(50.6,51.3,[ck(50.6,{f:'A',off:[2.5,0.4,6]},{f:'A',off:[4,0.2,0]},44,{roll:-10}),ck(51.3,{f:'A',off:[2.5,0.4,6]},{f:'A',off:[4,0.2,0]},44,{roll:-10,ease:'lin'})]);
  shot(51.3,52.5,[ck(51.3,[46,0.45,-1.5],{f:'A',off:[0,0.3,0]},36),ck(52.5,[46,0.5,-1.2],{f:'A',off:[0,0.3,0]},40,{ease:'lin'})],{lightAt:[40,0,-4]});
  shot(52.5,53.35,[ck(52.5,[44,1.7,-16.2],{f:'A',off:[0.6,0.4,0]},48),ck(53.35,[44,1.65,-15.6],[44,1.3,-11.2],46,{ease:'out'})],{lightAt:[44,0,-12]});shot(53.35,54.65,[ck(53.35,[44,1.55,-13.85],[44,1.3,-11.0],44),ck(54.65,[44,1.5,-13.85],[44,1.3,-11.2],40,{ease:'lin'})],{lightAt:[44,0,-12]});
  D2(c=>{if(c.t<49.4||c.t>52.4)return;c.F2.parallelLines(c.ctx,0,1.2,c.frame);});
  D2(c=>{if(c.t<50.6||c.t>51.3)return;const u=(c.t-50.6)/0.7;const sm=Math.sin(u*Math.PI);if(sm<0.05)return;c.ctx.save();for(let i=1;i<6;i++){c.ctx.globalAlpha=0.18;c.ctx.drawImage(c.out,-i*40*sm,0);}c.ctx.restore();});
  hold(GR,0.25);shake(GR,0.5,1.4);flash(GR,0.08);impact(GR,4,0);burst(GR,0.3,'A','WRIST_R',240,'#fff');
  cap(53.65,0.95,'SAME.','FRAME.','#ffd23a',{size:100,jp:'同時'});
  // =============== 13 tear + walk home (54.7-60)
  k(A,54.2,[43.35,0,-11.35],180,'tug');k(B,54.2,[44.65,0,-11.35],180,'tugM');
  k(A,54.9,[43.2,0,-11.2],180,'tug',{over:{lean:-14}});k(B,54.9,[44.8,0,-11.2],180,'tugM',{over:{lean:-14}});
  TEAR=54.95;dust(TEAR,[44,1.0,-12.4],10,0.5,{size:0.3,dur:0.9,col:0x9fdc7a,h:0.3,rise:0.4});
  k(A,55.3,[43.1,0,-11.1],180,'holdHalf',{expr:'Default'});k(B,55.3,[44.9,0,-11.1],180,'holdHalfM',{expr:'Default'});
  k(A,55.9,[43.1,0,-11.1],200,'shrug');k(B,55.9,[44.9,0,-11.1],160,'shrugM');k(A,56.5,[43.1,0,-11.1],200,'shrug');k(B,56.5,[44.9,0,-11.1],160,'shrugM');
  shot(54.65,56.6,[ck(54.65,[44,1.6,-16.6],[44,1.35,-11.0],46),ck(56.6,[44,1.6,-16.0],[44,1.4,-10.8],46,{ease:'lin'})],{lightAt:[44,0,-12]});
  walk(A,56.7,60,[42.6,0,-5.4],[33,0,-5.4],-90,0.34,['walk1','walk2'],{});walk(B,56.7,60,[42.6,0,-4.0],[33,0,-4.0],-90,0.34,['walk2','walk1']);
  A.forEach(x=>{if(x.t>=56.7)x.over={aR:{down:84,fwd:30,elbow:85,fist:0.7}};});B.forEach(x=>{if(x.t>=56.7)x.over={aL:{down:84,fwd:30,elbow:85,fist:0.7}};});
  k(A,56.69,[42.6,0,-5.4],-90,'holdHalf');k(B,56.69,[42.6,0,-4.0],-90,'holdHalfM');
  shot(56.6,60.1,[ck(56.6,[46.5,1.3,-4.7],[36,1.7,-4.7],42),ck(60.1,[45.5,1.5,-4.7],[30,2.6,-4.7],42,{ease:'lin'})],{lightAt:[38,0,-4]});
  cap(56.9,2.9,'NOBODY WINS','(but dinner)','#ffd23a',{jp:'引き分け'});sub(55.2,1.4,SA,'来てよかった','"Glad I came."',CA);
  PO(c=>{if(c.t>59.3)c.F2.flash(c.ctx,'#000',Math.min(1,(c.t-59.3)/0.7));});
  return {A,B,shots,fx,o2d,post,holds,locks,ghosts,shakes,rigs,mocap,clipFiles};
}
let S_HITS=[],FLIP=null,CLOCK=null,TEAR=99;
// decals & dynamic env state
const DEC=[];
export function updateEnv(E,t,{THREE}){
  // flatten
  if(!E._flat){E._flat=true;}
}
export function updateProps(P,t,{FA,FB,boneW}){
  const E=ENVREF;
  // bag: carried by A until 3.72
  const w=boneW(FA,'WRIST_R');
  if(t<3.72){P.bag.position.set(w.x,w.y-0.47,w.z);P.bag.rotation.set(0,Math.PI/2,0);P.flyer.position.set(w.x+0.05,w.y-0.2,w.z+0.12);P.flyer.rotation.set(0,0.2,0.2);}
  else{P.bag.position.set(-2.3,0.18,1.15);P.bag.rotation.set(0,Math.PI/2+0.2,0);P.flyer.position.set(-2.3,0.27,1.42);P.flyer.rotation.set(-0.22,0,0.04);}
  P.bag.visible=P.flyer.visible=(t>=2.4&&t<36.8);
  // cabbage
  if(t<TEAR){P.cab.visible=true;P.h1.visible=P.h2.visible=false;let y=1.12;P.cab.position.set(44,1.12,-12.45);if(t>53.6){const a=boneW(FA,'WRIST_R'),b=boneW(FB,'WRIST_L');P.cab.position.set((a.x+b.x)/2,Math.max(1.05,(a.y+b.y)/2-0.05),(a.z+b.z)/2-0.05);}}
  else{P.cab.visible=false;P.h1.visible=P.h2.visible=true;const a=boneW(FA,'WRIST_R'),b=boneW(FB,'WRIST_L');P.h1.position.set(a.x+0.02,a.y-0.04,a.z-0.08);P.h2.position.set(b.x-0.02,b.y-0.04,b.z-0.08);
    P.h1.rotation.set(0,Math.PI/2,0);P.h2.rotation.set(0,-Math.PI/2,0);}
  // slab
  if(FLIP&&t>36.7&&t<40){P.slab.visible=true;P.pit.visible=true;let ang=0;const f=FLIP;
    if(t<f.t0)ang=0;else if(t<f.t1)ang=75*((t-f.t0)/(f.t1-f.t0))**0.7;else if(t<f.t2)ang=75+Math.sin((t-f.t1)*30)*1.5;else if(t<f.t3)ang=75*(1-(t-f.t2)/(f.t3-f.t2))**2;else ang=0;
    // pivot at x=-13 (far edge); slab spans x -13..1; rotate so near edge (x=1) rises: rotation about z negative? near edge at +x local → rotate +z lifts +x end
    P.slab.rotation.z=ang*D;
    const ax=FA.obj.position.x;const lx=ax+13;FA.obj.position.y+=Math.max(0,Math.sin(ang*D)*lx);FA.obj.rotation.z=0;FA.obj.updateMatrixWorld(true);
  }else{P.slab.visible=false;P.pit.visible=false;}
}
export {S_HITS};
