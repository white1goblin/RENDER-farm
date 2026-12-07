// Saitama FBX fighter: toon materials with stepped rim, expressions, bone posing on top of rest pose
import * as THREE from 'three';
import {FBXLoader} from './jsm/loaders/FBXLoader.js';
export const RIM={a:{color:new THREE.Color(1,0.75,0.45),str:{value:0.55}}};
const D2R=Math.PI/180;
export function makeGrad(steps){const n=steps.length,g=new Uint8Array(n*4);steps.forEach((v,i)=>{g[i*4]=g[i*4+1]=g[i*4+2]=v;g[i*4+3]=255});const t=new THREE.DataTexture(g,n,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;}
export const GRAD=makeGrad([105,175,240,255]);
const TL=new THREE.TextureLoader();const TC={};
function tex(f){if(!TC[f]){TC[f]=TL.load('model/'+f);TC[f].colorSpace=THREE.SRGBColorSpace;}return TC[f];}
function texFor(n){if(/Cape/.test(n))return tex('mant_c.png');if(/DefaultFace/.test(n))return tex('face_c.png');if(/ShockedFace/.test(n)&&!/1001/.test(n))return tex('face_neta_01_c.png');if(/OhnoFace/.test(n))return tex('face_neta_02_c.png');
 if(/DefaultEyes/.test(n))return tex('eyeball.png');if(/1001/.test(n))return tex('eyeball_neta_01.png');if(/OhnoEyes/.test(n))return tex('eyeball_neta_02.png');if(/Mouth/.test(n))return tex('tooth1_c.png');return tex('body_c.png');}
export function toonMat(opts,rim){
  const m=new THREE.MeshToonMaterial(Object.assign({gradientMap:GRAD},opts));
  const rc=rim.color, rs=rim.str;
  m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:rc};sh.uniforms.rimS=rs;
    sh.fragmentShader='uniform vec3 rimC;uniform float rimS;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',
    'float rimF=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight+=rimC*rimS*smoothstep(0.62,0.70,rimF);\n#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'rim'+rc.getHexString();
  return m;
}
let FBXDATA=null;
export async function loadFighter(rim,tint){
  if(!FBXDATA){FBXDATA=await (await fetch('model/Saitama.fbx')).arrayBuffer();}
  const o=new FBXLoader().parse(FBXDATA,'model/');
  const meshes={};const bmap={};
  o.traverse(c=>{
    if(c.isBone){if(c.parent&&c.parent.name===c.name)return;(bmap[c.name]=bmap[c.name]||[]).push(c);c.userData.rest=c.rotation.clone();c.userData.restQ=c.quaternion.clone();c.userData.restP=c.position.clone();}
    if(c.isMesh){c.frustumCulled=false;c.castShadow=true;c.receiveShadow=true;const n=c.name;meshes[n]=c;
      const tx=texFor(n);const cape=/Cape/.test(n);
      c.material=toonMat({map:tx,color:tint&&cape?tint.cape:(tint&&!/Face|Eyes|Mouth/.test(n)&&tint.body?tint.body:0xffffff),alphaTest:0.4,side:cape?THREE.DoubleSide:THREE.FrontSide},rim);
      c.material.userData.outlineParameters={thickness:0.0045,color:[0.07,0.04,0.06]};
      if(/Punches/.test(n))c.visible=false;}
  });
  const f={obj:o,meshes,bones:bmap,expr:null};
  setExpr(f,'Default');
  return f;
}
const TALK={DefaultFace:[null,'face_talk1.png','face_talk2.png','face_talk3.png'],OhnoFace:[null,'ohno_talk1.png','ohno_talk2.png','ohno_talk3.png']};
export function setMouth(f,lv){for(const n in f.meshes){const key=/DefaultFace/.test(n)?'DefaultFace':(/OhnoFace/.test(n)?'OhnoFace':null);if(!key)continue;const m=f.meshes[n].material;if(!m.userData.baseMap)m.userData.baseMap=m.map;
  const want=lv>0?tex(TALK[key][lv]):m.userData.baseMap;if(m.map!==want){m.map=want;m.needsUpdate=true;}}}
export function preloadTalk(){for(const k in TALK)for(const f of TALK[k])if(f)tex(f);}
export function setExpr(f,e){if(f.expr===e)return;f.expr=e;for(const n in f.meshes){if(/Face|Eyes|Mouth/.test(n)){let v=n.includes(e);if(/1001/.test(n))v=e==='Shocked';f.meshes[n].visible=v;}}}
// pose: {BONE:[x,y,z] deg}, applied on top of rest
const _e=new THREE.Euler(),_q=new THREE.Quaternion();
export function applyPose(f,p){
  for(const k in f.bones){const d=p[k];for(const b of f.bones[k]){if(d){_e.set(d[0]*D2R,d[1]*D2R,d[2]*D2R,'XYZ');_q.setFromEuler(_e);b.quaternion.copy(b.userData.restQ).multiply(_q);}else b.quaternion.copy(b.userData.restQ);}}
}
