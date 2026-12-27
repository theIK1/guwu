'use strict';
const tau=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function gradient(g,...stops){
 stops.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(stops.length-1),v));return g
}
function circle(x,y,r){let p=new Path2D();p.arc(x,y,r,0,tau);return p}
function box(x,y,w,h,r){
 const p=new Path2D(); r=Math.min(w/2,h/2,r);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();return p
}
function paint(g,p,fill,stroke,w=1){if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
function star(g,x,y,r,color,points=4){
 let p=new Path2D();
 for(let i=0;i<points*2;i++){
  let a=i*Math.PI/points-Math.PI/2,d=i%2?(points===4?.27:.52)*r:r;
  p.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
 }
 p.closePath();paint(g,p,color)
}
function shade(g,n,dx=10,dy=24,rgba='#301d553f'){
 const s=g.getTransform().a,b=g.getTransform().b, k=Math.hypot(s,b);
 g.shadowColor=rgba;g.shadowBlur=n*k;g.shadowOffsetX=dx*k;g.shadowOffsetY=dy*k
}
const scenes=[['#e4defb','#faf6ff','#dbcdf6'],['#f5d5d4','#fff5ed','#f2cfd2'],['#bee2ec','#effef9','#c5dfef'],['#dbc9b4','#fff6e4','#ead7bf'],['#292845','#514d75','#242239'],['#fff','#fff','#fff'],['#e4d2c0','#fff6eb','#bda391']];
const photos=[];
function backdrop(g,scene,w,h,kind){
 let x=(1000-w)/2,y=(1000-h)/2;
 if(scene===6&&photos.length){
  let pic=photos[kind===1?1:0],L=Math.max(w,h);
  g.drawImage(pic,(1000-L)/2,(1000-L)/2,L,L);return
 }
 g.fillStyle=gradient(g.createLinearGradient(x,y,x+w,y+h),...scenes[scene]);g.fillRect(x,y,w,h);
 if(scene===5)return;
 let rand=random(748);
 g.save();
 if(scene===3){
  for(let i=0;i<220;i++){let z=y+h*rand();g.fillStyle='rgba(144,89,46,'+rand()*.055+')';g.fillRect(x,z,w,rand()*5)}
 }else{
  for(let i=0;i<26;i++)for(let j=0;j<30;j++)paint(g,circle((i-12)*50+500,(j-14)*50+500,2.6),'#ffffff80')
 }
 g.fillStyle=gradient(g.createLinearGradient(125,0,785,930),'#65508910',[.18,'#6e60a509'],[.22,'#ffffff60'],[.41,'#ffffff40'],[.46,'#624d8c0d'],[.51,'#644b9714'],[.56,'#ffffff35'],[.83,'#fff0'],[1,'#45338712']);
 g.fillRect(x,y,w,h);
 if(scene!==3){
 for(let [a,b,r,t] of [[95,321,24,.31],[847,156,32,.14],[905,246,12,.13],[130,748,30,.29],[887,738,26,-.17],[66,701,10,0],[940,689,11,0],[172,177,14,.3]]){
  g.save();g.translate(a,b);g.rotate(t);star(g,0,0,r,'#ffffffea');g.restore()
 }
 for(let i=0;i<17;i++){
  let a=rand()*tau,r=415+rand()*76;
  paint(g,circle(500+Math.cos(a)*r,500+Math.sin(a)*r,rand()*5+2),i%2?'#ffffffcd':'#ffc379b5')
 }}
 g.restore()
}
function foil(g,s,w,h){
 const composite=g.globalCompositeOperation;
 if(s.finish==='哑膜'||s.finish==='磨砂'){
  g.fillStyle='#fff1';g.fillRect(-w/2,-h/2,w,h);return
 }
 g.save();g.rotate((s.light-45)*Math.PI/180);
 const glitter=s.finish==='细闪',laser=s.finish==='镭射星光';
 if(laser||glitter){
 let rand=random(32);g.globalCompositeOperation='screen';
 let colors=['#ff8cbb','#fede74','#68ffd4','#74cfff','#da98ff','#ff946b'];
 if(laser){
  g.globalAlpha=.22;g.fillStyle=gradient(g.createLinearGradient(-400,-190,300,275),...colors,...colors);g.fillRect(-700,-700,1400,1400)
 }
 for(let i=0;i<(glitter?7000:145);i++){
  let x=rand()*1100-550,y=rand()*1100-550;
  g.globalAlpha=rand()*(glitter?.76:.54);
  const col=colors[Math.floor(rand()*6)];
  if(glitter){g.fillStyle=col;let r=1+rand()*4;g.fillRect(x,y,r,r)}
  else star(g,x,y,4+rand()*18,col,i%3?5:4)
 }
 for(let i=0;i<23;i++)star(g,rand()*850-425,rand()*850-425,2+rand()*13,'#fff');
 g.globalAlpha=1;g.globalCompositeOperation=composite;
 }
 g.fillStyle=gradient(g.createLinearGradient(-345,-310,345,310),'#ffffff07',[.13,'#fff6'],[.24,'#ffffff12'],[.29,'#ffffff43'],[.295,'#ffffff0c'],[.66,'#fff0'],[.8,'#ffffff28'],[.91,'#fff0'],[1,'#ffffff30']);
 g.fillRect(-720,-720,1440,1440);g.restore()
}
function art(g,im,s,w,h,fill){
 const k=(fill?Math.max:Math.min)(w/im.width,h/im.height)*s.zoom/100;
 g.save();g.translate(s.x*w,s.y*h);g.rotate(s.rot*Math.PI/180);g.scale(s.flip?-1:1,1);
 g.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);g.restore()
}
function backing(g,s,w,h){
 let x=-w/2,y=-h/2;
 g.fillStyle=s.paper;g.fillRect(x,y,w,h);
 if(!s.pattern)return;
 g.fillStyle=gradient(g.createLinearGradient(0,y,0,h/2),'#fff6','#fff0','#fff3');g.fillRect(x,y,w,h);
 g.save();g.rotate(-.4);g.fillStyle='#ffffff35';
 for(let i=-900;i<900;i+=38)g.fillRect(i,-900,17,1800);g.restore();
 let rand=random(25);
 for(let i=0;i<65;i++)star(g,w*(rand()-.5),h*(rand()-.5),rand()*19+3,'#ffffffbd',i%3?4:5)
}
function badge(g,im,s){
 const r=364,p=circle(0,0,r);
 g.save();shade(g,43,16,42,'#2a155c50');paint(g,circle(0,10,365),'#706581');shade(g,10,5,10,'#271c5452');paint(g,circle(0,10,365),'#5d566d');g.restore();
 paint(g,circle(0,6,367),gradient(g.createLinearGradient(-360,-60,359,110),'#8c889d','#faf8ff','#bab4c2','#60596e','#eae8ef','#777482'));
 g.save();g.clip(p);backing(g,s,728,728);
 if(s.pattern){g.setLineDash([7,9]);paint(g,circle(0,0,330),null,'#fff',4);g.setLineDash([])}
 art(g,im,s,728,728,true);foil(g,s,728,728);
 g.rotate((s.light-45)*Math.PI/180);
 paint(g,p,gradient(g.createRadialGradient(-8,-10,220,0,0,365),'#0000',[.56,'#28164000'],[.83,'#2c12481e'],[.94,'#21133352'],[.978,'#180c3277'],[1,'#fff6']));
 paint(g,p,gradient(g.createLinearGradient(-120,-360,130,353),s.finish==='哑膜'?'#fff7':'#fffc',[.08,'#ffffff2f'],[.3,'#fff0'],[.91,'#0000'],[1,'#1c0a3624']));
 for(let i=0;i<3;i++){let a=new Path2D();a.arc(0,0,351-i*4,3.35+i*.11,5-i*.23);g.lineCap='round';paint(g,a,null,'#ffffff55',3+i*2)}
 if(s.finish!=='哑膜'){
 let a=new Path2D();a.ellipse(-201,-260,80,12,-.63,0,tau);paint(g,a,'#ffffffbc');
 a=new Path2D();a.arc(0,0,349,.33,1.47);paint(g,a,null,'#fff8',4)
 }
 g.restore();paint(g,p,null,'#fff9',2)
}
function card(g,im,s,board){
 const h=board?711:790,w=h*s.width/s.size,rad=board?6:s.corner*h/s.size;
 let p=box(-w/2,-h/2,w,h,rad);
 g.save();shade(g,34,16,29);paint(g,p,'#817388');g.restore();
 let gold=gradient(g.createLinearGradient(-w/2,-100,w/2,80),'#99702b','#ffe890','#b9832d','#fff7b9','#d69740','#ffe8ab');
 g.save();g.translate(2,board?11:5);paint(g,p,board?'#93702c':'#b5adbd');g.restore();
 g.save();g.clip(p);backing(g,s,w,h);art(g,im,s,w,h,true);foil(g,s,w,h);
 if(board&&s.trim!=='无框')paint(g,p,null,s.trim==='金边'?gold:'#eef1ff',2*s.edge*h/s.size);
 g.restore();paint(g,p,null,'#ffffffbb',2)
}
// Flood-fill only light pixels connected to an outer edge.
function clean(src,remove){
 const w=src.width,h=src.height,c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
 let pix=g.getImageData(0,0,w,h),d=pix.data;
 if(remove){
  let q=new Int32Array(w*h),seen=new Uint8Array(w*h),n=0;
  function add(i){
   if(seen[i])return;seen[i]=1;
   let k=i*4;
   if(!d[k+3]||Math.min(d[k],d[k+1],d[k+2])>=255-remove){d[k+3]=0;q[n++]=i}
  }
  for(let i=0;i<w;i++){add(i);add((h-1)*w+i)}
  for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}
  for(let a=0;a<n;a++){let i=q[a];if(i%w)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i+w<w*h)add(i+w)}
 }
 let x=w,y=h,r=-1,b=-1;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[4*(j*w+i)+3]>12){if(i<x)x=i;if(i>r)r=i;if(j<y)y=j;if(j>b)b=j}
 if(x>r)return null;
 const out=canvas(r-x+1,b-y+1);out.getContext('2d').putImageData(pix,-x,-y);return out
}
// Expand the opaque silhouette with a two-pass distance transform and close enclosed holes.
let cached;
function outline(im,w,h,r,attach,rect){
 let id=[w,h,r,attach,rect].join(',');
 if(cached&&cached.im===im&&cached.id===id)return cached.m;
 const z=1.4,N=1400,c=canvas(N),g=c.getContext('2d',{willReadFrequently:true});
 g.setTransform(z,0,0,z,N/2,N/2);
 if(rect)paint(g,box(-w/2,-h/2,w,h,16),'#fff');else g.drawImage(im,-w/2,-h/2,w,h);
 if(attach===1)paint(g,box(-57,h/2-90,114,93,8),'#fff');
 if(attach===2)paint(g,box(-19,-h/2-32,38,Math.min(35+h,157),17),'#fff');
 let pix=g.getImageData(0,0,N,N),d=pix.data,D=new Uint16Array(N*N);D.fill(32000);
 for(let i=N+1;i<N*N-N-1;i++){
  D[i]=d[4*i+3]>65?0:Math.min(32000,D[i-1]+10,D[i-N]+10,D[i-N-1]+14,D[i-N+1]+14)
 }
 const limit=r*z*10;
 for(let i=N*N-N-2;i>=N+1;i--)D[i]=Math.min(D[i],D[i+1]+10,D[i+N]+10,D[i+N-1]+14,D[i+N+1]+14);
 let q=new Int32Array(D.length),n=0;
 function add(i){if(D[i]!==65535&&D[i]>limit){q[n++]=i;D[i]=65535}}
 add(0);
 for(let k=0;k<n;k++){let i=q[k];if(i%N)add(i-1);if(i%N<N-1)add(i+1);if(i>N-1)add(i-N);if(i+N<N*N)add(i+N)}
 for(let i=0;i<D.length;i++){let k=4*i;d[k]=d[k+1]=d[k+2]=255;d[k+3]=D[i]===65535?0:255}
 g.putImageData(pix,0,0);cached={im,id,m:c};return c
}
function ring(g,x,y,r,t,gold){
 let c=gold?['#90521b','#ffe798','#a86a17','#fff2b1','#a27634']:['#534d62','#ffffff','#777185','#ffffff','#8e879d'];
 let p=circle(x,y,r);paint(g,p,null,'#49425a',t+2);
 paint(g,p,null,gradient(g.createLinearGradient(x-r,y-r,x+r,y+r),...c),t);
 paint(g,circle(x,y,r-t*.24),null,'#ffffff9a',1.8)
}
function base(g,y,w,s){
 let rect=s.base==='方形',t=s.base==='星空';
 function path(d){let p=new Path2D();if(rect)return box(-w/2,y-58+d,w,116,23);p.ellipse(0,y+d,w/2,70,0,0,tau);return p}
 let side=gradient(g.createLinearGradient(-w/2,0,w/2,0),'#817fa8','#daebff','#a6a5bf','#fff','#8986ac','#f7ffff','#9394b6');
 g.save();shade(g,23,12,22);paint(g,path(17),side,'#847e98',2);g.restore();
 g.save();g.translate(0,y);
 let color=tint(g,s,'pedestal',w,120,t?gradient(g.createLinearGradient(-w/2,0,w/2,0),'#9780ec','#dfbeff','#8badff'):'#ecf6ffbc');
 g.restore();if(s.pedestal==='渐变'){let a=s.pedestalDir*Math.PI/180,x=w/2*Math.cos(a),dy=60*Math.sin(a),al=Math.round(2.55*s.pedestalStrength).toString(16).padStart(2,'0');color=gradient(g.createLinearGradient(-x,y-dy,x,y+dy),s.pedestalA+al,s.pedestalB+al)}
 paint(g,path(0),color,'#fff',4);
 paint(g,path(3),null,'#94a3c88f',2);
 if(t)for(let i=0;i<13;i++)star(g,Math.sin(i*2.2)*w*.41,y+Math.cos(i*2.2)*48,i%2?6:12,'#fff');
 paint(g,box(-69,y-9,138,19,6),'#66678b85','#fff',2)
}
function acrylic(g,im,s,kind){
 const stand=kind===1,key=kind===2,sticker=kind===4;
 let H=stand?685:key?535:721;
 let [w,h,r]=measure(s,kind,im),mask=shapeAsset(s,kind,im);
 let m=outline(mask,w,h,r,stand?1:key?2:0,false);
 let top=key?78:stand?-47:0;
 const sw=1000;
 g.save();g.translate(0,top);
 if(s.side==='背面')g.scale(-1,1);
 if(stand)base(g,h/2+r+4,Math.max(350,w*.8),s);
 let c=canvas(1500),a=c.getContext('2d');a.setTransform(1.5,0,0,1.5,750,750);
 function stamp(ctx,x=0,y=0){ctx.drawImage(m,x-500,y-500,sw,sw)}
 let depth=sticker?3:Math.max(5,s.thick*H/s.size*.55);
 a.save();stamp(a);a.globalCompositeOperation='source-in';
 a.fillStyle=gradient(a.createLinearGradient(-w/2,-h/2,w/2,h/2),'#6a7497','#f0ffff','#9798b4','#e0f4ff','#777699','#caf0ff');a.fillRect(-500,-500,1000,1000);a.restore();
 if(!sticker){
  a.save();a.globalCompositeOperation='destination-out';stamp(a,-depth*.4,-depth);a.restore()
 }
 g.save();if(!stand)shade(g,sticker?11:24,9,sticker?13:22);
 g.drawImage(c,-500+depth*.4,-500+depth,1000,1000);g.restore();
 if(!sticker&&depth>10){g.save();g.globalAlpha=.38;g.drawImage(c,-500+depth*.24,-500+depth*.6,1000,1000);g.restore()}
 a.clearRect(-500,-500,1000,1000);stamp(a);
 a.globalCompositeOperation='source-in';
 a.fillStyle=sticker?s.paper:tint(a,s,'tone',w,h,gradient(a.createLinearGradient(-220,-200,290,270),'#ffffff8c','#a0b2da63','#ffffff76','#7f97b840','#fafaff99'));
 a.fillRect(-500,-500,1000,1000);a.globalCompositeOperation='source-atop';
 if(!sticker){
  a.save();a.globalCompositeOperation='source-over';a.globalAlpha=s.tone==='透明'?.27:.05;stamp(a,0,0);a.restore();
 }
 printAcrylic(a,mask,im,s,kind,w,h);
 a.globalCompositeOperation='destination-in';stamp(a);a.globalCompositeOperation='source-atop';foil(a,s,w,h);
 if(s.coat==='磨砂'){a.fillStyle='#ffffff4d';a.fillRect(-500,-500,1000,1000)}
 if(s.coat==='滴胶'){a.fillStyle=gradient(a.createLinearGradient(-w*.3,-h*.46,w*.32,h*.5),'#ffffffcb',[.18,'#ffffff15'],[.66,'#fff0'],[.93,'#ffffff6a'],[1,'#fff2']);a.fillRect(-500,-500,1000,1000)}
 a.globalCompositeOperation='destination-in';stamp(a);
 g.drawImage(c,-500,-500,1000,1000);c.width=1;
 if(key){
  let y=-h/2-10;paint(g,circle(0,y,13),'#9789b9','#fff',4);
  let gold=s.ring==='金色';g.save();shade(g,9,4,8);
  ring(g,0,y-111,64,15,gold);g.restore();ring(g,0,y-111,58,5,gold);ring(g,0,y-21,27,10,gold)
 }
 g.restore()
}
function draw(c,im,s,kind,transparent=false,guide=false){
 const g=c.getContext('2d');g.save();g.clearRect(0,0,c.width,c.height);
 let k=Math.min(c.width,c.height)/1000;
 g.translate(c.width/2,c.height/2);g.scale(k,k);g.translate(-500,-500);
 if(!transparent)backdrop(g,s.scene,c.width/k,c.height/k,kind);
 g.translate(500,500);g.rotate(s.angle*Math.PI/180);
 const theta=Math.abs(s.angle)*Math.PI/180,cos=Math.cos(theta),sin=Math.sin(theta);
 const W=kind===0&&outside(s,kind)?750:kind===3?790*s.width/s.size:kind===5?711*s.width/s.size:kind===1?775:kind===2?825:kind===4?755:0;
 const H=[750,780,822,790,755,711][kind];
 const fit=W?Math.min(1,940/Math.max(W*cos+H*sin,H*cos+W*sin)):1;
 g.scale(fit,fit);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(fixed(kind)&&outside(s,kind)){specialFlat(g,im,s,kind,guide);g.restore();return}
 if(kind===0)badge(g,im,s);else if(kind===3||kind===5)card(g,im,s,kind===5);else acrylic(g,im,s,kind);
 if(guide&&(kind===0||kind===3||kind===5)){
  let h=kind===0?728:kind===3?790:711,w=kind===0?h:h*s.width/s.size;
  let gap=h*s.safe/s.size;
  let p=kind===0?circle(0,0,h/2-gap):box(-w/2+gap,-h/2+gap,w-2*gap,h-2*gap,6);
  g.setLineDash([14,8]);paint(g,p,null,'#fff',6);paint(g,p,null,'#ec3586',3)
 }
 g.restore()
}
