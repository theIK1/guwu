'use strict';
// Artwork and cutting templates have independent pixel sources.
let layers={},textures={},editor=null;
const two=i=>i===1||i===2;
const originalShape=['圆形','随图轮廓','随图轮廓','标准卡','随图轮廓','标准色纸'];
const placement=()=>({x:0,y:0,rot:0,zoom:100,flip:false});
function more(i){
 return {shape:originalShape[i],side:'正面',print:'单面',reverse:placement(),tone:'透明',toneA:'#c2abff',toneB:'#80e4f2',toneDir:45,toneStrength:90,
 pedestal:'透明',pedestalA:'#ffadd2',pedestalB:'#a693ff',pedestalDir:0,pedestalStrength:95,coat:'标准',oval:'竖向',fillMode:'适应'}
}
function otherSide(s){return s.side==='背面'&&s.print==='双面异图'}
function pos(s){return otherSide(s)?s.reverse:s}
function outside(s,i){return s.shape!==originalShape[i]}
function shapeAsset(s,i,im){
 if(s.shape==='自定义')return textures['mask'+i]||im;
 if(s.shape==='随图轮廓')return im;
 const ratio=s.shape==='椭圆'?(s.oval==='横向'?1.4:.72):s.shape==='心形'?1.10:s.shape==='苹果'?.94:s.shape==='圆角方形'?1:s.shape==='圆形'?1:s.shape==='星形'?1.04:1;
 return preset(s.shape,ratio)
}
const shapeCache={};
function preset(name,ratio){
 const key=name+ratio;if(shapeCache[key])return shapeCache[key];
 let w=Math.round(850*Math.min(1,ratio)),h=Math.round(850/Math.max(1,ratio));
 let c=canvas(w,h),g=c.getContext('2d');g.scale(w/100,h/100);
 let p=new Path2D();
 if(name==='圆形'||name==='椭圆')p.ellipse(50,50,50,50,0,0,tau);
 else if(name==='心形')p=new Path2D('M50 99 C45 96 0 65 0 33 C0 -2 31 -12 50 16 C69 -12 100 -2 100 33 C100 65 55 96 50 99Z');
 else if(name==='苹果')p=new Path2D('M49 25 C48 15 44 9 38 6 L44 2 Q53 9 53 24 Q62 4 84 1 Q84 17 59 23 C84 14 100 28 100 51 C100 74 83 100 67 100 C58 100 57 96 50 96 C43 96 42 100 32 100 C16 100 0 73 0 49 C0 27 17 11 49 25Z');
 else if(name==='星形')p=new Path2D('M45 4Q50 -4 55 4L67 31L95 35Q104 36 97 44L76 64L81 93Q82 103 73 98L50 85L26 98Q17 103 19 93L24 64L3 44Q-4 36 5 35L33 31Z');
 else p=box(0,0,100,100,9);
 paint(g,p,'white');shapeCache[key]=c;return c
}
function tint(g,s,k,w,h,def){
 let v=s[k];if(v==='透明')return def;
 let a=s[k+'Dir']*Math.PI/180,x=Math.cos(a)*w/2,y=Math.sin(a)*h/2;
 const alpha=Math.round(s[k+'Strength']*2.55).toString(16).padStart(2,'0');
 let u=s[k+'A']+alpha,b=s[k+'B']+alpha;
 return v==='纯色'?u:gradient(g.createLinearGradient(-x,-y,x,y),u,b)
}
function measure(s,i,im){
 if(fixed(i)){
  if(i===0&&outside(s,i)){
   let m=shapeAsset(s,i,im),k=750/Math.max(m.width,m.height);return [m.width*k,m.height*k]
  }
  let h=i===0?728:i===3?790:711;return [i===0?h:h*s.width/s.size,h]
 }
 let m=shapeAsset(s,i,im),H=i===1?685:i===2?535:721,r=clamp(H*s.edge/s.size,5,68);
 let k=Math.min((H-2*r)/m.height,((i===1?710:725)-2*r)/m.width);
 return [m.width*k,m.height*k,r]
}
function onShape(a,mask,im,s,w,h,cover,backward=false){
 a.save();a.beginPath();a.rect(-w/2,-h/2,w,h);a.clip();
 if(backward)a.scale(-1,1);
 art(a,im,s,w,h,cover);
 a.restore();
 a.globalCompositeOperation='destination-in';a.drawImage(mask,-w/2,-h/2,w,h);
 a.globalCompositeOperation='source-over'
}
function specialFlat(g,im,s,i,guide){
 let mask=shapeAsset(s,i,im),[w,h]=measure(s,i,im);
 const badge=i===0,k=2,layer=canvas(1800),a=layer.getContext('2d');a.setTransform(k,0,0,k,900,900);
 a.drawImage(mask,-w/2,-h/2,w,h);a.globalCompositeOperation='source-in';
 a.fillStyle=gradient(a.createLinearGradient(-w/2,20,w/2,-15),'#9891a9','#fbf9ff','#858296','#ece9ff','#88859d');
 a.fillRect(-450,-450,900,900);
 g.save();shade(g,badge?30:22,12,badge?27:19);g.drawImage(layer,-447,-450+(badge?12:5),900,900);g.restore();
 for(let j=badge?8:3;j>0;j-=3)g.drawImage(layer,-450+j*.2,-450+j,900,900);
 a.globalCompositeOperation='source-over';a.clearRect(-450,-450,900,900);
 a.save();a.beginPath();a.rect(-w/2,-h/2,w,h);a.clip();backing(a,s,w,h);a.restore();
 onShape(a,mask,im,s,w,h,s.fillMode==='铺满');
 a.globalCompositeOperation='source-atop';foil(a,s,w,h);
 a.globalCompositeOperation='destination-in';a.drawImage(mask,-w/2,-h/2,w,h);
 if(badge||guide){
  // Light and dark bevels follow the silhouette, including user-imported shapes.
  for(let [dx,dy,col] of (badge?[[5,10,'#ffffffe0'],[-6,-12,'#19113564'],[-2,-4,'#fff9']]:[]).concat(guide?[[0,0,'#f23891b0']]:[])){
   const rim=canvas(1350),b=rim.getContext('2d');b.setTransform(1.5,0,0,1.5,675,675);
   b.drawImage(mask,-w/2,-h/2,w,h);b.globalCompositeOperation='source-in';b.fillStyle=col;b.fillRect(-450,-450,900,900);b.globalCompositeOperation='destination-out';
   let d=dx===0?Math.min(w,h)*s.safe/s.size:0;
   b.drawImage(mask,-w/2+dx+d,-h/2+dy+d,w-2*d,h-2*d);
   a.globalCompositeOperation='source-atop';a.drawImage(rim,-450,-450,900,900);rim.width=1
  }
 }
 g.drawImage(layer,-450,-450,900,900);layer.width=1
}
function printAcrylic(a,m,im,s,i,w,h){
 let img=otherSide(s)?textures['back'+i]||im:im,rev=otherSide(s);
 let l=canvas(1500),b=l.getContext('2d');b.setTransform(1.5,0,0,1.5,750,750);
 onShape(b,m,img,pos(s),w,h,s.fillMode==='铺满',rev);
 a.save();a.globalCompositeOperation='source-over';
 if(s.side==='背面'&&s.print==='单面'){
  b.globalCompositeOperation='source-atop';b.fillStyle='rgba(248,247,250,'+s.ink/100+')';b.fillRect(-500,-500,1000,1000)
 }
 a.globalAlpha=i===4?1:s.ink/100*.52+.48;
 a.drawImage(l,-500,-500,1000,1000);a.restore();l.width=1
}
function pairImage(n){
 let c=canvas(n),g=c.getContext('2d'),tile=canvas(Math.round(n*.49)),s=now();
 g.scale(n/1000,n/1000);g.fillStyle='#f6f3ff';g.fillRect(0,0,1000,1000);
 g.fillStyle='#2c2546';g.font='bold 44px sans-serif';g.fillText(long[kind],40,125);
 g.fillStyle='#74628c';g.font='25px sans-serif';g.fillText(dim(kind,s)+' mm  /  '+s.print+'  /  '+s.shape+'  /  '+s.thick+' mm 板',40,178);
 ['正面','背面'].forEach((side,j)=>{
  let x=25+485*j;draw(tile,im,{...s,side},kind);
  g.save();g.clip(box(x,242,463,463,28));g.drawImage(tile,x,242,463,463);g.restore();
  g.fillStyle='#38304f';g.textAlign='center';g.font='bold 30px sans-serif';g.fillText(side,x+231,770)
 });
 g.textAlign='left';g.fillStyle='#776690';g.font='23px sans-serif';g.fillText('白墨 '+s.ink+'%  ·  '+s.finish+'  ·  '+s.coat+'  ·  '+s.tone+'底',40,920);
 return c
}
function tonePanel(k,title){
 const s=now(),c=s[k];
 let html=line(title)+chips(k,['透明','纯色','渐变']);
 if(c==='透明')return html;
 html+='<div class="shadeLine" style="background:'+(c==='纯色'?s[k+'A']:'linear-gradient('+(s[k+'Dir']+90)+'deg,'+s[k+'A']+','+s[k+'B']+')')+'">';
 for(let j of (c==='纯色'?['A']:['A','B']))html+='<button class="picker" data-swatch="'+k+j+'"><i style="background:'+s[k+j]+'"></i>'+(c==='纯色'?'换色':j==='A'?'起点':'终点')+'</button>';
 html+='</div>';
 return html+(c==='渐变'?slider(k+'Dir','渐变方向',0,360,'°'):'')+slider(k+'Strength','底色浓度',10,100,'%')
}
function selectColor(key){
 const options=['#ffadd2','#f48686','#ffaf74','#ffe897','#afe9ae','#80e4f2','#89bbff','#c2abff','#a693ff','#b258d3','#ffffff','#252139'];
 let v=now()[key];
 show('选择底色','<div id="colorDemo" style="height:80px;border-radius:16px;background:'+v+'"></div>'+line('常用颜色')+'<div id="swatches">'+options.map(c=>'<button class="color" aria-label="'+c+'" data-color="'+c+'" style="background:'+c+'"></button>').join('')+'</div>'+line('自定义颜色','十六进制')+'<input id="hex" type="text" spellcheck="false" maxlength="7" value="'+v+'">'+['红','绿','蓝'].map((n,j)=>'<div class="cutRange"><span>'+n+'</span><input aria-label="'+n+'" type="range" min="0" max="255" id="rgb'+j+'"><b id="rgbNum'+j+'"></b></div>').join('')+'<button class="main" id="applyColor">应用颜色</button>');
 const hex=$('hex'),bars=[0,1,2].map(j=>$('rgb'+j));
 function sync(value,typing=false){
  if(!/^#?[0-9a-f]{6}$/i.test(value))return false;
  v='#'+value.replace('#','');if(!typing)hex.value=v;
  $('colorDemo').style.background=v;bars.forEach((b,j)=>{b.value=parseInt(v.slice(1+j*2,3+j*2),16);$('rgbNum'+j).textContent=b.value;b.style.setProperty('--pct',b.value/2.55+'%')});return true
 }
 sync(v);hex.oninput=()=>sync(hex.value,true);
 bars.forEach(b=>b.oninput=()=>sync('#'+bars.map(r=>(+r.value).toString(16).padStart(2,'0')).join('')));
 $('swatches').onclick=e=>{if(e.target.dataset.color)sync(e.target.dataset.color)};
 $('applyColor').onclick=()=>{if(!sync(hex.value))return say('请输入六位颜色值，例如 #A693FF');update({[key]:v});closeSheet()}
}
function shapePanel(i,s){
 if(i===5)return '<div class="tip">色纸保留标准裱板外形。可在规格工艺中修改尺寸和边框。</div>'+actions([['retouch','精细抠图','edit']]);
 let items=[...new Set([originalShape[i],'圆形','椭圆','心形','圆角方形','星形','苹果'])];
 if(layers['mask'+i])items.push('自定义');
 let html=line('成品形状',s.shape)+'<div class="shapeGrid">';
 for(let name of items)html+='<button class="piece '+(name===s.shape?'chosen':'')+'" data-key="shape" data-val="'+name+'"><canvas width="76" height="64"></canvas>'+name+'</button>';
 html+='</div>';
 if(s.shape==='椭圆'&&i!==3)html+=line('椭圆方向')+chips('oval',['竖向','横向']);
 html+=actions([['shape','导入形状','image'],['retouch','精细抠图','edit']]);
 if(layers['mask'+i])html+=actions([['maskEdit','修改自定义轮廓'],['maskCopy','应用到其他款式']]);
 if(outside(s,i))html+=line('图案填充')+chips('fillMode',['适应','铺满']);
 return html+'<p class="tip">导入苹果等轮廓图作模板，原图会保留。支持透明图、浅底深色图和反色。实际能否开模请先咨询厂家。</p>'
}
function paintShapes(){
 document.querySelectorAll('.piece canvas').forEach(c=>{
  let name=c.parentNode.dataset.val,g=c.getContext('2d');
  let p=name==='标准卡'?preset('圆角方形',.67):shapeAsset({...now(),shape:name},kind,im);
  let k=Math.min(70/p.width,60/p.height);
  g.drawImage(p,38-p.width*k/2,32-p.height*k/2,p.width*k,p.height*k);
  g.globalCompositeOperation='source-in';g.fillStyle=gradient(g.createLinearGradient(0,0,65,60),'#b79afe','#694de2');g.fillRect(0,0,76,64)
 })
}
function printPanel(s,i){
 let h=line('印刷方式',s.side+'预览')+chips('print',['单面','双面同图','双面异图']);
 if(s.print==='双面异图')h+=actions([['backImg',layers['back'+i]?'更换背面图':'导入背面图','image'],['flipSide',s.side==='正面'?'看背面':'看正面','flip']]);
 h+='<div class="tip">'+(s.print==='单面'?'背面显示白墨覆盖。':s.print==='双面同图'?'模拟背面自动反转，带文字请改用双面异图。':'背面图按翻面后的阅读方向显示，可独立调整位置和大小。')+'</div>';
 return h+tonePanel('tone','亚克力板底色')+(i===1?tonePanel('pedestal','底座颜色'):'')+line('表面处理')+chips('coat',['标准','滴胶','磨砂'])
}
function setLayer(key,url,img){
 layers={...layers,[key]:url};textures={...textures,[key]:img}
}
async function loadLayers(data){
 let imgs={},values=data.layers||{};
 for(let key in values)imgs[key]=values[key]===layers[key]?textures[key]:await decode(values[key]);
 return [values,imgs]
}
function safeBack(out){return now().fillMode==='铺满'?placement():autoPlace(now(),kind,out)}
async function uploadLayer(type,file){
 const url=URL.createObjectURL(file);
 try{
  let pic=await decode(url),k=Math.min(1,(type==='shape'?1500:2100)/Math.max(pic.width,pic.height));
  let raw=canvas(Math.max(1,Math.round(pic.width*k)),Math.max(1,Math.round(pic.height*k)));raw.getContext('2d').drawImage(pic,0,0,raw.width,raw.height);
  if(type==='shape'){openEditor(raw,'mask');return}
  let out=clean(raw,0);if(!out)throw Error();
  startChange();setLayer('back'+kind,out.toDataURL(),out);
  Object.assign(now(),{side:'背面',print:'双面异图',reverse:safeBack(out)});changed();say('已导入背面图 · 拖动调整')
 }catch{say('请使用可读取的 PNG、JPEG 或 WebP 图片')}finally{URL.revokeObjectURL(url)}
}
function selectLayer(t){
 const el=$('layerFile');el.onchange=()=>{let f=el.files[0];el.value='';if(!f)return;if(f.size>35*1024*1024||/svg/i.test(f.type))return say('请选择 35 MB 以内的位图');uploadLayer(t,f)};el.click()
}
function autoPlace(s,i,img=im){
 const ratio=img.width/img.height;
 if(!outside(s,i))return placement();
 let val=s.shape;
 let zoom=val==='心形'?75:val==='苹果'?70:val==='星形'?49:val==='圆角方形'?93:val==='自定义'?68:81;
 let y=val==='心形'?.035:val==='苹果'?.095:val==='星形'?.04:val==='自定义'?.04:0;
 if(ratio>1.15)y*=.6;
 return {...placement(),zoom,y}
}
function plusAction(op,key,val){
 let s=now();
 if(key==='shape'){
  const next={...s,shape:val};
  update({shape:val,...autoPlace(next,kind),reverse:autoPlace(next,kind,textures['back'+kind]||im),fillMode:'适应'});return true
 }
 if(key==='fillMode'){update({fillMode:val,...(val==='铺满'?placement():autoPlace(s,kind)),reverse:val==='铺满'?placement():autoPlace(s,kind)});return true}
 if(key==='print'){
  if(val==='双面异图'&&!layers['back'+kind])selectLayer('back');
  else update({print:val,side:val==='双面异图'?'背面':'正面'});
  return true
 }
 switch(op){
 case 'shape':selectLayer('shape');break;
 case 'maskEdit':openEditor(textures['mask'+kind],'mask');break;
 case 'backImg':selectLayer('back');break;
 case 'flipSide':update({side:s.side==='正面'?'背面':'正面'});break;
 case 'retouch':openEditor(original,'front');break;
 case 'maskCopy':
  startChange();for(let i=0;i<5;i++){setLayer('mask'+i,layers['mask'+kind],textures['mask'+kind]);settings[i].shape='自定义'}
  changed();say('轮廓已应用至五款周边');break;
 case 'clearCut':startChange();im=clean(original,0);remove=0;dropFront();changed();break;
 default:return false
 }
 return true
}
function dropFront(){layers={...layers};textures={...textures};delete layers.front;delete textures.front}
// Edit the source-resolution alpha channel. Only changed pixel tiles are kept for history.
function openEditor(src,mode){
 const mask=mode==='mask',w=src.width,h=src.height;
 if(!w||!h)return;
 const el=document.createElement('section');el.id='cutStudio';
 el.innerHTML='<div class="cutHead"><button id="cutCancel">取消</button><strong>'+(mask?'提取形状':'精细抠图')+'</strong><button id="cutApply" class="main">应用</button></div><div class="cutArea"><canvas id="worktop"></canvas><canvas id="lens" hidden width="210" height="210"></canvas><span id="magnification"></span></div><div id="cutBar"><div class="row"><button id="cutUndo">'+icon('undo')+'</button><button id="cutRedo">'+icon('redo')+'</button><button id="cutReset">还原</button><button id="contrast">换底色</button><button id="refit">适应</button></div><div id="tools" class="choices">'+['擦除','恢复','魔棒','移动'].map((v,i)=>'<button class="chip" data-tool="'+i+'">'+v+'</button>').join('')+'</div><div class="cutRange"><span id="brushText"></span><input aria-label="画笔或容差" id="brush" type="range" min="1" max="100" value="22"><b id="brushNum"></b></div><div class="choices" id="autoCut">'+(mask?['透明通道','去白底','去黑底','反选'].map((v,i)=>'<button class="chip" data-filter="'+i+'">'+v+'</button>').join(''):'<button class="chip" data-filter="1">自动去白底</button><button class="chip" data-filter="2">去黑底</button><button class="chip" id="cutPNG">导出抠图</button>')+'</div><div id="cutTip" class="tip"></div></div>';
 document.body.appendChild(el);
 let raw=canvas(w,h),g=raw.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
 let ref=g.getImageData(0,0,w,h),originalData=ref.data;
 if(!mask&&layers.front){g.clearRect(0,0,w,h);g.drawImage(textures.front,0,0,w,h)}
 let rgba=g.getImageData(0,0,w,h),d=rgba.data;
 let cx=0,cy=0,scale=1,minS,tool=0,radius=22,tol=28,bg=0,W,H,history=[],future=[],points=new Map(),gesture=null,previous=null,tileMap=null,latest,paintFrame;
 let screen=$('worktop'),ctx=screen.getContext('2d'),glass=$('lens'),loupe=glass.getContext('2d'),z=2;
 const tile=128;
 function tileSave(x,y){
  let X=Math.floor(x/tile)*tile,Y=Math.floor(y/tile)*tile;
  let id=X+Y*w;if(tileMap.has(id))return;
  let tw=Math.min(tile,w-X),th=Math.min(tile,h-Y);
  tileMap.set(id,{X,Y,tw,th,alpha:alphaTile(X,Y,tw,th)})
 }
 function alphaTile(x,y,tw,th){
  let arr=new Uint8Array(tw*th),b=0;
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++)arr[b++]=d[((j+y)*w+x+i)*4+3];
  return arr
 }
 function swap(set){
  for(let t of set.values()){
   let {X,Y,tw,th,alpha}=t;
   t.alpha=alphaTile(X,Y,tw,th);let n=0;
   for(let j=0;j<th;j++)for(let i=0;i<tw;i++)d[4*((j+Y)*w+X+i)+3]=alpha[n++];
  }
  g.putImageData(rgba,0,0);paintScreen()
 }
 function buttons(){
  $('cutUndo').disabled=!history.length;$('cutRedo').disabled=!future.length;
 }
 function commit(){
  if(tileMap&&tileMap.size){
   history.push(tileMap);future=[];let memory=0;
   for(let i=history.length-1;i>=0;i--){memory+=history[i].size*tile*tile;if(memory>30000000||history.length-i>50){history.splice(0,i+1);break}}
  }
  tileMap=null;previous=null;glass.hidden=true;latest=null;buttons();paintScreen()
 }
 $('cutUndo').onclick=()=>{let a=history.pop();if(a){swap(a);future.push(a);buttons()}};
 $('cutRedo').onclick=()=>{let a=future.pop();if(a){swap(a);history.push(a);buttons()}};
 function changeAlpha(j,val){
  if(val===d[4*j+3])return;
  tileSave(j%w,Math.floor(j/w));d[4*j+3]=val
 }
 function filter(id,first=false){
  tileMap=new Map();
  if(id===1||id===2){
   const marks=new Uint8Array(w*h),q=new Int32Array(w*h);let count=0;
   function test(j){
    if(marks[j])return;marks[j]=1;let k=j*4;
    if(originalData[k+3]<10||(id===1?Math.min(originalData[k],originalData[k+1],originalData[k+2])>255-tol:Math.max(originalData[k],originalData[k+1],originalData[k+2])<tol)){
     q[count++]=j;changeAlpha(j,0)
    }
   }
   for(let x=0;x<w;x++){test(x);test((h-1)*w+x)}
   for(let y=0;y<h;y++){test(y*w);test(y*w+w-1)}
   flood(q,()=>count,test)
  }else for(let j=0;j<w*h;j++)changeAlpha(j,id===3?255-d[4*j+3]:originalData[4*j+3]);
  g.putImageData(rgba,0,0);
  if(first)tileMap=null;commit()
 }
 function flood(q,len,test){
  for(let index=0;index<len();index++){
   let u=q[index];if(u>=w)test(u-w);if(u+w<w*h)test(u+w);if(u%w!==0)test(u-1);if(u%w<w-1)test(u+1)
  }
 }
 function wand(p){
  const X=Math.floor(p.x),Y=Math.floor(p.y);if(X<0||Y<0||X>=w||Y>=h)return;
  const j=w*Y+X,k=j*4,q=new Int32Array(w*h),seen=new Uint8Array(w*h);let n=0;
  if(!d[k+3])return;
  function push(i){
   if(seen[i])return;seen[i]=1;let a=i*4;
   if(!d[a+3]||Math.max(Math.abs(d[a]-d[k]),Math.abs(d[a+1]-d[k+1]),Math.abs(d[a+2]-d[k+2]))>tol)return;
   q[n++]=i;changeAlpha(i,0)
  }
  push(j);flood(q,()=>n,push);g.putImageData(rgba,0,0)
 }
 function stroke(p){
  let prev=previous||p,r=Math.max(.52,radius/(2*scale)),dx=p.x-prev.x,dy=p.y-prev.y,l=dx*dx+dy*dy;
  let x0=Math.max(0,Math.floor(Math.min(prev.x,p.x)-r-1)),x1=Math.min(w,Math.ceil(Math.max(prev.x,p.x)+r+1));
  let y0=Math.max(0,Math.floor(Math.min(prev.y,p.y)-r-1)),y1=Math.min(h,Math.ceil(Math.max(prev.y,p.y)+r+1));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   let t=l?clamp(((x+.5-prev.x)*dx+(y+.5-prev.y)*dy)/l,0,1):0;
   let d2=(prev.x+dx*t-x-.5)**2+(prev.y+dy*t-y-.5)**2;
   if(d2>(r+.5)**2)continue;
   let i=y*w+x,a=4*i+3,amount=clamp(r+.5-Math.sqrt(d2),0,1);
   changeAlpha(i,Math.round(d[a]*(1-amount)+(tool===1?originalData[a]:0)*amount))
  }
  if(x1>x0&&y1>y0)g.putImageData(rgba,0,0,x0,y0,x1-x0,y1-y0);
  previous=p;latest=p;paintScreen()
 }
 function drawStage(dst,f,tx,ty,width,height){
  dst.save();dst.setTransform(1,0,0,1,0,0);dst.clearRect(0,0,width,height);
  dst.setTransform(f,0,0,f,tx,ty);dst.imageSmoothingEnabled=scale<4;dst.drawImage(raw,0,0);
  if(mask){dst.globalCompositeOperation='source-in';dst.fillStyle='#845cf4';dst.fillRect(0,0,w,h)}
  dst.restore()
 }
 function paintScreen(){
  if(paintFrame)return;
  paintFrame=requestAnimationFrame(()=>{
   paintFrame=null;if(!el.isConnected)return;
   drawStage(ctx,scale*z,cx*z,cy*z,screen.width,screen.height);
   $('magnification').textContent=Math.round(100*scale/minS)+'%';
   if(latest&&tool<2){
    let p=latest,x=cx+scale*p.x,y=cy+scale*p.y;
    glass.hidden=false;glass.style.left=x<W/2?'auto':'12px';glass.style.right=x<W/2?'12px':'auto';
    drawStage(loupe,scale*4,105-p.x*scale*4,105-p.y*scale*4,210,210);
    for(let [c,u,v,f] of [[ctx,x*z,y*z,z],[loupe,105,105,4]]){
     let path=circle(u,v,radius*f/2);paint(c,path,null,'#412d6b',4);paint(c,path,null,'white',2);paint(c,circle(u,v,2),'#fb547c')
    }
   }
  })
 }
 function fit(){
  W=screen.clientWidth;H=screen.clientHeight;screen.width=W*z;screen.height=H*z;
  minS=scale=Math.min((W-24)/w,(H-24)/h);cx=(W-w*scale)/2;cy=(H-h*scale)/2;paintScreen()
 }
 function point(e){let rect=screen.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
 function local(p){return {x:(p.x-cx)/scale,y:(p.y-cy)/scale}}
 function center(){
  let a=[...points.values()],p=a[0],q=a[1]||p;
  return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,dist:Math.hypot(q.x-p.x,q.y-p.y)}
 }
 screen.onpointerdown=e=>{
  if(points.size>=2)return;
  screen.setPointerCapture(e.pointerId);points.set(e.pointerId,point(e));
  if(points.size===2||tool===3){
   if(tileMap&&tileMap.size)swap(tileMap);
   tileMap=null;previous=null;glass.hidden=true;latest=null;
   let p=center();gesture={p,anchor:local(p),scale};return
  }
  tileMap=new Map();if(tool<2)stroke(local(point(e)))
 };
 screen.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,point(e));
  if(gesture){
   let p=center();scale=clamp(gesture.p.dist?gesture.scale*p.dist/gesture.p.dist:gesture.scale,minS,Math.max(minS*20,10));
   cx=clamp(p.x-gesture.anchor.x*scale,20-w*scale,W-20);cy=clamp(p.y-gesture.anchor.y*scale,20-h*scale,H-20);paintScreen()
  }else if(tool<2&&tileMap)stroke(local(point(e)))
 };
 screen.onpointerup=screen.onpointercancel=screen.onlostpointercapture=e=>{
  if(!points.delete(e.pointerId))return;
  if(tool===2&&tileMap&&!gesture&&e.type==='pointerup')wand(local(point(e)));
  if(!points.size){gesture=null;commit()}
  else{let p=center();gesture={p,anchor:local(p),scale}}
 };
 function toolUI(){
  [...$('tools').children].forEach((b,i)=>b.classList.toggle('chosen',i===tool));
  $('brush').value=tool===2?tol:radius;$('brush').disabled=tool===3;
  $('brushNum').textContent=tool===3?'—':$('brush').value;$('brushText').textContent=tool===2?'容差':'笔刷';
  $('brush').style.setProperty('--pct',$('brush').value+'%');
  $('cutTip').textContent=['单指擦除，双指缩放或平移。放大可逐像素精修。','涂抹可恢复被擦掉的原图。双指缩放或平移。','点击要去掉的颜色。容差越大，去掉的相邻近色越多。','单指拖动画布，双指缩放。点适应回到全图。'][tool]
 }
 $('brush').oninput=e=>{if(tool===2)tol=+e.target.value;else radius=+e.target.value;toolUI()};
 $('tools').onclick=e=>{if(e.target.dataset.tool!=null){tool=+e.target.dataset.tool;toolUI()}};
 $('autoCut').onclick=e=>{if(e.target.dataset.filter!=null)filter(+e.target.dataset.filter)};
 $('cutReset').onclick=()=>filter(0);$('refit').onclick=fit;
 $('contrast').onclick=()=>{bg=(bg+1)%4;el.dataset.bg=bg};
 function quit(){window.removeEventListener('resize',fit);editor=null;el.remove();history=[];future=[]}
 $('cutCancel').onclick=quit;editor={quit};window.addEventListener('resize',fit);
 $('cutApply').onclick=()=>{
  let result=clean(raw,0);if(!result)return say('图案已全部擦除，请先恢复部分区域');
  if(mask){
   let c=result.getContext('2d');c.globalCompositeOperation='source-in';c.fillStyle='white';c.fillRect(0,0,result.width,result.height);c.globalCompositeOperation='source-over';
   startChange();setLayer('mask'+kind,result.toDataURL(),result);
   Object.assign(now(),{shape:'自定义',fillMode:'适应',...autoPlace({shape:'自定义'},kind),reverse:autoPlace({shape:'自定义'},kind)})
  }else{
   startChange();setLayer('front',raw.toDataURL(),raw);im=result;remove=0;
  }
  quit();changed();say(mask?'已应用自定义轮廓':'已更新六款周边的正面图案')
 };
 if(!mask)$('cutPNG').onclick=()=>{let c=clean(raw,0);if(c)savePNG(c,'透明抠图');else say('请先恢复图案')};
 toolUI();buttons();fit();
 if(mask){
  let count=0;for(let j of [0,w-1,w*(h-1),w*h-1])if(originalData[j*4+3]>225&&Math.min(...originalData.subarray(j*4,j*4+3))>227)count++;
  if(count>=3)filter(1,true)
 }else if(!layers.front&&remove){tol=remove;filter(1,true)}
}
function savePNG(c,name){
 let png=c.toDataURL('image/png');if(png.length<100)throw Error('PNG');
 if(window.StudioFile)StudioFile.save(png.split(',')[1]);
 else if(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.exportPNG)window.webkit.messageHandlers.exportPNG.postMessage(png.split(',')[1]);
 else if(onPhone){phoneExport(png,name)}else{let a=document.createElement('a');a.download='谷物工坊-'+name+'.png';a.href=png;a.click()}
}
