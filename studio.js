'use strict';
const STUDIO_RELEASE='1.2.0';
const onPhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const local=location.protocol==='file:';
let offlineReady=false,reg=null,installer=null,startingUpdate=false;
const status=$('netStatus');
const appIcon=window.guwuMedia?.['apple-touch-icon.png']||'./apple-touch-icon.png';
function refreshStatus(){
 let mode='warn',msg=local?'本机预览':'暂未缓存';
 if(!local){
  if(reg?.waiting){msg='有新版本';mode='update'}
  else if(offlineReady){msg=navigator.onLine?'离线就绪':'离线使用中';mode='done'}
  else if(reg?.installing){msg='缓存中…';mode='busy'}
  else if(!navigator.onLine)msg='等待联网'
 }
 status.textContent=msg;status.dataset.mode=mode;
 if($('infoStatus'))$('infoStatus').textContent=msg+'  ·  v'+STUDIO_RELEASE;
 if($('applyRelease'))$('applyRelease').hidden=!reg?.waiting;
 if($('infoDetail'))$('infoDetail').textContent=local?'这是单文件预览。使用已发布的 HTTPS 链接才能添加到主屏幕并自动更新。':reg?.waiting?'可用的新版本已下载。更新前会保存当前方案。':offlineReady?'编辑器、示例图与桌面背景已缓存。即使未联网，也可继续使用本机图片。':'请联网完成首次加载。网络或浏览器限制可能影响离线缓存。'
}
function checkCache(){
 if(!reg?.active||reg.active.state!=='activated'){refreshStatus();return Promise.resolve(false)}
 return new Promise(resolve=>{
  const ch=new MessageChannel();let timeout=setTimeout(()=>finish(false),12000);
  function finish(ok){clearTimeout(timeout);ch.port1.close();offlineReady=!!ok;refreshStatus();resolve(ok)}
  ch.port1.onmessage=e=>finish(e.data?.ready);
  try{reg.active.postMessage('verify-cache',[ch.port2])}catch{finish(false)}
 })
}
function watchWorker(worker){
 if(!worker)return;
 worker.addEventListener('statechange',()=>{
  if(worker.state==='activated')checkCache();
  setTimeout(refreshStatus,80)
 });
 refreshStatus()
}
async function registerOffline(){
 if(local||!('serviceWorker' in navigator)||!window.isSecureContext){refreshStatus();return}
 try{
  reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  reg.addEventListener('updatefound',()=>watchWorker(reg.installing));
  watchWorker(reg.installing);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(startingUpdate)location.reload();else checkCache()
  });
  if(reg.active)await checkCache();else refreshStatus();
  navigator.serviceWorker.ready.then(checkCache)
 }catch{refreshStatus()}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if($('infoStatus'))appInfo()});
window.addEventListener('appinstalled',()=>{installer=null;if($('infoStatus'))appInfo();say('已添加到桌面')});
window.addEventListener('online',()=>{if(reg)checkCache();else registerOffline()});
window.addEventListener('offline',refreshStatus);
window.addEventListener('pageshow',()=>{if(reg?.active)checkCache()});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'&&reg&&navigator.onLine)reg.update().catch(()=>{})
});
function appInfo(){
 let header=standalone()?'已从桌面打开':onPhone?'添加到 iPhone 或 iPad 主屏幕':'安装到桌面';
 let guide=standalone()?'桌面版与浏览器可能分别保存草稿。可在草稿箱通过备份文件互相迁移。':onPhone?'用 Safari 打开此页，轻点「共享」→「添加到主屏幕」。如有「作为网页 App 打开」，请开启并轻点「添加」。再从新图标联网打开一次，等待离线就绪。':'在 Chrome 或 Edge 菜单选择安装应用。iPhone 请用 Safari 的「共享」→「添加到主屏幕」。安装后联网打开一次，等待离线就绪。';
 show('谷物工坊','<div class="appState"><img id="menuIcon" alt=""><div><b>周边效果图编辑器</b><span id="infoStatus"></span></div></div>'+
 '<section class="infoRow"><h4>'+header+'</h4><p>'+guide+'</p>'+(installer&&!standalone()?'<button class="main" id="installHere">安装谷物工坊</button>':'')+'</section>'+
 '<section class="infoRow"><h4>离线与更新</h4><p id="infoDetail"></p><button class="main" hidden id="applyRelease">保存并更新</button><div class="toolLine">'+(!local?'<button id="checkRelease">检查更新</button>':'')+'<button id="whereBackup">草稿与备份</button></div></section>'+
 '<section class="infoRow"><h4>本机处理</h4><p>导入的插图和草稿只在当前设备处理。清除网站数据会移除草稿，建议定期导出备份文件。</p></section>');
 $('menuIcon').src=appIcon;refreshStatus();
 $('whereBackup').onclick=drafts;
 if($('installHere'))$('installHere').onclick=async()=>{const prompt=installer;if(prompt){installer=null;await prompt.prompt();if($('infoStatus'))appInfo()}};
 if($('checkRelease'))$('checkRelease').onclick=async e=>{
  let b=e.currentTarget;b.disabled=true;b.textContent='检查中…';
  try{
   if(!navigator.onLine)throw new Error();
   if(!reg)await registerOffline();if(!reg)throw new Error();
   await reg.update();if(!reg.installing)await checkCache();
   say(reg.waiting?'新版本可用':reg.installing?'正在下载更新':offlineReady?'当前已是最新版本':'请检查连接或设备存储')
  }catch{say('暂时无法检查，请联网后重试')}
  finally{b.disabled=false;b.textContent='检查更新';refreshStatus()}
 };
 $('applyRelease').onclick=async e=>{
  if(!reg?.waiting){refreshStatus();return}
  e.currentTarget.disabled=true;
  if(!await auto()){say('未保存，请先备份草稿后重开应用');return}
  startingUpdate=true;reg.waiting?.postMessage('activate-update');
  setTimeout(()=>{if(startingUpdate)location.reload()},4000)
 }
}
$('studioMenu').onclick=appInfo;
registerOffline();

