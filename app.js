'use strict';
const $=id=>document.getElementById(id);
const paths={
folder:'M2 8V6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8h20 M9 14h6',
export:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.3 2.8q-1.3.5-1.3 2M12 17v.1',
expand:'M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5',
shrink:'M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3',
image:'M13 4H5Q3 4 3 6V18Q3 20 5 20H18Q20 20 20 18V12M3 17l6-6 5 5 2-2 4 4M19 2v7M15.5 5.5h7M12 9h.1',
undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',redo:'M15 5l6 6-6 6M20 11H10q-7 0-7 8',
close:'M5 5l14 14M5 19 19 5',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',flip:'M12 3v18M8 6v12H2zM16 6v12h6z',
center:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4'
};
function icon(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon)+b.innerHTML);
const articons=[
'<circle cx="20" cy="21" r="15" fill="#bba7fe"/><circle cx="20" cy="19" r="14" fill="#d3c6ff"/><path d="M8 17Q10 9 17 8" stroke="white" stroke-width="2.8"/><path d="m20 10 3.2 6.2 6.5 1-4.8 4.6 1.2 6.6-6.1-3.1-6.1 3.1 1.2-6.6-4.8-4.6 6.5-1z" fill="#ffe291"/>',
'<ellipse cx="20" cy="33" rx="15" ry="4" fill="#a5d9ff"/><path fill="#e7f5ff" d="M15 32V21Q6 18 10 11Q11 6 15 4L18 9H22L26 4Q32 6 31 15Q31 20 25 22L26 32Z"/><path d="M15 14v1m10-1v1M19 17q1 2 2 0" stroke-width="2"/><path d="M13 22h14l-3 7h-8z" fill="#a397fd"/>',
'<circle cx="21" cy="9" r="6" fill="none"/><path d="M20 34Q2 23 9 16Q14 11 20 17Q26 11 31 16Q38 23 20 34Z" fill="#ffbcd7"/><path d="M12 21q0-3 3-3" stroke="white" stroke-width="2.4"/><path d="M21 12v5"/>',
'<g transform="rotate(12 20 20)"><rect x="8" y="4" width="24" height="32" rx="4" fill="#ffe4ad"/><rect x="11" y="7" width="18" height="22" rx="2" fill="#fff9e7"/><path d="m20 11 2 5 5 1-4 4 1 5-4-3-5 3 1-5-3-4 5-1z" fill="#ffcc82"/></g>',
'<path d="M6 21Q1 13 11 11Q13 2 21 7Q30 2 32 13Q41 19 32 26Q32 36 24 33Q15 40 11 31Q2 30 6 21Z" fill="#aff0d6"/><circle cx="20" cy="20" r="7" fill="#fff9ba"/><path d="M17 19v1m6-1v1m-5 2q2 2 4 0"/>',
'<g transform="rotate(-7 20 20)"><rect x="5" y="5" width="30" height="30" rx="2" fill="#fbd5a7"/><rect x="8" y="8" width="24" height="24" rx="1" fill="#fff8ee"/><path d="M9 27l8-9 4 4 4-5 6 7v7H9z" fill="#d9bcfa"/><circle cx="16" cy="14" r="3" fill="#ffc47e"/></g>'];
const names=['吧唧','立牌','挂件','小卡','贴纸','色纸'],long=['马口铁吧唧','亚克力立牌','亚克力挂件','收藏小卡','异形贴纸','签绘色纸'];
const sizes=[[44,58,75],[80,100,150],[40,60,80],[86,89,100],[40,60,80],[90,136,273]];
const widths={3:[54,63,70],5:[90,121,242]};
const fixed=i=>[0,3,5].includes(i),paper=i=>[3,5].includes(i);
const dim=(i,s)=>paper(i)?s.width+' × '+s.size:(i===0?(s.shape==='圆形'?'Φ ':'长边 '):i===1?'高 ':'长边 ')+s.size;
const specs=(i,s)=>names[i]+' · '+dim(i,s)+' mm';
const copy=o=>JSON.parse(JSON.stringify(o));
function defaults(demo){return names.map((_,i)=>({
 ...more(i),scene:i===1?6:0,angle:[-8,0,-8,-7,7,-5][i],light:45,size:sizes[i][1],width:paper(i)?widths[i][1]:0,
 finish:i===3?'哑膜':'亮膜',edge:i===1?3:2,cut:'随图轮廓',ink:100,thick:3,ring:'银色',trim:'金边',base:'圆形',corner:3,safe:3,pattern:demo&&fixed(i),paper:i===4?'#ffffff':['#ffb9c5','#ffffff','#ffffff','#a5ddf8','#fff','#d1c0ff'][i],
 x:0,y:demo?(i===0?.228:i===5?.13:0):0,zoom:demo?(i===0?106:i===3?79:i===5?96:100):100,rot:0,flip:false
}))}
let firstPaint=true;
let kind=0,settings=defaults(true),tab=0,original,im,source='moon.png',remove=0,guides=false,undo=[],redo=[],resizeFrame=0,timer,notifyTimer;
const now=()=>settings[kind];
function say(t){$('notice').textContent=t;$('notice').className='on';clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('notice').className='',2500)}
function show(t,body){$('title').textContent=t;$('content').innerHTML=body;$('veil').hidden=false;$('veil').firstElementChild.scrollTop=0}
function closeSheet(){$('veil').hidden=true;$('content').innerHTML=''}
$('close').onclick=closeSheet;$('veil').onclick=e=>{if(e.target===$('veil'))closeSheet()};
function big(){
 document.body.classList.toggle('full');
 $('expand').innerHTML=icon(document.body.classList.contains('full')?'shrink':'expand');render()
}
$('expand').onclick=big;
$('turnOver').onclick=()=>plusAction('flipSide');
window.handleBack=()=>{if(editor){editor.quit();return true}if(!$('veil').hidden)closeSheet();else if(document.body.classList.contains('full'))big();else return false;return true};
function render(){
 if(resizeFrame)return;
 resizeFrame=requestAnimationFrame(()=>{
 resizeFrame=0;if(!im)return;
 let c=$('preview'),k=Math.min(2.75,1250/Math.max(1,c.clientHeight,c.clientWidth));
 let w=Math.round(c.clientWidth*k),h=Math.round(c.clientHeight*k);if(!w||!h)return;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 draw(c,im,now(),kind,false,guides);
 $('turnOver').hidden=!two(kind);
 $('turnOver').innerHTML=icon('flip')+now().side;
 $('spec').innerHTML=icon('info')+specs(kind,now());
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 if(firstPaint){
  $('busy').hidden=true;
  firstPaint=false;
  if(window.StudioFile&&StudioFile.ready)requestAnimationFrame(()=>StudioFile.ready());
 }
 })
}
window.addEventListener('resize',render);
function state(){return {layers,settings:copy(settings),kind,remove,source}}
function startChange(){
 undo.push(state());if(undo.length>25)undo.shift();let bytes=0,seen=new Set();
 for(let i=undo.length-1;i>=0;i--){
 for(let url of [undo[i].source,...Object.values(undo[i].layers)])if(!seen.has(url)){seen.add(url);bytes+=url.length}
 if(bytes>32000000&&i<undo.length-1){undo.splice(0,i+1);break}
 }redo=[]
}
function changed(rebuild=true){if(rebuild)controls();render();clearTimeout(timer);timer=setTimeout(auto,550)}
function update(obj){startChange();Object.assign(['x','y','zoom','rot','flip'].includes(Object.keys(obj)[0])?pos(now()):now(),obj);changed()}
function switchKind(i){kind=i;guides=false;tab=0;$('controls').scrollTop=0;changed()}
async function restore(data){
 const diff=source!==data.source||!original;
 const img=diff?await decode(data.source):original;
 const [values,imgs]=await loadLayers(data);
 let out=diff||data.remove!==remove||values.front!==layers.front?clean(imgs.front||img,data.remove):im;
 if(!out)throw Error('empty');
 original=img;im=out;source=data.source;remove=data.remove;kind=data.kind;layers=values;textures=imgs;settings=copy(data.settings).map((s,i)=>({...more(i),...s,shape:s.shape||(!fixed(i)&&s.cut==='圆角方形'?'圆角方形':originalShape[i])}));guides=false;changed()
}
async function historyStep(from,to){
 if(!from.length)return;
 const a=from.pop();to.push(state());
 try{await restore(a)}catch{to.pop();from.push(a);say('无法读取原图')}
}
$('undo').onclick=()=>historyStep(undo,redo);$('redo').onclick=()=>historyStep(redo,undo);
$('types').innerHTML=names.map((n,i)=>'<button class="type"><span><svg viewBox="0 0 40 40" fill="none" stroke="'+['#7752d7','#5384bd','#bd608d','#c08b42','#459a87','#bc8857'][i]+'" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+articons[i]+'</svg></span>'+n+'</button>').join('');
Array.from($('types').children).forEach((b,i)=>b.onclick=()=>switchKind(i));
$('tabs').innerHTML=['规格工艺','图案调整','展示场景','形状定制'].map((n,i)=>'<button>'+n+'</button>').join('')+'<button id="help" aria-label="制作指南">'+icon('help')+'</button>';
Array.from($('tabs').children).slice(0,4).forEach((b,i)=>b.onclick=()=>{tab=[0,1,2,3][i];$('controls').scrollTop=0;controls()});
const line=(a,b='')=>'<div class="line">'+a+'<small>'+b+'</small></div>';
function chips(key,arr,sel=now()[key]){
 return '<div class="choices">'+arr.map(v=>'<button data-key="'+key+'" data-val="'+v+'" class="chip '+(sel===v?'chosen':'')+'">'+v+'</button>').join('')+'</div>'
}
function slider(k,label,min,max,suffix='',step=1){
 let v=(['zoom','rot'].includes(k)?pos(now()):now())[k];
 return '<div class="line">'+label+'<small class="value" id="num'+k+'">'+v+suffix+'</small></div><input aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" data-field="'+k+'" data-unit="'+suffix+'" style="--pct:'+(v-min)/(max-min)*100+'%">'
}
function toggle(k,name,v=now()[k]){return '<div class="row">'+name+'<button role="switch" aria-label="'+name+'" aria-checked="'+!!v+'" class="switch '+(v?'chosen':'')+'" data-tog="'+k+'"></button></div>'}
function actions(list){return '<div class="actions choices">'+list.map(([k,n,i])=>'<button class="chip '+(k==='flip'&&now().flip?'chosen':'')+'" data-do="'+k+'">'+(i?icon(i):'')+n+'</button>').join('')+'</div>'}
function palette(k,colors){
 return '<div class="choices">'+colors.map((c,i)=>'<button data-key="'+k+'" data-val="'+(k==='scene'?i:c)+'" class="color '+(now()[k]===(k==='scene'?i:c)?'chosen':'')+'" aria-label="'+(k==='scene'?sceneNames[i]:c)+'" style="background:'+(Array.isArray(c)?'linear-gradient(145deg,'+c.join(',')+')':c)+'"></button>').join('')+'</div>'
}
const sceneNames=['香芋紫','樱花粉','薄荷蓝','奶油木纹','午夜蓝','纯白','日光桌面'];
function controls(){
 let s=now(),i=kind,t='';
 Array.from($('types').children).forEach((b,j)=>b.classList.toggle('chosen',i===j));
 Array.from($('tabs').children).forEach((b,j)=>b.classList.toggle('chosen',tab===j));
 if(tab===0){
 let index=sizes[i].findIndex((v,j)=>v===s.size&&(!paper(i)||widths[i][j]===s.width));
 t+=line([s.shape==='圆形'?'徽章直径':'徽章长边','立牌高度','挂件长边','小卡尺寸','贴纸长边','色纸尺寸'][i],'单位 mm');
 t+='<div class="choices">'+sizes[i].map((v,j)=>'<button class="chip '+(index===j?'chosen':'')+'" data-do="size'+j+'">'+(paper(i)?widths[i][j]+'×':'')+v+(!paper(i)?'<em>mm</em>':'')+'</button>').join('')+'<button data-do="custom" class="chip '+(index===-1?'chosen':'')+'">'+(paper(i)?'':icon('edit'))+'自定义</button></div>';
 if(i===1||i===2){
  t+=printPanel(s,i);
  t+=line(i===1?'底座款式':'挂环颜色')+(i===1?chips('base',['圆形','方形','星空']):chips('ring',['银色','金色']));
  t+=line('板材厚度','单位 mm')+chips('thick',[2,3,5])+slider('ink','白墨覆盖',0,100,'%')
 }
 if(!fixed(i)){
  t+=slider('edge',i===4?'贴纸留边':'透明留边',1,5,' mm',.5)
 }
 if(i===3&&!outside(s,i))t+=slider('corner','圆角半径',0,8,' mm');
 if(i===5)t+=line('边框颜色')+chips('trim',['金边','银边','无框'])+(s.trim!=='无框'?slider('edge','边框宽度',1,5,' mm',.5):'');
 t+=line('表面工艺')+'<div class="choices">'+['亮膜','哑膜','细闪','镭射星光'].map((v,j)=>'<button data-key="finish" data-val="'+v+'" class="finish '+(v===s.finish?'chosen':'')+'"><span class="sample s'+j+'"></span>'+v+'</button>').join('')+'</div>';
 if(fixed(i)){t+='<div class="rule"></div>'+toggle('guides','显示安全线',guides);if(guides)t+=slider('safe','安全边距',1,Math.min(8,Math.floor((s.width||s.size)/3)),' mm',.5)+'<div class="tip">粉色虚线以内放置重要图文。安全线不会导出。</div>'}
 t+=actions([['reset','重置当前款式','reset'],['help','制作指南','help']])
 }else if(tab===1){
 t+=actions([['retouch','精细抠图','edit'],['import','更换正面图','image']]);
 if(two(i))t+='<div class="tip">当前为'+s.side+' · '+(otherSide(s)?'调整背面独立构图，抠图工具编辑正面原图。':'正反共用构图，选择双面异图可单独修改背面。')+'</div>';
 t+='<div class="tip">单指拖动图案，双指缩放。'+(fixed(i)?'留意成品边缘的裁切。':'图案会在所选轮廓内移动。')+'</div>';
 t+=actions([['center','居中','center'],['flip','镜像','flip'],['fit','适应画面']])+slider('zoom','图案缩放',20,350,'%')+slider('rot','图案旋转',-180,180,'°');
 if(layers.front)t+=actions([['clearCut','恢复未抠图的正面原图','reset']]);else t+='<div class="rule"></div>'+toggle('remove','去除白底 · 所有款式',!!remove);
 if(remove)t+=chips('remove',[12,32,55],remove)+'<div class="tip">数值越大，去除的浅色范围越广。仅清除与外边缘相连的近白区域。</div>';
 if(fixed(i)||i===4)t+=line(i===4?'贴纸边色':'图案底色')+palette('paper',['#ffffff','#ffb9c5','#ffe0a4','#b0eddb','#a5ddf8','#d1c0ff','#292843']);
 if(fixed(i))t+=toggle('pattern','星光条纹底纹');
 t+=actions([['demo','使用内置示例'],['import','更换图片','image']])
 }else if(tab===3){t+=shapePanel(i,s)}else{
 t+=line('拍摄背景',sceneNames[s.scene])+palette('scene',scenes.slice(0,6))+'<div class="choices actions"><button class="chip '+(s.scene===6?'chosen':'')+'" data-key="scene" data-val="6">'+icon('image')+'日光桌面</button></div>'+slider('angle','成品角度',-30,30,'°')+slider('light','光照方向',-135,225,'°')+actions([['all','将当前场景应用至全部款式'],['sceneReset','还原','reset']])
 }
 $('controls').innerHTML=t;
 if(tab===3)paintShapes();
 for(let b of $('controls').querySelectorAll('[data-swatch]'))b.onclick=()=>selectColor(b.dataset.swatch);
 for(let r of $('controls').querySelectorAll('input[type=range]')){
  r.oninput=()=>{if(!r.dataset.started){startChange();r.dataset.started='1'}(['zoom','rot'].includes(r.dataset.field)?pos(now()):now())[r.dataset.field]=+r.value;r.style.setProperty('--pct',100*(r.value-r.min)/(r.max-r.min)+'%');$('num'+r.dataset.field).textContent=r.value+r.dataset.unit;changed(false)};
  r.onchange=()=>{delete r.dataset.started;if(/Dir$/.test(r.dataset.field))controls()}
 }
}
function applyRemove(v){
 let next=clean(original,v);if(!next){say('没有检测到图案，请保留原背景');return}
 startChange();remove=v;im=next;changed()
}
function custom(){
 let s=now(),p=paper(kind);
 show('自定义尺寸', (p?line('宽度（mm）')+'<input id="cw" type="number" value="'+s.width+'">':'')+line((p||kind===1?'高度':kind===0?'直径':'长边')+'（mm）')+'<input id="ch" type="number" value="'+s.size+'"><p>支持 20 至 400 mm 的整数。'+(p?'竖版比例，宽度在高度的 40% 至 100% 之间。':'预览会自动适应画面，不代表实物大小。')+'</p><button class="main" id="apply">应用尺寸</button>');
 $('apply').onclick=()=>{
  let h=+$('ch').value,w=p?+$('cw').value:0;
  if(!Number.isInteger(h)||!Number.isInteger(w)||h<20||h>400||p&&(w<20||w>h||w<h*.4))return say('请检查尺寸和比例');
  update({size:h,width:w,safe:Math.min(s.safe,Math.floor((w||h)/3))});closeSheet()
 }
}
$('controls').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 let {key,val,tog,do:op}=b.dataset,s=now();
 if(plusAction(op,key,val))return;
 if(key){if(key==='remove')applyRemove(+val);else update({[key]:['thick','scene'].includes(key)?+val:val});return}
 if(tog){
  if(tog==='guides'){guides=!guides;controls();render()}
  else if(tog==='remove')applyRemove(remove?0:32);
  else update({[tog]:!s[tog]});return
 }
 if(!op)return;
 if(op.startsWith('size')){let j=+op.slice(-1);update({size:sizes[kind][j],width:paper(kind)?widths[kind][j]:0});return}
 switch(op){
 case 'custom':custom();break;
 case 'reset':update(defaults(source==='moon.png')[kind]);break;
 case 'flip':update({flip:!pos(s).flip});break;
 case 'center':update({x:0,y:0});break;
 case 'fit':{
 if(outside(s,kind)){startChange();Object.assign(pos(s),autoPlace(s,kind));s.fillMode='适应';changed();break}
 let ratio=paper(kind)?s.width/s.size:1,a=ratio*im.height/im.width;
 update({x:0,y:0,rot:0,zoom:fixed(kind)&&!outside(s,kind)?clamp(Math.round((kind===0?86:100)*Math.min(a,1/a)),20,100):100});break}
 case 'sceneReset':update({scene:defaults(true)[kind].scene,angle:defaults(true)[kind].angle,light:45});break;
 case 'all':startChange();settings.forEach(o=>Object.assign(o,{scene:s.scene,angle:s.angle,light:s.light}));changed();say('已应用到六款周边');break;
 case 'help':help();break;
 case 'demo':newImage('moon.png');break;
 case 'import':$('file').click();break;
 }
};
let pts=new Map(),drag;
function basis(){
 let list=[...pts.values()],a=list[0],b=list[1]||a;
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
}
const pv=$('preview');
pv.onpointerdown=e=>{
 if(!im||pts.size>=2)return;
 pv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);
 drag={...basis(),s:copy(now()),moved:drag&&drag.moved}
};
pv.onpointermove=e=>{
 if(!pts.has(e.pointerId)||!drag)return;pts.set(e.pointerId,e);
 let a=basis(),s=now(),o=drag.s,dx=a.x-drag.x,dy=a.y-drag.y;
 if(!drag.moved&&Math.abs(dx)+Math.abs(dy)+Math.abs(a.d-drag.d)<3)return;
 if(!drag.moved){startChange();drag.moved=true}
 let z=Math.min(pv.clientWidth,pv.clientHeight)/1000,ang=o.angle*Math.PI/180,[w,h]=measure(s,kind,im);
 if(s.side==='背面'&&!otherSide(s)){dx=-dx*Math.cos(2*ang)-dy*Math.sin(2*ang);dy=(a.y-drag.y)*Math.cos(2*ang)-(a.x-drag.x)*Math.sin(2*ang)}
 s=pos(s);o=pos(o);
 s.x=clamp(o.x+(dx*Math.cos(ang)+dy*Math.sin(ang))/w/z,-.93,.93);
 s.y=clamp(o.y+(dy*Math.cos(ang)-dx*Math.sin(ang))/h/z,-.93,.93);
 if(drag.d>0)s.zoom=clamp(Math.round(o.zoom*a.d/drag.d),20,350);
 changed(false)
};
pv.onpointerup=pv.onpointercancel=pv.onlostpointercapture=e=>{
 if(!pts.delete(e.pointerId))return;
 if(pts.size)drag={...basis(),s:copy(now()),moved:drag.moved};
 else{drag=null;controls()}
};
function decode(src){
 if(window.guwuMedia&&Object.prototype.hasOwnProperty.call(window.guwuMedia,src))src=window.guwuMedia[src];
 if(window.StudioFile&&StudioFile.picture&&['desk.jpg','shelf.jpg','moon.png'].includes(src))src=StudioFile.picture(src);
 return new Promise((res,rej)=>{let img=new Image();img.onload=()=>res(img);img.onerror=rej;img.src=src})}
