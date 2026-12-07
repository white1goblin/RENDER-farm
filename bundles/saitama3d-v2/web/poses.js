// High-level pose params -> bone euler deltas (deg). Calibrated 2026-12-07 on the Eagle-31 Saitama rig.
// Model faces +z. Arms: R shoulder z+ = down, y+ = forward; L mirrored (z-,y-). Elbow R y+ flex, L y- flex.
// Legs: THIGH x- = forward, z = abduct (R+, L-). CLANK x+ = knee flex. SPINE x+ = bend forward, z = side bend, y = twist.
export const BASE={hips:[0,0,0],lean:0,twist:0,side:0,neck:[0,0,0],head:[0,0,0],
 aR:{down:82,fwd:6,elbow:12,roll:0,wrist:0,fist:0.3,clav:0},aL:{down:82,fwd:6,elbow:12,roll:0,wrist:0,fist:0.3,clav:0},
 lR:{fwd:0,out:3,knee:0,foot:0},lL:{fwd:0,out:3,knee:0,foot:0},cape:0};
export function lerpP(a,b,t){if(typeof a==='number')return a+(b-a)*t;if(Array.isArray(a))return a.map((v,i)=>v+(b[i]-v)*t);const o={};for(const k in a)o[k]=(b&&k in b)?lerpP(a[k],b[k],t):a[k];return o;}
export function P(over){return merge(JSON.parse(JSON.stringify(BASE)),over||{});}
export function merge(a,b){for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k]))a[k]=merge(a[k]||{},b[k]);else a[k]=b[k];}return a;}
const FING=['FORE','MIDDLE','MEDICINAL','LITTLE'];
export function toBones(p,t=0){
  const B={};const s=(k,v)=>{B[k]=v};
  s('WAIST',[p.hips[0],p.hips[1],p.hips[2]]);
  const l=p.lean,tw=p.twist,sd=p.side;
  s('SPINE1',[l*0.3,tw*0.3,sd*0.3]);s('SPINE2',[l*0.35,tw*0.35,sd*0.35]);s('SPINE3',[l*0.35,tw*0.35,sd*0.35]);
  s('NECK',[p.neck[0],p.neck[1],p.neck[2]]);s('HEAD',[p.head[0],p.head[1],p.head[2]]);
  for(const [S,a,m] of [['R',p.aR,1],['L',p.aL,-1]]){
    s('CLAVICLE_'+S,[0,0,m*a.clav]);
    s('SHOULDER_'+S,[-a.fwd,m*a.roll,m*a.down]);
    s('ELBOW_'+S,[0,m*a.elbow,0]);
    s('WRIST_'+S,[0,0,m*a.wrist]);
    const f=a.fist;for(const n of FING){s(`F_${n}1_${S}`,[0,0,m*f*85]);s(`F_${n}2_${S}`,[0,0,m*f*100]);s(`F_${n}3_${S}`,[0,0,m*f*70]);}
    s(`F_THUMB2_${S}`,[0,m*f*35,m*f*20]);s(`F_THUMB3_${S}`,[0,0,m*f*40]);
  }
  for(const [S,g,m] of [['R',p.lR,1],['L',p.lL,-1]]){s('THIGH_'+S,[-g.fwd,0,m*g.out]);s('CLANK_'+S,[g.knee,0,0]);s('TOE1_'+S,[g.foot,0,0]);}
  // cape: procedural flutter, p.cape = wind strength (+ = blown back)
  const cw=p.cape||0;
  for(let i=0;i<=21;i++){const n='CLOTH_A_'+String(i).padStart(2,'0');B[n]=[cw*(12+6*Math.sin(t*9+i*0.7)),0,cw*4*Math.sin(t*7+i)];}
  for(const S of ['L','R'])for(const i of ['01','02','03'])B[`CLOTH_A_${i}_${S}`]=[cw*(10+5*Math.sin(t*8+i*1.3)),0,0];
  return B;
}
// library
export const LIB={
 idle:{},
 relaxed:{aR:{down:82,fwd:6,elbow:12,fist:0.25},aL:{down:82,fwd:6,elbow:12,fist:0.25}},
 guard:{lean:8,twist:-10,aR:{down:80,fwd:45,elbow:115,fist:1},aL:{down:78,fwd:62,elbow:105,fist:1},lR:{fwd:-14,knee:22},lL:{fwd:24,knee:16},head:[6,0,0]},
 windR:{lean:-2,twist:-46,side:-4,aR:{down:78,fwd:-52,elbow:138,fist:1,clav:14},aL:{down:84,fwd:88,elbow:35,fist:1,clav:-6},lR:{fwd:-26,knee:34},lL:{fwd:34,knee:26},head:[4,10,0]},
 punchR:{lean:20,twist:40,side:3,aR:{down:90,fwd:90,elbow:2,fist:1,clav:-16},aL:{down:76,fwd:-25,elbow:125,fist:1,clav:6},lR:{fwd:-34,knee:6},lL:{fwd:40,knee:30},head:[6,-8,0]},
 punchL:{lean:20,twist:-40,side:-3,aL:{down:90,fwd:90,elbow:2,fist:1,clav:-16},aR:{down:76,fwd:-25,elbow:125,fist:1,clav:6},lR:{fwd:40,knee:30},lL:{fwd:-34,knee:6},head:[6,8,0]},
 upper:{lean:-16,twist:30,aR:{down:85,fwd:150,elbow:60,fist:1},aL:{down:80,fwd:20,elbow:110,fist:1},lR:{fwd:-12,knee:6},lL:{fwd:22,knee:26},head:[-14,0,0]},
 kickR:{lean:-16,side:6,aR:{down:55,fwd:-20,elbow:30,fist:1},aL:{down:70,fwd:50,elbow:70,fist:1},lR:{fwd:100,out:8,knee:4},lL:{fwd:-6,knee:16}},
 hitRecoil:{lean:-24,twist:-12,head:[-24,0,0],aR:{down:55,fwd:-30,elbow:30,fist:0.3},aL:{down:55,fwd:-30,elbow:30,fist:0.3},lR:{fwd:-25,knee:22},lL:{fwd:16,knee:30}},
 land:{lean:30,aR:{down:65,fwd:-20,elbow:25,fist:1},aL:{down:65,fwd:-20,elbow:25,fist:1},lR:{fwd:70,knee:110,out:14},lL:{fwd:70,knee:110,out:14},head:[-20,0,0]},
 fly:{hips:[-70,0,0],aR:{down:70,fwd:-50,elbow:10,fist:1},aL:{down:70,fwd:-50,elbow:10,fist:1},lR:{fwd:-10,knee:25},lL:{fwd:10,knee:40},head:[-30,0,0],cape:1.5},
 holdBag:{aR:{down:84,fwd:25,elbow:75,fist:0.9},aL:{down:82,fwd:6,elbow:12,fist:0.25}},
 shrug:{aR:{down:55,fwd:30,elbow:95,wrist:-30,fist:0},aL:{down:55,fwd:30,elbow:95,wrist:-30,fist:0},head:[-6,0,8]},
 seriousWind:{lean:10,twist:-40,aR:{down:75,fwd:-45,elbow:135,fist:1,clav:10},aL:{down:85,fwd:80,elbow:25,fist:0.2},lR:{fwd:-32,knee:36},lL:{fwd:42,knee:32,out:10}},
 seriousPunch:{lean:22,twist:34,aR:{down:90,fwd:92,elbow:0,fist:1,clav:-12},aL:{down:70,fwd:-35,elbow:60,fist:1},lR:{fwd:-42,knee:8},lL:{fwd:50,knee:36,out:10},head:[6,0,0]},
 run1:{lean:26,aR:{down:85,fwd:65,elbow:100,fist:1},aL:{down:85,fwd:-50,elbow:70,fist:1},lR:{fwd:-40,knee:75},lL:{fwd:58,knee:30}},
 run2:{lean:26,aL:{down:85,fwd:65,elbow:100,fist:1},aR:{down:85,fwd:-50,elbow:70,fist:1},lL:{fwd:-40,knee:75},lR:{fwd:58,knee:30}},
 walk1:{lean:3,aR:{down:84,fwd:-16,elbow:10},aL:{down:84,fwd:18,elbow:16},lR:{fwd:-18,knee:6},lL:{fwd:20,knee:8}},
 walk2:{lean:3,aL:{down:84,fwd:-16,elbow:10},aR:{down:84,fwd:18,elbow:16},lL:{fwd:-18,knee:6},lR:{fwd:20,knee:8}},
 grab:{lean:32,aR:{down:88,fwd:80,elbow:25,fist:0.45},aL:{down:80,fwd:-20,elbow:30},lR:{fwd:42,knee:55},lL:{fwd:-20,knee:15},head:[8,0,0]},
};
export function pose(name,over){return P(merge(JSON.parse(JSON.stringify(LIB[name]||{})),over||{}));}
Object.assign(LIB,{
 windL:{lean:-2,twist:46,side:4,aL:{down:78,fwd:-52,elbow:138,fist:1,clav:14},aR:{down:84,fwd:88,elbow:35,fist:1,clav:-6},lL:{fwd:-26,knee:34},lR:{fwd:34,knee:26},head:[4,-10,0]},
 flinch:{lean:-10,twist:-8,head:[-16,6,-4],aR:{down:80,fwd:4,elbow:16},aL:{down:80,fwd:4,elbow:16},cape:2.2},
 setdown:{lean:40,aR:{down:86,fwd:35,elbow:20,fist:0.6},aL:{down:80,fwd:10,elbow:20},lR:{fwd:30,knee:55},lL:{fwd:-5,knee:40},head:[10,0,0]},
 lift:{lean:-8,aR:{down:88,fwd:165,elbow:20,fist:0.5},aL:{down:88,fwd:165,elbow:20,fist:0.5},lR:{fwd:20,knee:35,out:12},lL:{fwd:-10,knee:25,out:12},head:[-15,0,0]},
 grabLow:{lean:60,aR:{down:88,fwd:70,elbow:10,fist:0.6},aL:{down:88,fwd:70,elbow:10,fist:0.6},lR:{fwd:45,knee:80,out:12},lL:{fwd:35,knee:70,out:12},head:[-20,0,0]},
 stompUp:{lean:-4,aR:{down:70,fwd:10,elbow:20,fist:1},aL:{down:70,fwd:10,elbow:20,fist:1},lR:{fwd:85,knee:85},lL:{fwd:-4,knee:8}},
 stomp:{lean:12,aR:{down:70,fwd:10,elbow:20,fist:1},aL:{down:70,fwd:10,elbow:20,fist:1},lR:{fwd:30,knee:40},lL:{fwd:-10,knee:25}},
 dive:{lean:-6,aR:{down:20,fwd:20,elbow:20,fist:1},aL:{down:20,fwd:20,elbow:20,fist:1},lR:{fwd:10,knee:20},lL:{fwd:-5,knee:30},cape:2.0},
 hopR:{lean:10,side:-12,aR:{down:80,fwd:45,elbow:110,fist:1},aL:{down:78,fwd:60,elbow:100,fist:1},lR:{fwd:20,knee:50,out:20},lL:{fwd:-10,knee:20,out:25}},
 holdHalf:{aR:{down:84,fwd:30,elbow:85,fist:0.7},aL:{down:82,fwd:6,elbow:12,fist:0.25}},
 tug:{lean:-8,aR:{down:86,fwd:60,elbow:40,fist:0.8},aL:{down:84,fwd:10,elbow:20},lR:{fwd:-15,knee:20},lL:{fwd:20,knee:10}},
});
export function mirrorP(p){const q=JSON.parse(JSON.stringify(p));[q.aR,q.aL]=[q.aL,q.aR];[q.lR,q.lL]=[q.lL,q.lR];q.twist=-(q.twist||0);q.side=-(q.side||0);if(q.head)q.head=[q.head[0],-q.head[1],-q.head[2]];if(q.neck)q.neck=[q.neck[0],-q.neck[1],-q.neck[2]];if(q.hips)q.hips=[q.hips[0],-q.hips[1],-q.hips[2]];return q;}
for(const k of Object.keys(LIB)){LIB[k+'M']=mirrorP(LIB[k]);}
