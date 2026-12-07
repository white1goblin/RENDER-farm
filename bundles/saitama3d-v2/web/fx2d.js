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
  if(mode===1)x.filter='grayscale(1) brightness(0.8) contrast(5) invert(1)';else x.filter='grayscale(1) brightness(0.78) contrast(5)';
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
// ===== v2 anime-graphic text =====
function halftone(x,x0,y0,w,h,col,step=18,maxR=6,dir=1){x.save();x.fillStyle=col;for(let yy=0;yy<h;yy+=step)for(let xx=0;xx<w;xx+=step){const u=dir>0?xx/w:1-xx/w;const r=maxR*u;if(r<0.5)continue;x.beginPath();x.arc(x0+xx+(yy/step%2)*step/2,y0+yy,r,0,7);x.fill();}x.restore();}
function inkText(x,t,cx,cy,font,fill,stroke2,lw,skew=-0.18){x.save();x.translate(cx,cy);x.transform(1,0,skew,1,0,0);x.font=font;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  // drop shadow
  x.fillStyle='rgba(0,0,0,0.85)';x.strokeStyle='rgba(0,0,0,0.85)';x.lineWidth=lw*2.2;x.strokeText(t,lw*0.9,lw*1.1);
  if(stroke2){x.strokeStyle=stroke2;x.lineWidth=lw*2.0;x.strokeText(t,0,0);}
  x.strokeStyle='#0d070b';x.lineWidth=lw;x.strokeText(t,0,0);
  if(Array.isArray(fill)){const m=x.measureText(t);const hh=(m.actualBoundingBoxAscent||60);const g=x.createLinearGradient(0,-hh,0,hh*0.6);fill.forEach((c,i)=>g.addColorStop(i/(fill.length-1),c));x.fillStyle=g;}else x.fillStyle=fill;
  x.fillText(t,0,0);
  // gloss stripe
  x.globalCompositeOperation='source-atop';x.restore();}
export function animeCaption(x,l1,l2,col,lt,dur,y=H*0.2,size=130,seed=1,jp){
  if(lt<0||lt>dur)return;const ein=Math.min(1,lt/0.14),eout=Math.min(1,(dur-lt)/0.16);
  const ov=ein<1?1.6-0.6*(1-Math.pow(1-ein,3))+Math.sin(ein*9)*0.06*(1-ein):1;const r=rng(seed+Math.floor(lt*24));
  const jx=lt<0.3?(r()-0.5)*18:0,jy=lt<0.3?(r()-0.5)*18:0;
  x.save();x.globalAlpha=Math.max(0,Math.min(1,eout));
  // slash band behind
  const bw=Math.min(1,lt/0.1)*W*1.3;x.save();x.translate(W/2,y);x.rotate(-0.09);x.fillStyle='rgba(12,6,10,0.78)';x.beginPath();x.moveTo(-bw/2,-size*1.05);x.lineTo(bw/2,-size*0.85);x.lineTo(bw/2-40,size*1.05);x.lineTo(-bw/2-40,size*0.9);x.fill();
  halftone(x,-W*0.65,-size,W*1.3,size*2,col,20,5.5,1);x.fillStyle=col;x.fillRect(-bw/2,size*0.92,bw,12);x.restore();
  if(jp){x.save();x.globalAlpha*=0.35;x.font=`${size*1.5}px Dela`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.translate(W/2+lt*40,y);x.rotate(-0.09);x.fillText(jp,0,0,W*1.1);x.restore();}
  x.translate(W/2+jx,y+jy);x.rotate(-0.09);x.scale(ov,ov);
  const fit=(t,fs,font)=>{x.font=`${fs}px ${font}`;const w=x.measureText(t).width;return Math.min(fs,fs*960/Math.max(1,w));};
  if(l1){const fs=fit(l1,size*0.72,'Bang');inkText(x,l1,0,l2?-size*0.52:0,`${fs}px Bang`,['#ffffff','#e8e8f0'],null,fs*0.16);}
  if(l2){const fs=fit(l2,size*1.05,'Bang');inkText(x,l2,0,l1?size*0.42:0,`${fs}px Bang`,['#ffffff',col,col],'#ffffff',fs*0.14);}
  x.restore();}