async function newImage(url){
 try{
 let img=await decode(url),demo=url==='moon.png',data=url;
 if(!demo){
  let z=Math.min(1,2400/Math.max(img.width,img.height));
  const c=canvas(Math.max(1,Math.round(img.width*z)),Math.max(1,Math.round(img.height*z)));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);img=c;data=c.toDataURL('image/png')
 }
 let cut=clean(img,0);
 if(!cut)return say('图片是全透明的，请换一张');
 startChange();dropFront();im=cut;original=img;remove=0;source=data;
 if(demo){settings=defaults(true);layers={};textures={}}
 else settings.forEach((v,i)=>Object.assign(v,{...(v.fillMode==='铺满'?placement():autoPlace(v,i)),pattern:false,side:'正面',paper:'#ffffff'}));
 changed();say(demo?'已恢复示例图':'已导入 · 可拖动或双指缩放')
 }catch{say('图片无法解码，请尝试 PNG 或 JPEG')}
}
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>35*1024*1024||/svg/i.test(f.type))return say('请选择 35 MB 内的 PNG、JPEG 或 WebP 图片');
 let u=URL.createObjectURL(f);try{await newImage(u)}finally{URL.revokeObjectURL(u)}
};
const hints=[
 '先定直径和膜面，再按厂家模板扩展包边。脸部和文字尽量放在安全线内。正面直径不含卷到背面的部分。',
 '优先用透明 PNG。确认外轮廓连成一片，再与厂家核对透明边距、板厚、插脚与底座槽宽。白墨越少，透光感越强。',
 '检查挂孔和主体之间有足够材料相连，避免孔位压到重点图案。确认挂环、孔径和挂孔到外缘的距离。',
 '确认成品长宽、纸张克重、圆角和覆膜。满版底图需延伸到厂家的出血区，文字和脸部留在安全区内。',
 '透明图生成随形白边。分散的小图案可能会分成几张，细小尖角容易翘边。确认单张模切或整版半切。',
 '确认色纸尺寸、裱板厚度和包边。边框会遮住一部分画面，签名、日期和人物脸部请向内留空。'];