function downloadFile(file){
 const a=document.createElement('a'),url=URL.createObjectURL(file);
 a.download=file.name;a.href=url;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),90000)
}
function canSend(file){
 try{return !!navigator.canShare?.({files:[file]})}catch{return false}
}
async function sendFile(file){
 try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')say('无法共享，请改用下载')}
}
function phoneExport(png,name){
 const box=document.createElement('section');box.id='iosSave';box.innerHTML='<div class="cutHead"><strong>保存效果图</strong><button class="main">完成</button></div><img alt="效果图"><div class="iosActions"><button class="chip chosen" id="shareImg">分享或存储图像</button><button class="chip" id="saveImg">下载 PNG</button></div><p>也可长按图片，选择存储到照片。</p>';
 box.querySelector('img').src=png;
 box.querySelector('.main').onclick=()=>box.remove();document.body.appendChild(box);
 const content=atob(png.split(',')[1]),bytes=new Uint8Array(content.length);
 for(let i=0;i<content.length;i++)bytes[i]=content.charCodeAt(i);
 const file=new File([bytes],'谷物工坊-'+name+'.png',{type:'image/png'});
 $('shareImg').hidden=!canSend(file);$('shareImg').onclick=()=>sendFile(file);$('saveImg').onclick=()=>downloadFile(file)
}

