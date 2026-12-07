// 2D compositing layer: speed lines, smears, impact frames, flashes, captions, grade, grain
import {rng} from './env.js';
export const W=1080,H=1920;
export function speedLines(x,cx,cy,amt,seed,col='rgba(255,255,255,',inner=260){if(amt<=0)return;const r=rng(seed);x.save();x.globalCompositeOperation='source-over';
  const n=Math.floor(90*amt+30);for(let i=0;i<n;i++){const a=r()*Math.PI*2,r1=inner+r()*260,r2=1500+r()*400,w=(2+r()*10)*Math.min(1,amt);
    x.fillStyle=col+(0.25+r()*0.55)*Math.min(1,amt)+')';x.beginPath();const ca=Math.cos(a),sa=Math.sin(a),pa=-sa,pb=ca;x.moveTo(cx+ca*r1,cy+sa*r1);x.lineTo(cx+ca*r2+pa*w,cy+sa*r2+pb*w);x.lineTo(cx+ca*r2-pa*w,cy+sa*r2-pb*w);x.fill();}x.restore();}
export function parallelLines(x,ang,amt,seed,col='rgba(255,255,255,'){if(amt<=0)return;const r=rng(seed);x.save();x.translate(W/2,H/2);x.rotate(ang);for(let i=0;i<70*amt;i++){const y=(r()-0.5)*H*1.6,l=300+r()*900,xx=(r()-0.5)*W*1.8;x.fillStyle=col+(0.15+r()*0.5)+')';x.fillRect(xx,y,l,2+r()*6);}x.restore();}
export function flash(x,col,a){if(a<=0)return;x.save();x.globalAlpha=Math.min(1,a);x.fillStyle=col;x.fillRect(0,0,W,H);x.restore();}
const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tx=tmp.getContext('2d');
export function impactFrame(c,x,mode,seed){ // mode 0: B/W ink, 1: inverted, 2: red/black
  tx.clearRect(0,0,W,H);tx.drawImage(c,0,0);x.save();
  if(mode===1)x.filter='grayscale(1) contrast(7) brightness(1.1) invert(1)';else x.filter='grayscale(1) contrast(7) brightness(1.15)';
  x.drawImage(tmp,0,0);x.filter='none';
  if(mode===2){x.globalCompositeOperation='multiply';x.fillStyle='#ff2a1a';x.fillRect(0,0,W,H);}
  x.restore();}
export function radialBurst(x,cx,cy,rad,seed,col='#fff'){const r=rng(seed);x.save();x.fillStyle=col;x.beginPath();const n=28;for(let i=0;i<=n*2;i++){const a=i/(n*2)*Math.PI*2,rr=i%2?rad*0.3:rad*(0.6+r()*0.6);x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.fill();x.restore();}
export function ring2d(x,cx,cy,r,w,a,col='255,255,255'){if(a<=0)return;x.save();x.strokeStyle=`rgba(${col},${a})`;x.lineWidth=w;x.beginPath();x.ellipse(cx,cy,r,r*0.55,0,0,7);x.stroke();x.restore();}
export function smear(x,x0,y0,x1,y1,w,a){if(a<=0)return;const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(255,250,235,${a})`);x.save();x.strokeStyle=g;x.lineCap='round';x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.restore();}
export function grade(x,top,bot,mode,a){if(a<=0)return;x.save();x.globalCompositeOperation=mode;x.globalAlpha=a;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();}
export function vignette(x,a){const g=x.createRadialGradient(W/2,H*0.48,H*0.28,W/2,H*0.5,H*0.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);x.fillStyle=g;x.fillRect(0,0,W,H);}
const grainC=document.createElement('canvas');grainC.width=256;grainC.height=256;const gx=grainC.getContext('2d');
export function grain(x,f,a){const r=rng(f*7+1);const id=gx.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=r()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}gx.putImageData(id,0,0);
  x.save();x.globalAlpha=a;x.globalCompositeOperation='overlay';const p=x.createPattern(grainC,'repeat');x.fillStyle=p;x.fillRect(0,0,W,H);x.restore();}
export function letterbox(x,h){if(h<=0)return;x.fillStyle='#000';x.fillRect(0,0,W,h);x.fillRect(0,H-h,W,h);}
// captions: two-line, white + coloured keyword, Montserrat Black, pop-in
export function caption(x,l1,l2,col,lt,dur,y=H*0.2,size=92,seed=1){
  if(lt<0||lt>dur)return;const ein=Math.min(1,lt/0.12),eout=Math.min(1,(dur-lt)/0.15);
  const s=ein<1?1.35-0.35*(1-Math.pow(1-ein,3)):1;const r=rng(seed+Math.floor(lt*30));
  const jx=lt<0.25?(r()-0.5)*14:0,jy=lt<0.25?(r()-0.5)*14:0;
  x.save();x.globalAlpha=Math.max(0,Math.min(ein*1.5,eout));x.translate(W/2+jx,y+jy);x.scale(s,s);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  const draw=(t,yy,fs,fill)=>{if(!t)return;x.font=`${fs}px Mont`;let w=x.measureText(t).width;const sc=Math.min(1,980/w);x.save();x.scale(sc,sc);x.lineWidth=fs*0.2;x.strokeStyle='#120a0e';x.strokeText(t,0,yy/sc);x.fillStyle=fill;x.fillText(t,0,yy/sc);x.restore();};
  draw(l1,l2?-size*0.58:0,size,'#ffffff');draw(l2,size*0.62,size*1.12,col);
  x.restore();}
export function subtitle(x,who,text,lt,dur,col){if(lt<0||lt>dur)return;const a=Math.min(1,lt/0.08,(dur-lt)/0.12);x.save();x.globalAlpha=a;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  x.font='64px Mont';const w=x.measureText(text).width;x.fillStyle='rgba(10,6,10,0.55)';const bw=Math.min(1040,w+80);x.fillRect(W/2-bw/2,H*0.78-60,bw,120);
  x.lineWidth=12;x.strokeStyle='#120a0e';x.strokeText(text,W/2,H*0.78,1000);x.fillStyle='#fff';x.fillText(text,W/2,H*0.78,1000);
  if(who){x.font='40px Mont';x.fillStyle=col;x.fillText(who,W/2,H*0.78-88);}x.restore();}
export function vsCard(x,lt,dur){if(lt<0||lt>dur)return;const e=Math.min(1,lt/0.15);x.save();
  x.fillStyle=`rgba(10,6,10,${0.55*e})`;x.fillRect(0,0,W,H);
  x.translate(W/2,H/2);x.rotate(-0.12);x.fillStyle='#ffd23a';x.fillRect(-W,-150*e,W*2,300*e);x.fillStyle='#d21f1a';x.fillRect(-W,-150*e,W*2,18);x.fillRect(-W,150*e-18,W*2,18);
  x.textAlign='center';x.textBaseline='middle';x.font='118px Mont';x.lineWidth=20;x.strokeStyle='#120a0e';x.lineJoin='round';
  const off=(1-e)*700;x.strokeText('SAITAMA',-off,-58);x.fillStyle='#fff';x.fillText('SAITAMA',-off,-58);x.strokeText('SAITAMA',off,72);x.fillStyle='#fff';x.fillText('SAITAMA',off,72);
  x.font='150px Mont';x.strokeText('VS',0,8);x.fillStyle='#d21f1a';x.fillText('VS',0,8);x.restore();}
