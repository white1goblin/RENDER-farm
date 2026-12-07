// BVH mocap -> Saitama (Eagle-31 rig). Position-based retarget: each target bone is rotated so its direction
// and a side vector (shoulder line, hip line, limb bend plane) match the source. Works whatever the source rest pose.
import * as THREE from 'three';
import {BVHLoader} from './jsm/loaders/BVHLoader.js';
const J={
 cmu:{hips:'Hips',sp0:'Spine',sp1:'Spine1',nk:'Neck1',hd:'Head',clL:'LeftShoulder',clR:'RightShoulder',shL:'LeftArm',shR:'RightArm',elL:'LeftForeArm',elR:'RightForeArm',wrL:'LeftHand',wrR:'RightHand',
   hpL:'LeftUpLeg',hpR:'RightUpLeg',knL:'LeftLeg',knR:'RightLeg',anL:'LeftFoot',anR:'RightFoot',toL:'LeftToeBase',toR:'RightToeBase'},
 bn:{hips:'Hips',sp0:'Spine',sp1:'Chest',nk:'Neck',hd:'Head',clL:'Shoulder_L',clR:'Shoulder_R',shL:'UpperArm_L',shR:'UpperArm_R',elL:'LowerArm_L',elR:'LowerArm_R',wrL:'Hand_L',wrR:'Hand_R',
   hpL:'UpperLeg_L',hpR:'UpperLeg_R',knL:'LowerLeg_L',knR:'LowerLeg_R',anL:'Foot_L',anR:'Foot_R',toL:'Toes_L',toR:'Toes_R'}};
const TJ={hips:'WAIST',sp0:'SPINE1',sp1:'SPINE3',nk:'NECK',hd:'HEAD',clL:'CLAVICLE_L',clR:'CLAVICLE_R',shL:'SHOULDER_L',shR:'SHOULDER_R',elL:'ELBOW_L',elR:'ELBOW_R',wrL:'WRIST_L',wrR:'WRIST_R',
 hpL:'THIGH_L',hpR:'THIGH_R',knL:'CLANK_L',knR:'CLANK_R',anL:'TOE1_L',anR:'TOE1_R',toL:'TOE2_L',toR:'TOE2_R'};
// target bone -> [from,to] semantic joints and side rule
const RULES={WAIST:['hips','sp0','hip'],SPINE1:['sp0','sp1','sh'],SPINE2:['sp0','sp1','sh'],SPINE3:['sp1','nk','sh'],NECK:['nk','hd','sh'],HEAD:['nk','hd','sh'],
 CLAVICLE_L:['clL','shL','up'],CLAVICLE_R:['clR','shR','up'],SHOULDER_L:['shL','elL','armL'],ELBOW_L:['elL','wrL','armL'],SHOULDER_R:['shR','elR','armR'],ELBOW_R:['elR','wrR','armR'],
 THIGH_L:['hpL','knL','legL'],CLANK_L:['knL','anL','legL'],TOE1_L:['anL','toL','legL'],THIGH_R:['hpR','knR','legR'],CLANK_R:['knR','anR','legR'],TOE1_R:['anR','toR','legR']};
export const ORDER=Object.keys(RULES);
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
function basis(dir,side){const y=dir.clone().normalize();const x=side.clone().sub(y.clone().multiplyScalar(side.dot(y)));if(x.lengthSq()<1e-10)x.set(1,0,0);x.normalize();const z=V().crossVectors(x,y);const m=new THREE.Matrix4().makeBasis(x,y,z);return Q().setFromRotationMatrix(m);}
function sides(P,prev,restMode){const up=P.nk.clone().sub(P.sp0).normalize();const S={hip:P.hpL.clone().sub(P.hpR),sh:P.shL.clone().sub(P.shR),up};
  for(const s of ['L','R']){for(const [k,a,b,c,fb] of [['arm'+s,'sh'+s,'el'+s,'wr'+s,s==='L'?V().set(0,-1,0):V().set(0,1,0)],['leg'+s,'hp'+s,'kn'+s,'an'+s,V().set(1,0,0)]]){
    const u=P[b].clone().sub(P[a]),w=P[c].clone().sub(P[b]);const n=V().crossVectors(u,w);
    if(!restMode&&n.length()>0.12*u.length()*w.length())S[k]=n.normalize();else if(prev&&prev[k])S[k]=prev[k].clone();else S[k]=fb.clone();}}
  return S;}