function help(){
 let s=now(),mm=s.size,ww=s.width||mm;
 let printWidth=Math.ceil(ww*300/25.4),printH=Math.ceil(mm*300/25.4);
 let opt=[s.shape,two(kind)?s.print+' · '+s.tone+'底 · '+s.coat:'',s.finish,kind===1?s.base+'底座':kind===2?s.ring+'挂环':kind===3?'圆角 '+s.corner+' mm':kind===5?s.trim:'',!fixed(kind)?'留边 '+s.edge+' mm':'',kind===1||kind===2?s.thick+' mm 板 · 白墨 '+s.ink+'%':''].filter(Boolean);
 show(long[kind]+'制作指南','<h4>'+specs(kind,s)+'</h4><p>'+opt.join(' · ')+'</p><h4>图稿准备</h4><p>'+hints[kind]+'</p><p>当前有效图像 '+im.width+' × '+im.height+' px。按 300 ppi 估算，'+(fixed(kind)?'成品满版约需 '+printWidth+' × '+printH+' px':'指定'+(kind===1?'高度':'长边')+'约需 '+printH+' px')+'，未计出血和放大裁切。</p><h4>打样前核对</h4><p>先向厂家索取模板，核对出血、色彩模式和分层要求。'+(!fixed(kind)?'随形效果按原图透明度估算，不识别悬空部件。':'安全线为辅助参考，裁切范围以模板为准。')+'建议先做少量实样检查色差和工艺。</p><p>这里生成的是 RGB 模拟效果图，不包含生产刀线、白墨专版或出血。图片仅在本机处理，导入时长边上限 2400 px。</p><button id="ok" class="main">知道了</button>');
 $('ok').onclick=closeSheet
}
$('help').onclick=$('spec').onclick=help;
function output(n,mode){
 if(mode===3)return pairImage(n);
 let c=canvas(n);
 if(mode!==2){draw(c,im,now(),kind,mode===1);return c}
 let a=c.getContext('2d'),tile=canvas(Math.floor(n*.305)),k=n/1000;
 a.scale(k,k);a.fillStyle='#faf8ff';a.fillRect(0,0,1000,1000);
 a.fillStyle='#2e244d';a.font='bold 39px sans-serif';a.fillText('周边效果一览',38,95);
 a.fillStyle='#7c699f';a.font='21px sans-serif';a.textAlign='right';a.fillText('谷物工坊   /   06 款',960,93);
 settings.forEach((s,i)=>{
  let x=29+(i%3)*320,y=142+Math.floor(i/3)*416;
  draw(tile,im,s,i);
  a.save();a.clip(box(x,y,302,302,22));a.drawImage(tile,x,y,302,302);a.restore();
  a.fillStyle='#2d2942';a.textAlign='center';a.font='bold 24px sans-serif';a.fillText(names[i],x+151,y+340);
  a.fillStyle='#736788';a.font='18px sans-serif';a.fillText(dim(i,s)+' mm · '+s.finish,x+151,y+371,300)
 });return c
}
function exportUI(){
 if(!im)return;
 let mode=0,size=2048;
 show('导出效果图','<canvas id="sample" width="560" height="560"></canvas>'+line('图片内容','PNG')+chips('mode',['场景图','透明背景','六款对比'].concat(two(kind)?['正反对比']:[]),'场景图')+line('输出尺寸','正方形 · px')+chips('res',[1024,2048,3000],size)+'<div class="tip">仅用于展示和打样沟通，不含生产刀线与出血。</div><button id="save" class="main">'+icon('export')+'保存图片</button>');
 function updateSample(){let g=$('sample').getContext('2d');g.clearRect(0,0,560,560);g.drawImage(output(560,mode),0,0)}
 updateSample();
 $('content').querySelectorAll('.chip').forEach((b,i)=>b.onclick=()=>{
  for(let el of b.parentNode.children)el.classList.toggle('chosen',el===b);
  if(b.dataset.key==='mode'){mode=i;updateSample()}else size=+b.dataset.val
 });
 $('save').onclick=()=>{
  const btn=$('save');btn.disabled=true;btn.textContent='正在生成…';
  setTimeout(()=>{
   try{
    savePNG(output(size,mode),['场景图','透明背景','六款对比','正反对比'][mode]);
    closeSheet()
   }catch{say('生成失败，请选择较小的尺寸');btn.disabled=false;btn.textContent='保存图片'}
  },60)
 }
}
$('export').onclick=exportUI;
let db;
function openDb(){return new Promise((ok,no)=>{
 let req=indexedDB.open('guwu:'+new URL('.',location.href).pathname,1);req.onupgradeneeded=()=>req.result.createObjectStore('drafts');
 req.onsuccess=()=>{db=req.result;ok()};req.onerror=no
})}
function storage(method,...args){return new Promise((ok,no)=>{
 let tx=db.transaction('drafts',method.startsWith('get')?'readonly':'readwrite'),req=tx.objectStore('drafts')[method](...args);
 tx.oncomplete=()=>ok(req.result);tx.onabort=no;tx.onerror=no
})}
async function auto(){
 if(!db||!im)return false;
 try{await storage('put',state(),'last');return true}
 catch{say('本机空间不足，草稿未自动保存');return false}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)auto()});