// A backup is a small project index plus a deduplicated table of embedded PNGs.
const fileLimit=96*1024*1024;
function backupMenu(){
 show('备份草稿','<p>备份包含图片、轮廓、背面图和六种款式的可编辑参数。</p>'+
 '<button class="saveChoice" id="one"><span><b>当前方案</b><small>包括还没有另存的修改</small></span>'+icon('export')+'</button>'+
 (db?'<button class="saveChoice" id="allDrafts"><span><b>全部草稿</b><small>当前方案和所有已另存版本</small></span>'+icon('export')+'</button>':'')+
 '<p>备份文件里含有原图，请保存在自己的设备上。可在另一设备的「草稿箱 → 导入备份」中恢复。</p><div id="making" role="status"></div>');
 $('one').onclick=()=>makeBackup(false);if($('allDrafts'))$('allDrafts').onclick=()=>makeBackup(true)
}
async function makeBackup(all){
 const outputBox=$('making');
 outputBox.textContent='正在打包图片…';
 for(const btn of document.querySelectorAll('.saveChoice'))btn.disabled=true;
 const docs=[],images=[],byUrl=new Map();let bytes=0;
 function index(url){
  if(url==='moon.png')return -1;
  if(byUrl.has(url))return byUrl.get(url);
  bytes+=url.length;
  if(bytes>fileLimit)throw Error('big');
  const i=images.push(url)-1;byUrl.set(url,i);return i
 }
 function add(s,name){
  let refs={};for(let key of Object.keys(s.layers||{}))refs[key]=index(s.layers[key]);
  docs.push({name,kind:s.kind,remove:s.remove,settings:s.settings,source:index(s.source),layers:refs})
 }
 try{
  add(state(),'当前方案 · '+names[kind]);
  if(all){
   let ids=(await storage('getAllKeys')).filter(k=>k!=='last').reverse();
   if(ids.length>=250)throw Error('big');
   for(let id of ids){
    let s=await storage('get',id);if(s)add(s,s.name);
    if(!outputBox.isConnected)return
   }
  }
  let file=new File([JSON.stringify({format:'guwu-backup',version:1,date:new Date().toISOString(),docs,images})],
   '谷物工坊-'+(all?'全部':'当前')+'-'+new Date().toISOString().slice(0,10)+'.json',{type:'application/json'});
  if(file.size>fileLimit)throw Error('big');if(!outputBox.isConnected)return;
  show('备份已生成','<div class="fileSummary"><strong>'+docs.length+' 份可编辑方案</strong><br>JSON 文件 · '+(file.size<10240?Math.ceil(file.size/1024)+' KB':(file.size/1048576).toFixed(2)+' MB')+'</div>'+
  '<p>请下载到本机，或用系统分享菜单存储到「文件」。</p><button id="downloadBackup" class="main">下载备份</button>'+
  (canSend(file)?'<div class="toolLine"><button id="shareBackup">分享或存储到文件</button></div>':''));
  $('downloadBackup').onclick=()=>downloadFile(file);if($('shareBackup'))$('shareBackup').onclick=()=>sendFile(file)
 }catch(e){
  outputBox.textContent=e.message==='big'?'一次最多 250 份、96 MB，请改为分别备份当前方案。':'生成失败，请重试或分别备份。';
  for(const btn of document.querySelectorAll('.saveChoice'))btn.disabled=false
 }
}