export async function bake(url,kind,f,fps=60,mirror=false){
  const txt=await (await fetch(url)).text();const res=new BVHLoader().parse(txt);const sk=res.skeleton;const root=sk.bones[0];
  const grp=new THREE.Group();grp.add(root);const mix=new THREE.AnimationMixer(grp);mix.clipAction(res.clip).play();
  const SB={};sk.bones.forEach(b=>SB[b.name]=b);const M=J[kind];
  const TB=n=>f.bones[n][0];f.obj.position.set(0,0,0);f.obj.rotation.set(0,0,0);for(const k in f.bones)for(const b of f.bones[k])b.quaternion.copy(b.userData.restQ);f.obj.updateMatrixWorld(true);
  const TP={};for(const k in TJ)TP[k]=TB(TJ[k]).getWorldPosition(V());
  const TS=sides(TP,null,true);const tRestW={},tRestB={};
  for(const t of ORDER){const [a,b,s]=RULES[t];tRestW[t]=TB(t).getWorldQuaternion(Q());tRestB[t]=basis(TP[b].clone().sub(TP[a]),TS[s]);}
  const tLeg=TP.hpL.distanceTo(TP.anL);
  const dur=res.clip.duration,n=Math.floor(dur*fps);const out={fps,n,dur,bones:{},root:[],ext:[]};ORDER.forEach(t=>out.bones[t]=[]);
  let C=null,p0=null,prev=null,sLeg=0;
  for(let i=0;i<n;i++){mix.setTime(i/fps);grp.updateMatrixWorld(true);
    const SP={};for(const k in M)SP[k]=SB[M[k]].getWorldPosition(V());
    if(!C){const left=SP.hpL.clone().sub(SP.hpR);left.y=0;left.normalize();const fwd=V().crossVectors(left,new THREE.Vector3(0,1,0));C=Q().setFromAxisAngle(new THREE.Vector3(0,1,0),-Math.atan2(fwd.x,fwd.z));p0=SP.hips.clone();sLeg=SP.hpL.distanceTo(SP.knL)+SP.knL.distanceTo(SP.anL);}
    for(const k in SP)SP[k].sub(p0).applyQuaternion(C);
    if(mirror){const T={};for(const k in SP){const v=SP[k].clone();v.x=-v.x;const kk=k.endsWith('L')&&k.length===3?k.slice(0,2)+'R':k.endsWith('R')&&k.length===3?k.slice(0,2)+'L':k;T[kk]=v;}Object.assign(SP,T);for(const k in SP)if(!(k in T))delete SP[k];}
    const S=sides(SP,prev,false);prev=S;
    for(const t of ORDER){const [a,b,s]=RULES[t];const Bn=basis(SP[b].clone().sub(SP[a]),S[s]);const R=Bn.multiply(tRestB[t].clone().invert());
      const want=R.multiply(tRestW[t]);const bone=TB(t);const pw=bone.parent.getWorldQuaternion(Q());const loc=pw.invert().multiply(want);bone.quaternion.copy(loc);bone.updateMatrixWorld(true);out.bones[t].push(loc.clone());}
    out.root.push(SP.hips.clone().multiplyScalar(tLeg/sLeg));
    {const a=nm=>TB(nm).getWorldPosition(V());out.ext.push([a('SHOULDER_R').distanceTo(a('WRIST_R')),a('SHOULDER_L').distanceTo(a('WRIST_L')),a('TOE1_R').y-a('WAIST').y,a('TOE1_L').y-a('WAIST').y,a('WRIST_R').y-a('HEAD').y,a('WRIST_L').y-a('HEAD').y,out.root.length?out.root[out.root.length-1].y:0]);}
    for(const k in f.bones)for(const b of f.bones[k])b.quaternion.copy(b.userData.restQ);f.obj.updateMatrixWorld(true);}
  return out;}
export function sample(o,s){const x=Math.max(0,Math.min(o.n-1.001,s*o.fps));const i=Math.floor(x),u=x-i;const r={};for(const k in o.bones){r[k]=o.bones[k][i].clone().slerp(o.bones[k][i+1],u);}
  return {q:r,root:o.root[i].clone().lerp(o.root[i+1],u)};}