async function drafts(){
 if(!im)return say('请稍候，画布加载中');
 show('我的草稿','<div class="backupTools"><button class="chip" id="backupOut">'+icon('export')+'备份草稿</button><button class="chip" id="backupIn">'+icon('folder')+'导入备份</button></div><p id="draftHint">草稿保存在当前浏览器。换设备、清理缓存或从 Safari 切换至桌面图标前，请先备份。</p><input id="draftName" maxlength="22" placeholder="草稿名称（选填）"><button id="store" class="main">另存当前方案</button><div id="entries"></div>');
 $('backupOut').onclick=()=>backupMenu();
 $('backupIn').onclick=()=>$('backupFile').click();
 if(!db){$('draftHint').textContent='无法写入本机草稿，可备份当前方案并从文件恢复。';$('store').disabled=true;return}
 $('store').onclick=async()=>{
  try{
   let id=Date.now(),name=$('draftName').value.trim()||specs(kind,now());
   let thumb=output(156,0).toDataURL('image/jpeg',.82);
   await storage('put',{id,name,thumb,...state()},id);say('草稿已保存');drafts()
  }catch{say('保存失败，请检查可用空间')}
 };
 const keys=(await storage('getAllKeys')).filter(k=>k!=='last').reverse(),list=$('entries');
 if(!list)return;
 for(let id of keys){
  let d=await storage('get',id);if(!d)continue;
  let row=document.createElement('div');row.className='entry';
  row.innerHTML='<button><img><span><b></b><br><small></small></span></button><button aria-label="删除草稿">'+icon('trash')+'</button>';
  row.querySelector('img').src=d.thumb;row.querySelector('b').textContent=d.name;row.querySelector('small').textContent=new Date(id).toLocaleDateString()+' · '+names[d.kind];
  row.firstChild.onclick=async()=>{try{startChange();await restore(await storage('get',id));closeSheet()}catch{say('无法打开草稿')}};
  row.lastChild.onclick=()=>{
   show('删除这份草稿？','<p>删除后无法恢复，已导出的图片不受影响。</p><div class="choices"><button id="cancel" class="chip">取消</button><button id="delete" class="chip chosen">确认删除</button></div>');
   $('cancel').onclick=drafts;$('delete').onclick=async()=>{await storage('delete',id);drafts()}
  };list.appendChild(row)
 }
}
$('drafts').onclick=drafts;
document.addEventListener('keydown',event=>{if(event.key==='Escape')handleBack()});
async function init(){
 let data;
 try{await openDb();data=await storage('get','last')}catch{say('草稿存储不可用，仍可编辑和导出')}
 async function loadPhotos(){try{photos.push(...await Promise.all(['desk.jpg','shelf.jpg'].map(decode)));if(now().scene===6)render()}catch{}}
 const needsPhoto=data&&data.settings[data.kind].scene===6;
 if(needsPhoto)await loadPhotos();else setTimeout(loadPhotos,350);
 if(data){try{await restore(data);return}catch{say('上次草稿无法读取，已加载示例')}}
 original=await decode(source);im=clean(original,0);controls();render()
}
init().catch(()=>{$('busy').textContent='画布未能加载，请联网后刷新页面'})