function expectValue(ok){if(!ok)throw Error('invalid')}
function checkedOptions(src,i,base){
 const enums={shape:[...originalShape,'圆形','心形','星形','苹果','椭圆','自定义','圆角方形'],side:['正面','背面'],print:['单面','双面同图','双面异图'],coat:['标准','滴胶','磨砂'],oval:['竖向','横向'],fillMode:['适应','铺满'],cut:['随图轮廓','圆角方形'],tone:['透明','纯色','渐变'],pedestal:['透明','纯色','渐变'],base:['圆形','方形','星空'],ring:['银色','金色'],trim:['金边','银边','无框'],finish:['亮膜','哑膜','细闪','镭射星光']};
 const limits={scene:[0,6],size:[20,400],width:[0,400],x:[-1,1],y:[-1,1],zoom:[20,350],rot:[-180,180],angle:[-30,30],light:[-135,225],edge:[1,5],corner:[0,8],thick:[2,5],safe:[1,8],ink:[0,100],toneDir:[0,360],pedestalDir:[0,360],toneStrength:[10,100],pedestalStrength:[10,100]};
 const result={};
 for(let k of Object.keys(base)){
  const v=src[k];
  if(k==='reverse'){result[k]=checkedOptions(v,i,placement());continue}
  expectValue(typeof v===typeof base[k]);
  if(typeof v==='string'){
   if(enums[k])expectValue(enums[k].includes(v));
   else expectValue(/^#(?:[a-f0-9]{6}|[a-f0-9]{3})$/i.test(v))
  }
  if(typeof v==='number'){
   let [a,b]=limits[k];expectValue(Number.isFinite(v)&&v>=a&&v<=b);
   if(['scene','width','size'].includes(k))expectValue(Number.isInteger(v))
  }
  result[k]=v
 }
 if('width' in result)expectValue(paper(i)?result.width>=20&&result.width<=result.size&&result.width>=result.size*.4:result.width===0);
 return result
}
async function readBackup(file){
 expectValue(file.size<=fileLimit&&file.size>0);
 const data=JSON.parse(await file.text());
 expectValue(data?.format==='guwu-backup'&&data.version===1&&Array.isArray(data.docs)&&data.docs.length>0&&data.docs.length<=250&&Array.isArray(data.images)&&data.images.length<2501);
 const library=data.images;
 for(const url of library){
  expectValue(typeof url==='string'&&url.startsWith('data:image/png;base64,iVBORw0KGgo')&&url.length<35000000);
  const bytes=atob(url.slice(22,54));
  const dimension=j=>bytes.charCodeAt(j)*16777216+bytes.charCodeAt(j+1)*65536+bytes.charCodeAt(j+2)*256+bytes.charCodeAt(j+3);
  expectValue(bytes.slice(12,16)==='IHDR'&&dimension(16)>0&&dimension(16)<=2400&&dimension(20)>0&&dimension(20)<=2400);
  let pic=await decode(url);expectValue(pic.width===dimension(16)&&pic.height===dimension(20))
 }
 function at(n){expectValue(Number.isInteger(n)&&n>=0&&n<library.length);return library[n]}
 let base=defaults(false);
 return data.docs.map(doc=>{
  const kind=doc.kind,remove=doc.remove;expectValue(Number.isInteger(kind)&&kind>=0&&kind<6&&[0,12,32,55].includes(remove));
  const source=doc.source===-1?'moon.png':at(doc.source),layers={};
  for(let k of Object.keys(doc.layers)){expectValue(/^(front|mask[0-4]|back[12])$/.test(k));layers[k]=at(doc.layers[k])}
  expectValue(Array.isArray(doc.settings)&&doc.settings.length===6);
  const settings=doc.settings.map((s,i)=>{
   const v=checkedOptions(s,i,base[i]);
   if(v.shape==='自定义')expectValue(!!layers['mask'+i]);
   if(v.print==='双面异图')expectValue(!!layers['back'+i]);
   return v
  });
  expectValue(typeof doc.name==='string');
  return {name:doc.name.slice(0,60),source,kind,settings,remove,layers}
 })
}
function addRestored(records){
 return new Promise((resolve,reject)=>{
  const t=db.transaction('drafts','readwrite'),store=t.objectStore('drafts');
  t.oncomplete=resolve;t.onerror=t.onabort=reject;
  for(let v of records)store.add(v,v.id)
 })
}
async function importBackup(file){
 if(!file)return;
 show('正在读取备份','<p id="readProgress">正在检查文件和图层，请稍候…</p>');
 const marker=$('readProgress');
 try{
  const list=await readBackup(file);if(!marker.isConnected)return;
  if(!db&&list.length>1)throw Error('no-db');
  show('导入草稿','<div class="fileSummary"><strong>'+list.length+' 份方案</strong><br><span id="firstName"></span></div><p>'+
   (db?'将新增为独立草稿，保留现在的作品。':'当前浏览器无法存储草稿，将在编辑器中打开，可撤销。')+
   '</p><button id="confirmRestore" class="main">'+(db?'导入到草稿箱':'打开方案')+'</button>');
  $('firstName').textContent=list[0].name+(list.length>1?' 等':'');
  $('confirmRestore').onclick=async ev=>{
   let button=ev.currentTarget;button.disabled=true;button.textContent='正在导入…';
   try{
    if(!db){startChange();await restore(list[0]);closeSheet();return}
    const keys=(await storage('getAllKeys')).filter(k=>typeof k==='number');
    const newest=Math.max(Date.now(),...keys)+list.length;
    for(const [i,rec] of list.entries()){
     rec.id=newest-i;
     const img=await decode(rec.layers.front||rec.source);
     const trimmed=clean(img,rec.remove);expectValue(trimmed);
     const tile=canvas(156),g=tile.getContext('2d'),ratio=138/Math.max(trimmed.width,trimmed.height);
     g.fillStyle='#f3efff';g.fillRect(0,0,156,156);
     g.drawImage(trimmed,78-trimmed.width*ratio/2,78-trimmed.height*ratio/2,trimmed.width*ratio,trimmed.height*ratio);
     rec.thumb=tile.toDataURL('image/jpeg',.84);tile.width=1;trimmed.width=1;
     if(!button.isConnected)return
    }
    await addRestored(list);if(button.isConnected){await drafts();say('已导入 '+list.length+' 份，点草稿继续编辑')}
   }catch{button.disabled=false;button.textContent='重新导入';say('导入失败，请检查文件与可用存储空间')}
  }
 }catch(e){
  if(!marker.isConnected)return;
  marker.textContent=e.message==='no-db'?'当前浏览器无法保存多份草稿，请换用普通浏览模式。':file.size>fileLimit?'文件超过 96 MB，请分别备份。':'无法读取该文件。请选择由谷物工坊导出的 JSON 备份。';
  $('title').textContent='未导入任何草稿'
 }
}
$('backupFile').onchange=e=>{let f=e.target.files[0];e.target.value='';importBackup(f)};