export function animeSub(x,who,jp,en,lt,dur,col){if(lt<0||lt>dur)return;const a=Math.min(1,lt/0.08,(dur-lt)/0.14);const pop=lt<0.12?1.12-0.12*lt/0.12:1;x.save();x.globalAlpha=a;
  const y=H*0.785;x.translate(W/2,y);x.scale(pop,pop);
  // panel
  x.save();x.transform(1,0,-0.12,1,0,0);x.fillStyle='rgba(8,5,10,0.72)';x.fillRect(-470,-78,940,190);x.fillStyle=col;x.fillRect(-470,-78,14,190);x.restore();
  // speaker tag
  if(who){x.save();x.translate(-400,-110);x.transform(1,0,-0.2,1,0,0);x.fillStyle=col;x.fillRect(-10,-30,260,58);x.font='44px Bang';x.textAlign='left';x.textBaseline='middle';x.fillStyle='#0d070b';x.fillText(who,8,2);x.restore();}
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  if(jp){x.font='40px Dela';x.lineWidth=8;x.strokeStyle='#0d070b';x.strokeText(jp,0,-30,900);x.fillStyle=col;x.fillText(jp,0,-30,900);}
  x.font='68px Bang';x.lineWidth=12;x.strokeStyle='#0d070b';x.strokeText(en,0,40,900);x.fillStyle='#ffffff';x.fillText(en,0,40,900);
  x.restore();}
export function sfxText(x,t,cx,cy,lt,dur,col,rot=-0.15,size=220,seed=3){if(lt<0||lt>dur)return;const r=rng(seed+Math.floor(lt*30));const e=Math.min(1,lt/0.06);const s=(e<1?0.4+0.8*e:1.2-0.2*Math.min(1,(lt-0.06)/0.2))*(1+lt*0.15);
  const a=Math.min(1,(dur-lt)/0.18);x.save();x.globalAlpha=a;x.translate(cx+(r()-0.5)*14,cy+(r()-0.5)*14);x.rotate(rot);x.scale(s,s);
  x.font=`${size}px Dela`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*0.2;x.strokeStyle='#ffffff';x.strokeText(t,0,0);x.lineWidth=size*0.1;x.strokeStyle='#0d070b';x.strokeText(t,0,0);
  const g=x.createLinearGradient(0,-size*0.5,0,size*0.5);g.addColorStop(0,'#fff6c0');g.addColorStop(0.45,col);g.addColorStop(1,'#7a0a06');x.fillStyle=g;x.fillText(t,0,0);x.restore();}
export function vsCard2(x,lt,dur){if(lt<0||lt>dur)return;const e=1-Math.pow(1-Math.min(1,lt/0.18),3);const out=Math.min(1,(dur-lt)/0.12);x.save();x.globalAlpha=out;
  // split panels
  x.save();x.beginPath();x.moveTo(0,0);x.lineTo(W*0.5+240,0);x.lineTo(W*0.5-240,H);x.lineTo(0,H);x.closePath();x.clip();x.translate(-(1-e)*W,0);
  const g1=x.createLinearGradient(0,0,W,H);g1.addColorStop(0,'rgba(255,170,40,0.92)');g1.addColorStop(1,'rgba(200,40,10,0.92)');x.fillStyle=g1;x.fillRect(0,0,W,H);halftone(x,0,0,W,H,'rgba(120,10,0,0.55)',22,7,-1);x.restore();
  x.save();x.beginPath();x.moveTo(W*0.5+240,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(W*0.5-240,H);x.closePath();x.clip();x.translate((1-e)*W,0);
  const g2=x.createLinearGradient(W,0,0,H);g2.addColorStop(0,'rgba(80,200,255,0.92)');g2.addColorStop(1,'rgba(20,40,160,0.92)');x.fillStyle=g2;x.fillRect(0,0,W,H);halftone(x,0,0,W,H,'rgba(0,20,90,0.55)',22,7,1);x.restore();
  // seam lightning
  x.strokeStyle='#fff';x.lineWidth=14;x.beginPath();const r=rng(5+Math.floor(lt*20));x.moveTo(W*0.5+240,0);for(let i=1;i<=10;i++){x.lineTo(W*0.5+240-480*i/10+(r()-0.5)*60,H*i/10);}x.stroke();
  inkText(x,'SAITAMA',W*0.36-(1-e)*600,H*0.36,'200px Bang',['#ffffff','#ffe08a'],null,30);
  inkText(x,'SAITAMA',W*0.64+(1-e)*600,H*0.64,'200px Bang',['#ffffff','#bfeaff'],null,30);
  const vs=e<1?2.4-1.4*e:1+Math.sin(lt*30)*0.03;x.save();x.translate(W/2,H/2);x.scale(vs,vs);inkText(x,'VS',0,0,'260px Bang',['#fff3a0','#ff3b1a','#8a0a05'],'#ffffff',34,-0.2);x.restore();
  x.save();x.font='70px Dela';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#0d070b';x.lineWidth=12;x.strokeText('サイタマ 対 サイタマ',W/2,H*0.8);x.fillText('サイタマ 対 サイタマ',W/2,H*0.8);x.restore();
  x.restore();}
