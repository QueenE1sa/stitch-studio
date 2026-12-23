(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const art=$('#art'),view=$('#viewport'),sheet=$('#sheet'),frame=$('#frame'),dlg=$('#dialog'),T=window.Thread;
const icons={
  loupe:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6M10 7v6',
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M6 6l12 12M18 6 6 18',
  undo:'M9 5 4 10l5 5M4 10h10c4.5 0 6 2.4 6 6v2',redo:'M15 5l5 5-5 5M20 10H10c-4.5 0-6 2.4-6 6v2',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.2 9a2.9 2.9 0 1 1 4.8 2.3c-1.8 1.1-2 1.5-2 2.6M12 17h.01',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 1 1 1h14q1 0 1-1v-4',
  upload:'M12 15V3m-5 5 5-5 5 5M4 15v4q0 1 1 1h14q1 0 1-1v-4',
  edit:'M4 16 16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14 6l4 4',
  replace:'M3 8h17l-4-4M21 16H4l4 4',newLayer:'m3 9 9-5 9 5-9 5zM3 14l9 5 2-1M19 14v7m-3.5-3.5h7',
  ratio:'M6 2v20M18 2v20M2 5h20M2 19h20',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
  compare:'M12 2v20M8 4H4v16h4M16 4h4v16h-4',expand:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',
  image:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM4 17l5-5 3 3 4-5 5 6M10 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  center:'M12 2v5m0 10v5M2 12h5m10 0h5M4 4h16v16H4zM12 11v2m-1-1h2',
  flip:'M12 2v3m0 3v3m0 3v3m0 3v2M8 5 2 18h6zM16 5l6 13h-6z',
  rotate:'M4 10a8 8 0 1 1 1 7M4 4v6h6',copy:'M9 9h11v12H9zM15 6V3H3v12h3',
  trash:'M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7m4-7v7',
  eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  off:'m3 3 18 18M6 7q-2 1-4 5 7 11 15 6M10 5q7-1 12 7l-2 3M9 10a3 3 0 0 0 5 4',
  tiles:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
  type:'M4 7V4h16v3m-8-3v16m-4 0h8',reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  pin:'m4 20 4-7 10-10c3-2 5 1 3 3L11 16zM16 8l2-2',
  swatch:'M4 9h16v10H4zM7 9V6h12v3M10 6V3h8v3'
};
const ic=(k,n=1.7)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n}" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cl=(n,a,b)=>Math.min(b,Math.max(a,n)),wrap=n=>((n+540)%360+360)%360-180;
const act=(id)=>$('[data-act="'+id+'"]');
$$('[data-icon]').forEach(b=>{b.insertAdjacentHTML('afterbegin',ic(b.dataset.icon));if(b.title&&!b.textContent)b.setAttribute('aria-label',b.title)});
const swatches=['#ffffff','#222122','#e43429','#e67498','#f39b29','#f6d451','#65a181','#3969d9','#9167bd'];
const builtin=[...window.animals,...window.botanics,...window.ornaments].map(o=>({id:o.id,name:o.name,cat:o.cat,src:'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(o.svg)}));
const first=['a-admiral','f-b01','a-swallow','f-v01','o-cn1','f-b03','a-swallowtail','f-b04','a-crane','o-key9','o-snow1','o-fe3','f-b02','a-koi','f-v02','o-cn20','a-luna','f-v03','o-cn10','a-bee','o-fe1','f-b05','o-cn19','o-snow4'];
const library=[...first.map(id=>builtin.find(o=>o.id===id)).filter(Boolean),...builtin.filter(o=>!first.includes(o.id))];
const categories=['全部','花卉','藤蔓','动物','中式','铁艺','钥匙','雪花','自定义'];
let custom=[],category='全部',append=false,seq=0,zoom=1,panX=0,panY=0,showFrame=false,compare=false,space=false,raf=0,turn=0,toastTimer,drag=null,editBefore=null,detailsOpen=false,resetWheel;
let defaults=[{name:'海风',src:window.portrait}];
const photo=(o)=>({uid:++seq,type:'photo',...o,x:.5,y:.5,size:100,angle:0,flip:false,visible:true,opacity:100,bw:false,border:0});
const motif=(o)=>({uid:++seq,type:'pattern',...o,x:.5,y:.5,size:64,angle:0,flip:false,visible:true,opacity:100,stitch:'cross',count:o.cat==='文字'?108:64,cut:32,weight:31,color:'#e43429',end:'#ffc834',gradient:false,direction:90,sym:'none',thread:true,woven:true,loft:62,shadow:50});
const sample=()=>({...motif(library[0]),size:80,x:.5,y:.661,count:69,weight:33});
let doc={w:900,h:1200,paper:'#efe7d6',layers:[photo(defaults[0]),sample()]},active=doc.layers[1].uid;
const selected=()=>doc.layers.find(l=>l.uid===active);
const history=[],future=[];
const snap=()=>({d:{...doc,layers:doc.layers.map(l=>({...l}))},a:active,name:$('#title').value});
function status(){
  const l=selected(),i=doc.layers.indexOf(l);
  act('undo').disabled=!history.length;act('redo').disabled=!future.length;
  for(const b of ['flip','center','rotate','copy','remove'])act(b).disabled=!l;
  act('raise').disabled=i<0||i===doc.layers.length-1;act('lower').disabled=i<=0;
  act('compare').classList.toggle('chosen',compare||space);
  act('compare').setAttribute('aria-pressed',String(compare||space));
}
function remember(s){if(!s)return;history.push(s);if(history.length>55)history.shift();future.length=0;status()}
function finish(){if(editBefore){remember(editBefore);editBefore=null}clearTimeout(resetWheel)}
function change(fn,show=false){
  finish();const before=snap();fn();remember(before);showFrame=show;compare=false;refresh();
}
function restore(a,b){
  finish();if(!a.length)return;b.push(snap());const v=a.pop();doc=v.d;active=v.a;title.value=v.name;titleWidth();showFrame=compare=false;refresh();
}
function toast(text){
  const n=$('#notice');n.textContent=text;n.classList.add('show');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>n.classList.remove('show'),2300);
}
const fit=()=>{
  const w=view.clientWidth,h=view.clientHeight,k=Math.max(.001,Math.min((w-36)/doc.w,(h-14)/doc.h))*zoom;
  panX=cl(panX,-Math.max(0,k*doc.w-w+50)/2,Math.max(0,k*doc.w-w+50)/2);panY=cl(panY,-Math.max(0,k*doc.h-h+50)/2,Math.max(0,k*doc.h-h+50)/2);
  Object.assign(sheet.style,{width:doc.w*k+'px',height:doc.h*k+'px',left:`calc(50% + ${panX}px)`,top:`calc(50% + ${panY}px)`});
  $('#zoom').textContent=Math.round(zoom*100)+'%';act('out').disabled=zoom<=.5;act('in').disabled=zoom>=3;
};
function bounding(){
  const l=selected();frame.hidden=!l||!showFrame||!l.visible||space||compare;if(frame.hidden)return;
  const {w,h}=T.box(l,doc.w,doc.h);
  Object.assign(frame.style,{width:w/doc.w*100+'%',height:h/doc.h*100+'%',left:l.x*100+'%',top:l.y*100+'%',transform:`translate(-50%,-50%) rotate(${l.angle}deg)`});
}
function paint(){
  if(raf)return;raf=requestAnimationFrame(()=>{
    raf=0;const k=cl(Math.ceil(sheet.clientWidth*devicePixelRatio/doc.w*2)/2,1.5,2.5);
    T.render(art,doc,compare||space?'photo':'all',active,k);bounding();
  });
}
async function reload(){
  const i=++turn;
  try{await Promise.all(doc.layers.map(l=>T.load(l.src)));if(i===turn){T.retain(doc.layers);paint()}}catch(e){toast(e.message)}
}
function refresh(){
  $('#ratio').value=doc.w/Tcommon(doc.w,doc.h)+':'+doc.h/Tcommon(doc.w,doc.h);
  $('#dims').textContent=doc.w+' × '+doc.h;
  fit();layers();settings();markPick();status();reload();
}
function Tcommon(a,b){return b?Tcommon(b,a%b):a}
function markPick(){
  const cur=selected();
  $$('.tile').forEach(c=>{const match=c.dataset.id===cur?.id;c.classList.toggle('selected',match);c.firstChild.setAttribute('aria-pressed',String(match))});
  $$('#mode button').forEach((b,i)=>{b.classList.toggle('chosen',i===+append);b.setAttribute('aria-pressed',String(i===+append))});
}
function shelf(){
  $('#total').textContent=library.length+custom.length;
  $('#categories').innerHTML=categories.map(k=>`<button data-cat="${k}" class="${k===category?'active':''}" aria-pressed="${k===category}">${k}</button>`).join('');
  const arr=[...custom,...library].filter(o=>category==='全部'||o.cat===category);
  $('#shelf').innerHTML=arr.length?`<div class="tiles">${arr.map(o=>`<div class="tile" data-id="${o.id}"><button class="pick" data-pick="${o.id}" title="${esc(o.name)}" aria-label="${esc(o.name)}"><img src="${o.src}" alt="" draggable="false" loading="lazy"></button>
    <button class="over" data-extra="${o.id}" title="叠加此图案">${ic('plus')}</button>${o.cat==='自定义'?`<button class="del" data-del="${o.id}" title="移出图库">${ic('close')}</button>`:''}</div>`).join('')}</div>`:
    `<div class="empty">${ic('tiles')}<p>把线稿、标志或文字变成绣样<br>导入后保存在本机浏览器</p><button class="thin" data-act="import">导入图案</button></div>`;
  $('#shelf').scrollTop=0;markPick();
}
function layers(){
  const list=$('#layers'),sy=list.scrollTop;$('#layerCount').textContent=doc.layers.length;
  list.innerHTML=doc.layers.slice().reverse().map(l=>`<div class="layer ${l.uid===active?'active':''} ${l.visible?'':'muted'}">
    <button data-layer="${l.uid}" title="${esc(l.name)}" aria-pressed="${l.uid===active}"><img class="thumb ${l.type==='pattern'?'line':''}" alt=""><b>${esc(l.type==='photo'?'照片 · '+l.name:l.name)}</b>${l.color?`<i class="chip" style="background:${l.color}"></i>`:''}</button>
    <button data-vis="${l.uid}" title="${l.visible?'隐藏':'显示'}图层">${ic(l.visible?'eye':'off')}</button></div>`).join('')||'<p class="minihelp">选择图案或导入照片开始创作</p>';
  $$('[data-layer]').forEach(b=>b.firstElementChild.src=doc.layers.find(l=>l.uid===+b.dataset.layer).src);
  list.scrollTop=sy;const row=$('.layer.active');if(row){const a=row.getBoundingClientRect(),b=list.getBoundingClientRect();if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;if(a.top<b.top)list.scrollTop+=a.top-b.top}
}
const labels={cross:'十字绣',plus:'正十字',dot:'网点',square:'方格'};
function stitchIcon(k){
  let s='';for(let i of [4,12,20])for(let j of [4,12,20]){
    s+=k==='dot'?`<circle cx="${i}" cy="${j}" r="2.9"/>`:k==='square'?`<rect x="${i-3}" y="${j-3}" width="6" height="6"/>`:`<path d="M${i-3} ${j-3}l6 6m-6 0 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" transform="rotate(${k==='plus'?45:0} ${i} ${j})"/>`;
  }
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">${s}</svg>`;
}
const range=(l,k,label,min,max,unit='')=>`<label class="row"><span>${label}</span><input aria-label="${label}" data-prop="${k}" data-unit="${unit}" type="range" min="${min}" max="${max}" value="${l[k]}" style="--v:${(l[k]-min)*100/(max-min)}%"><output>${l[k]}${unit}</output></label>`;
const threadControls=l=>range(l,'loft','蓬松度',0,100,'%')+range(l,'shadow','阴影深度',0,100,'%');
const toggle=(l,k,label)=>`<label class="colorMode">${label}<input data-prop="${k}" class="switch" type="checkbox" ${l[k]?'checked':''}></label>`;
const hex=(k,c)=>`<div class="hex"><label style="background:${c}"><input type="color" aria-label="选择颜色" data-prop="${k}" value="${c}"></label><input type="text" maxlength="7" aria-label="十六进制颜色" data-hex="${k}" value="${c.toUpperCase()}"></div>`;
const colors=(k,c)=>`<div class="swatches">${swatches.map(v=>`<button class="${v===c?'selected':''}" data-c="${k}" data-color="${v}" aria-label="${v}" style="--color:${v}"></button>`).join('')}<label class="wheel ${!swatches.includes(c)?'selected':''}"><input data-prop="${k}" type="color" aria-label="自定义颜色" value="${c}"></label></div>`;
const paper=()=>`<section><div class="hrow"><h3>画布底色</h3>${hex('paper',doc.paper)}</div>${colors('paper',doc.paper)}</section>`;
const placement=l=>`<section><details class="placement" ${detailsOpen?'open':''}><summary>大小与位置 ${ic('down')}</summary>
  ${range(l,'size','缩放',5,250,'%')}${range(l,'angle','旋转',-180,180,'°')}
  ${range({px:Math.round(l.x*100)},'px','水平',-50,150,'%')}${range({py:Math.round(l.y*100)},'py','垂直',-50,150,'%')}
  <div class="hrow"><small class="mutedText">拖动定位 · 滚轮缩放</small><button class="thin" data-act="reset">重置位置</button></div></details></section>`;
function settings(){
  const l=selected(),node=$('#settings');
  if(!l){node.innerHTML=paper()+'<section><button class="thin" data-act="extraPicture">添加照片</button></section>';return}
  if(l.type==='pattern'){
    node.innerHTML=`<section><div class="hrow"><h3>刺绣样式</h3>${toggle(l,'woven','织线质感')}</div>
    <div class="styles">${Object.keys(labels).map(k=>`<button data-stitch="${k}" class="${k===l.stitch?'selected':''}" aria-pressed="${k===l.stitch}">${stitchIcon(k)}${labels[k]}</button>`).join('')}</div>
    ${range(l,'count','针脚密度',15,180)}${range(l,'weight','粗细',10,66,'%')}${l.woven?threadControls(l):''}${range(l,'opacity','不透明度',0,100,'%')}
    <div class="hrow stitchDetail">${!l.woven&&['cross','plus'].includes(l.stitch)?toggle(l,'thread','细线高光'):'<span></span>'}
      <button data-act="loupe" class="thin">${ic('loupe')} 查看针脚</button></div></section>
    <section><div class="hrow"><h3>绣线颜色</h3>${toggle(l,'gradient','渐变')}${hex('color',l.color)}</div>${colors('color',l.color)}
      ${l.gradient?`<div class="hrow" style="margin-top:17px"><span class="mutedText">终点色</span>${hex('end',l.end)}</div>${colors('end',l.end)}${range(l,'direction','渐变方向',-180,180,'°')}`:''}</section>
    <section><h3>对称方式</h3><div class="segments">${Object.entries({none:'无',lr:'左右',ud:'上下',both:'四向'}).map(([k,v])=>`<button data-sym="${k}" class="${l.sym===k?'chosen':''}">${v}</button>`).join('')}</div></section>${placement(l)}
    <section><h3>取样细节</h3>${range(l,'cut','取样阈值',1,95,'%')}<p class="minihelp">调低阈值可以保留更多细线，调高可以减少杂点。</p></section>`;
  }else{
    node.innerHTML=`<section><div class="hrow"><h3>照片</h3><button class="thin" data-act="picture">${ic('upload')} 更换照片</button></div>
    <div class="samples">${defaults.map((o,i)=>`<button data-bg="${i}" class="${l.src===o.src?'selected':''}" title="${o.name}"><img alt="${o.name}"></button>`).join('')}<button data-act="solid" title="隐藏照片，显示画布底色" style="background:${doc.paper}">纯色</button></div>
    <div class="hrow"><h3>照片样式</h3>${toggle(l,'bw','黑白')}</div>${range(l,'border','白边',0,72)}${range(l,'opacity','不透明度',0,100,'%')}
    <div class="hrow" style="margin-top:12px"><button class="thin" data-act="collage">留白拼贴</button><button class="thin" data-act="reset">铺满画布</button></div></section>${paper()}${placement(l)}`;
    $$('[data-bg] img').forEach((im,i)=>im.src=defaults[i].src);
  }
  const d=$('.placement');if(d)d.ontoggle=()=>{if(d.isConnected)detailsOpen=d.open};
}


function choose(id,outline=true){
  finish();active=id;showFrame=outline;compare=false;layers();settings();markPick();status();paint();
}
function mobile(lib){$('main').classList.toggle('lib',lib);$$('#mobile button').forEach(b=>b.classList.toggle('active',b.dataset.act===(lib?'goLib':selected()?.type==='photo'?'goPhoto':'goStyle')))}
function putPattern(o,extra=false){
  if(!o)return;const l=selected();
  const add=extra||append||l?.type!=='pattern';
  change(()=>{
    if(add){
      const p=motif(o);const n=doc.layers.filter(t=>t.type==='pattern').length;
      if(n){p.size=43;p.x=n%2?.32:.68;p.y=.30+((n-1)%4)*.1}
      doc.layers.push(p);active=p.uid;
    }else{
      Object.assign(l,o,{visible:true});
      if(o.text)l.count=118;else delete l.text;
    }
  });
  if(add)toast('已叠加「'+o.name+'」');
}
let addingPhoto=false;
function putPhoto(o,extra=false){
  const l=selected()?.type==='photo'?selected():doc.layers.find(p=>p.type==='photo');
  change(()=>{
    if(extra||!l){
      const p=photo(o);if(extra&&l){p.size=50;p.border=12;p.x=.42;p.y=.4}
      const index=doc.layers.findIndex(t=>t.type==='pattern');
      doc.layers.splice(index<0?doc.layers.length:index,0,p);active=p.uid;
    }else{
      Object.assign(l,o,{visible:true});active=l.uid;
    }
  });mobile(false);$('#options').scrollTop=0;
}
function rm(){
  if(!selected())return;
  change(()=>{const i=doc.layers.indexOf(selected());doc.layers.splice(i,1);active=doc.layers[Math.max(0,i-1)]?.uid});mobile(false);
}
function duplicate(){
  const l=selected();if(!l)return;change(()=>{
    const n={...l,uid:++seq,x:l.x>.85?l.x-.06:l.x+.06,y:l.y>.85?l.y-.06:l.y+.06,visible:true};
    doc.layers.splice(doc.layers.indexOf(l)+1,0,n);active=n.uid;
  },true);
}
function mod(obj,show=false){const l=selected();if(l)change(()=>Object.assign(l,obj),show)}
function sync(){
  const l=selected();if(!l)return;
  $$('#settings input[type=range]').forEach(b=>{
    const k=b.dataset.prop,v=k==='px'?Math.round(l.x*100):k==='py'?Math.round(l.y*100):l[k];
    b.value=v;b.nextElementSibling.textContent=v+b.dataset.unit;
    b.style.setProperty('--v',(b.value-b.min)*100/(b.max-b.min)+'%');
  });
}
function recolor(k,c){
  const l=selected();if(k==='paper')doc.paper=c;else if(l)l[k]=c;
  $$('[data-prop="'+k+'"]').forEach(b=>{b.value=c;if(b.parentElement.closest('.hex'))b.parentElement.style.background=c;else b.parentElement.classList.toggle('selected',!swatches.includes(c))});
  $('[data-hex="'+k+'"]').value=c.toUpperCase();$$('[data-c="'+k+'"]').forEach(b=>b.classList.toggle('selected',b.dataset.color===c));
  if(k==='color'&&$('.layer.active .chip'))$('.layer.active .chip').style.background=c;
  if(k==='paper'&&act('solid'))act('solid').style.background=c;
}
$('#settings').oninput=e=>{
  const b=e.target,k=b.dataset.prop,l=selected();if(!k)return;
  if(b.type==='checkbox'){mod({[k]:b.checked});return}
  editBefore??=snap();compare=showFrame=false;
  if(b.type==='color')recolor(k,b.value);
  else if(l){
    if(k==='px'||k==='py')l[k[1]]=b.value/100;else l[k]=+b.value;
    if(['px','py','size','angle'].includes(k))showFrame=true;
    sync();
  }
  status();paint();
};
$('#settings').onchange=e=>{
  const b=e.target,k=b.dataset.hex;
  if(k){
    const c=b.value.trim().toLowerCase().replace(/^#/,'');
    if(/^[\da-f]{6}$/.test(c)){editBefore??=snap();recolor(k,'#'+c);paint()}
    else{b.value=(k==='paper'?doc.paper:selected()[k]).toUpperCase();toast('请输入 6 位颜色值')}
  }
  finish();
};
$('#ratio').onchange=e=>{
  const [a,b]=e.target.value.split(':').map(Number),m=Math.round(1200/Math.max(a,b));
  change(()=>{doc.w=a*m;doc.h=b*m;zoom=1;panX=panY=0});
};
function modal(title,html){
  $('#dialogTitle').textContent=title;$('#dialogBody').innerHTML=html;
  if(!dlg.open)dlg.showModal();
}
const card=(a,i,name,desc)=>`<button data-act="${a}">${ic(i)}<span>${name}<small>${desc}</small></span></button>`;
function addDialog(){
  modal('添加图层',`<div class="cards">${card('startAdd','tiles','添加图案','从图库选择一个新花型')}${card('extraPicture','image','添加照片','在现有画面上拼贴照片')}${card('extraText','type','文字刺绣','把汉字、字母或数字做成针脚')}</div>`);
}
function importDialog(){
  modal('导入图案',`<div class="cards">${card('imagePattern','upload','上传图案','PNG、JPG、SVG 等，推荐透明图或线稿')}${card('text','type','文字刺绣','输入文字，选择字形')}</div><p class="minihelp" style="margin:16px 0 0">确认后自动加入本机浏览器的「自定义」图库。</p>`);
}
function help(){
  modal('绣迹 · 使用指南',`<h3>从一张照片开始</h3><p>点画布下的「换照片」，也可以把图片拖到画布上。选中照片图层后，可用「留白拼贴」添加相纸边框，调整位置和底色。</p>
  <h3>选择或叠加图案</h3><p>选中绣样，点图库可以替换花型。点「叠加图案」后再选花型，或按住 Shift 点选，就会新建一层。「导入图案」支持自己的图和文字。</p>
  <h3>织线质感</h3><p>选中绣样后，用「织线质感」切换材质，增加蓬松度可以让绣线更饱满。「阴影深度」向左调浅、向右加深，50% 为原来的效果。点「查看针脚」可以拖动对比同一处的细节。PNG 和 JPG 会保留纤维，SVG 输出平面路径。</p><h3>移动与缩放</h3><p>点图层或画面选中，拖动定位，拉角点缩放，顶部圆钮旋转。滚轮可缩放选中图层，方向键可微调。对称以画布中线为轴。按住 Alt 拖动画布平移视图，按住空格看底图，Esc 收起选框。</p>
  <h3>保存</h3><p>所有图片都在本机处理。自定义图案保存在当前浏览器，清理浏览数据可能会移除它们。点击顶部「示例与工程」可保存或打开本地工程，关闭前请主动保存。此工具用于平面设计，不生成绣花机针法文件。</p>`);
}
const storage='xiuji.custom.1';
function saveCustom(){
  try{localStorage.setItem(storage,JSON.stringify(custom));return true}catch{return false}
}
function storePattern(src,name,isText=false,extra=false){
  const obj={id:'u'+Date.now(),name,cat:'自定义',src,text:isText};
  custom.unshift(obj);const ok=saveCustom();category='自定义';shelf();dlg.close();putPattern(obj,extra);toast(ok?'已加入「自定义」图库':'本地存储不可用或已满，本次打开期间可用');
}
function initCustom(){
  try{custom=(JSON.parse(localStorage.getItem(storage)||'[]')).filter(t=>/^u\d+$/.test(t.id)&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(t.src)).map(t=>({id:t.id,src:t.src,name:String(t.name),cat:'自定义',text:!!t.text}))}catch{}
}
function cropMask(c){
  const {width:w,height:h}=c,p=c.getContext('2d').getImageData(0,0,w,h).data;
  let left=w,top=h,right=-1,bot=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[4*(y*w+x)+3]>64){
    if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bot)bot=y;
  }
  if(right<0)return null;
  const W=right-left+1,H=bot-top+1,m=Math.ceil(Math.max(W,H)*.03),out=T.rect(W+2*m,H+2*m);
  out.getContext('2d').drawImage(c,left,top,W,H,m,m,W,H);return out.toDataURL('image/png');
}
function textDialog(extra=false){
  modal('文字刺绣',`<div class="importbox"><canvas width="1200" height="430" id="letters"></canvas></div>
    <input id="words" aria-label="刺绣文字" maxlength="18" type="text" value="绣迹"><label class="row"><span>字体</span><select id="family"><option value="serif">宋体</option><option value="sans-serif">黑体</option><option value="cursive">楷体</option><option value="italic">西文斜体</option></select></label><button id="make" class="wide primary">加入图库并使用</button>`);
  const c=$('#letters'),ctx=c.getContext('2d',{willReadFrequently:true});
  function draw(){
    const font={serif:'bold 320px "Songti SC",SimSun,serif','sans-serif':'bold 320px "PingFang SC",sans-serif',cursive:'320px "Kaiti SC",KaiTi,cursive',italic:'italic bold 320px Georgia,serif'}[$('#family').value];
    ctx.clearRect(0,0,c.width,c.height);ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
    const str=$('#words').value.trim();const k=Math.min(1,1080/Math.max(ctx.measureText(str).width,1));
    ctx.save();ctx.translate(600,217);ctx.scale(k,k);ctx.fillText(str,0,0);ctx.restore();$('#make').disabled=!str;
  }
  $('#words').oninput=$('#family').onchange=draw;draw();$('#words').select();
  $('#make').onclick=()=>{const m=cropMask(c);if(m)storePattern(m,$('#words').value.trim(),true,extra)};
}
async function dataFile(file){
  if(!file||file.size>45*1024*1024)throw Error('请使用小于 45 MB 的图片');
  const src=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>fail(Error('文件读取失败'));r.readAsDataURL(file)});
  const img=new Image();img.src=src;await img.decode();if(!img.naturalWidth)throw Error('不支持这种图片格式');
  return img;
}
function resizeImage(im,max,read=false){
  const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=T.rect(Math.max(1,Math.round(im.naturalWidth*k)),Math.max(1,Math.round(im.naturalHeight*k)));
  const ctx=c.getContext('2d',{willReadFrequently:read});ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,c.width,c.height);return c;
}
function filename(f){return f.name.replace(/\.[^./]+$/,'').slice(0,25)||'图片'}
async function usePhoto(file,add){
  try{
    const im=await dataFile(file),c=resizeImage(im,4800);
    const src=(im.naturalWidth<=4800&&im.naturalHeight<=4800&&/image\/(jpeg|png|webp)/.test(file.type))?im.src:c.toDataURL('image/png');
    await T.load(src);if(dlg.open)dlg.close();putPhoto({src,name:filename(file)},add);
  }catch(e){if(dlg.open)dlg.close();toast(e.message)}
}
async function importMask(file){
  try{
    const im=await dataFile(file),original=resizeImage(im,1100,true);
    const w=original.width,h=original.height,p=original.getContext('2d').getImageData(0,0,w,h).data;
    let clear=0;for(let i=3;i<p.length;i+=4)if(p[i]<32)clear++;
    modal('提取自定义图案',`<div class="importbox checks"><canvas id="mask" width="${w}" height="${h}"></canvas></div>
      <label class="row"><span>提取区域</span><select id="extract"><option value="dark">深色区域</option><option value="light">浅色区域</option><option value="alpha">保留不透明部分</option></select></label>
      ${range({t:145},'t','阈值',1,254)}<button id="make" class="wide primary">加入图库并使用</button>`);
    const c=$('#mask'),ctx=c.getContext('2d',{willReadFrequently:true}),px=ctx.createImageData(w,h),r=$('#dialog [data-prop=t]'),how=$('#extract');
    if(clear>w*h*.06)how.value='alpha';
    function apply(){
      const t=+r.value;r.nextElementSibling.textContent=t;r.style.setProperty('--v',t/2.55+'%');
      let n=0;
      for(let i=0;i<p.length;i+=4){
        const v=p[i]*.299+p[i+1]*.587+p[i+2]*.114;
        const a=how.value==='alpha'?p[i+3]>t:how.value==='dark'?v<t:v>t;
        px.data[i+3]=a?p[i+3]:0;if(px.data[i+3]>64)n++;
      }
      ctx.putImageData(px,0,0);$('#make').disabled=!n;$('#make').textContent=n?'加入图库并使用':'没有选中区域，请调整阈值';
    }
    r.oninput=how.onchange=apply;apply();
    $('#make').onclick=()=>{const src=cropMask(c);if(src)storePattern(src,filename(file))};
  }catch(e){dlg.close();toast(e.message)}
}
$('#photos').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)usePhoto(f,addingPhoto)};
$('#patterns').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importMask(f)};
function fileChoice(f){
  if(!f)return;
  modal('如何使用这张图片？',`<div class="cards">${card('asPhoto','image','作为照片','替换当前照片')}${card('asExtra','newLayer','添加照片','保留已有照片，另加一层')}${card('asMotif','tiles','提取图案','转换成可换色的针脚')}</div>`);
  act('asPhoto').onclick=()=>usePhoto(f,false);act('asExtra').onclick=()=>usePhoto(f,true);act('asMotif').onclick=()=>importMask(f);
}
window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('#drop').hidden=false}});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#drop').hidden=true});
window.addEventListener('drop',e=>{e.preventDefault();$('#drop').hidden=true;fileChoice(e.dataTransfer.files[0])});
window.addEventListener('paste',e=>{if(!dlg.open&&e.clipboardData.files.length)fileChoice(e.clipboardData.files[0])});


// Re-render only the selected crop at full thread detail. Preview changes
// live here until the user explicitly applies them to the current layer.
async function openLoupe(){
  const source=selected();
  if(!source||source.type!=='pattern')return;
  if(!source.visible||source.opacity===0){toast('请先显示这个图层，并将不透明度调到 0 以上');return}
  const l={...source}, W=doc.w,H=doc.h;
  await Promise.all(doc.layers.map(t=>T.load(t.src)));
  if(source!==selected())return;
  const z=T.box(l,W,H),co=Math.cos(z.angle),si=Math.sin(z.angle);
  let cx,cy,best=Infinity;
  for(const [i,j] of z.grid.pts){
    const ux=(l.flip?-i:i)*z.u,uy=j*z.u;
    const x=z.x+ux*co-uy*si,y=z.y+ux*si+uy*co;
    if(x<0||x>W||y<0||y>H)continue;
    const dist=(x-z.x)**2+(y-z.y)**2;
    if(dist<best){best=dist;cx=x;cy=y}
  }
  if(!Number.isFinite(best)){toast('当前画面没有可见针脚，请先调整图案位置或取样阈值');return}
  const preview={...doc,layers:doc.layers.map(t=>t===source?l:t)};
  modal('针脚特写',`<div class="loupe">
    <canvas id="macro" width="864" height="600" aria-label="针脚放大图，拖动可查看其他位置"></canvas>
    <div class="hrow"><small>拖动画面查看其他位置</small><div class="zoom">
      <button id="further" title="缩小特写">${ic('minus')}</button><button id="normal" title="恢复初始倍率"></button><button id="closer" title="放大特写">${ic('plus')}</button>
    </div></div>
    <div class="segments"><button id="flat">原效果</button><button id="felt">织线质感</button></div>
    ${threadControls(l)}
    <button id="adopt" class="primary wide">应用到当前图层</button></div>`);
  const c=$('#macro'),sliders=$$('#dialog input[type=range]'),startX=cx,startY=cy;
  const levels=[18,13,9,6,4];let level=2,w,h,dragStart,pending=false;
  function repaint(){
    if(pending)return;pending=true;
    requestAnimationFrame(()=>{
      pending=false;if(!c.isConnected||!dlg.open)return;
      w=Math.min(W,H*c.width/c.height,z.u*levels[level]);h=w*c.height/c.width;
      cx=cl(cx,w/2,W-w/2);cy=cl(cy,h/2,H-h/2);
      T.render(c,preview,'all',l.uid,1,{x:cx-w/2,y:cy-h/2,w,h});
      $('#normal').textContent=Math.round(levels[2]*100/levels[level])+'%';
      $('#further').disabled=level===0;$('#closer').disabled=level===levels.length-1;
    });
  }
  function switchTo(value){
    l.woven=value;
    for(const b of [$('#flat'),$('#felt')]){
      const chosen=value===(b.id==='felt');b.classList.toggle('chosen',chosen);b.setAttribute('aria-pressed',String(chosen));
    }
    for(const slider of sliders){
      slider.disabled=!value;slider.parentElement.style.opacity=value?'1':'.48';
    }
    repaint();
  }
  $('#flat').onclick=()=>switchTo(false);$('#felt').onclick=()=>switchTo(true);
  $('#further').onclick=()=>{level=Math.max(0,level-1);repaint()};
  $('#closer').onclick=()=>{level=Math.min(levels.length-1,level+1);repaint()};
  $('#normal').onclick=()=>{level=2;cx=startX;cy=startY;repaint()};
  c.onpointerdown=e=>{
    e.preventDefault();c.setPointerCapture(e.pointerId);
    dragStart={x:e.clientX,y:e.clientY,cx,cy,k:w/c.clientWidth};
  };
  c.onpointermove=e=>{
    if(!dragStart)return;
    cx=dragStart.cx+(dragStart.x-e.clientX)*dragStart.k;
    cy=dragStart.cy+(dragStart.y-e.clientY)*dragStart.k;repaint();
  };
  c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>{dragStart=null};
  for(const slider of sliders)slider.oninput=()=>{
    l[slider.dataset.prop]=+slider.value;
    slider.style.setProperty('--v',slider.value+'%');
    slider.nextElementSibling.textContent=slider.value+'%';repaint();
  };
  $('#adopt').onclick=()=>{
    dlg.close();
    const material={woven:l.woven,loft:l.loft,shadow:l.shadow};
    if(source===selected()&&Object.keys(material).some(k=>source[k]!==material[k]))mod(material);
  };
  switchTo(!!l.woven);
}
function download(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function exportDialog(){
  if(dlg.open)dlg.close();finish();showFrame=compare=space=false;paint();status();
  await Promise.all(doc.layers.map(l=>T.load(l.src)));
  const needle=doc.layers.some(l=>l.visible&&l.type==='pattern');
  modal('导出作品',`<div class="importbox checks"><canvas id="preview"></canvas></div>
    <label class="row"><span>导出内容</span><select id="part"><option value="all">完整画面</option><option value="thread" ${needle?'':'disabled'}>全部绣样 · 透明底</option><option value="one" ${selected()?.visible&&selected().type==='pattern'?'':'disabled'}>当前绣样 · 透明底</option></select></label>
    <label class="row"><span>文件格式</span><select id="format"><option value="png">PNG</option><option value="jpg">JPG</option><option value="svg" ${needle?'':'disabled'}>SVG · 矢量绣样</option></select></label>
    <label class="row"><span>导出尺寸</span><select id="resolution">${[1,2,3,4].map(k=>`<option value="${k}" ${k===2?'selected':''}>${k}×　${doc.w*k} × ${doc.h*k} px</option>`).join('')}</select></label>
    <p id="exportTip"></p><button id="save" class="primary wide">${ic('download')} 保存到本机</button><p role="alert" hidden></p>`);
  const part=$('#part'),format=$('#format'),res=$('#resolution'),btn=$('#save');
  function preview(e){
    if(e?.target===format&&format.value==='svg'&&part.value==='all')part.value='thread';
    if(part.value==='all'&&format.value==='svg'||part.value!=='all'&&format.value==='jpg')format.value='png';
    format.querySelector('[value=jpg]').disabled=part.value!=='all';res.disabled=format.value==='svg';
    $('#exportTip').textContent=format.value==='svg'?'SVG 保留平面针脚和渐变。要保留织线质感，请选 PNG。':part.value==='all'?'按画布构图输出，放大不会增加原照片的细节。':'仅保留绣样和透明背景，画布尺寸与位置不变。';
    const tmp=format.value==='svg'?{...doc,layers:doc.layers.map(l=>({...l,thread:false,woven:false}))}:doc;
    T.render($('#preview'),tmp,part.value,active,.67);
  }
  part.onchange=format.onchange=preview;preview();
  btn.onclick=async()=>{
    const ext=format.value,tag=part.value==='all'?'':part.value==='one'?'_当前绣样':'_绣样';
    const name=($('#title').value.trim()||'绣迹').replace(/[\\/:*?"<>|]/g,'_')+tag+'.'+ext;
    btn.disabled=true;btn.textContent='正在生成…';
    try{
      let blob;
      if(ext==='svg')blob=new Blob([T.vector(doc,part.value==='one'?active:null)],{type:'image/svg+xml;charset=utf-8'});
      else{
        const c=T.rect(1,1);T.render(c,doc,part.value,active,+res.value);
        blob=await new Promise(ok=>c.toBlob(ok,ext==='jpg'?'image/jpeg':'image/png',.97));
        c.width=c.height=1;
      }
      if(!blob)throw Error('导出未完成，请尝试较小的尺寸');
      download(blob,name);dlg.close();toast('已生成 '+name);
    }catch(e){const p=$('#dialogBody [role=alert]');p.hidden=false;p.textContent=e.message;btn.disabled=false;btn.textContent='重新保存'}
  };
}
function trigger(action){
  const l=selected(),idx=doc.layers.indexOf(l);
  if(dlg.open&&['imagePattern','picture','extraPicture','startAdd','close'].includes(action))dlg.close();
  switch(action){
    case 'undo':restore(history,future);break;
    case 'redo':restore(future,history);break;
    case 'export':exportDialog().catch(e=>toast(e.message));break;
    case 'help':help();break;
    case 'loupe':openLoupe().catch(e=>toast(e.message));break;
    case 'rename':$('#title').focus();$('#title').select();break;
    case 'import':importDialog();break;
    case 'text':case 'extraText':textDialog(action==='extraText');break;
    case 'projects':projectPanel().catch(e=>toast(e.message));break;
    case 'imagePattern':$('#patterns').click();break;
    case 'extraPicture':case 'picture':addingPhoto=action==='extraPicture';$('#photos').click();break;
    case 'add':addDialog();break;
    case 'startAdd':mobile(true);append=true;markPick();toast('请在图库中选择要叠加的图案');break;
    case 'replace':case 'append':append=action==='append';markPick();break;
    case 'goLib':mobile(true);break;
    case 'goStyle':{
      const found=l?.type==='pattern'?l:doc.layers.findLast(t=>t.type==='pattern');
      if(found)choose(found.uid,false);
      mobile(false);$('#options').scrollTop=0;
      if(!found){mobile(true);toast('选择一个绣样开始编辑')}break
    }
    case 'goPhoto':{
      const found=l?.type==='photo'?l:doc.layers.find(t=>t.type==='photo');
      if(found)choose(found.uid,false);else if(l){active=undefined;layers();settings();status();markPick();showFrame=false;paint()}
      mobile(false);act('goPhoto').classList.add('active');act('goStyle').classList.remove('active');$('#options').scrollTop=0;break
    }
    case 'out':case 'in':case 'fit':
      zoom=action==='fit'?1:cl(+(zoom+(action==='in'?.25:-.25)).toFixed(2),.5,3);fit();paint();break;
    case 'fullscreen':$('.desk').classList.toggle('full');showFrame=false;fit();paint();break;
    case 'compare':compare=!compare;showFrame=false;paint();status();break;
    case 'copy':duplicate();break;
    case 'remove':rm();break;
    case 'flip':if(l)mod({flip:!l.flip});break;
    case 'rotate':if(l)mod({angle:wrap(l.angle+90)});break;
    case 'center':mod({x:.5,y:.5});break;
    case 'solid':mod({visible:false});break;
    case 'collage':mod({size:55,x:.37,y:.34,border:16,angle:0,visible:true});break;
    case 'reset':if(l)mod({x:.5,y:.5,size:l.type==='pattern'?70:100,angle:0,flip:false,visible:true,border:0});break;
    case 'raise':case 'lower':{
      const j=idx+(action==='raise'?1:-1);
      if(l&&doc.layers[j])change(()=>{doc.layers.splice(idx,1);doc.layers.splice(j,0,l)});break
    }
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.act)return trigger(d.act);
  if(d.cat){category=d.cat;shelf();return}
  if(d.pick||d.extra)return putPattern([...library,...custom].find(o=>o.id===(d.pick||d.extra)),!!d.extra||e.shiftKey);
  if(d.del){
    modal('移出自定义图库？','<p>已放在画布上的图案会保留，图库里的副本将从此浏览器移除。</p><button class="primary wide" id="confirmRemove">确认移出</button>');
    $('#confirmRemove').onclick=()=>{const prev=custom;custom=custom.filter(t=>t.id!==d.del);if(!saveCustom()){custom=prev;toast('保存失败，请检查浏览器存储设置')}shelf();dlg.close()};return;
  }
  if(d.layer){choose(+d.layer);mobile(false);return}
  if(d.vis){const l=doc.layers.find(z=>z.uid===+d.vis);change(()=>{l.visible=!l.visible});return}
  if(d.stitch)return mod({stitch:d.stitch});
  if(d.sym){
    const l=selected();let t={sym:d.sym};
    if(d.sym!=='none'){
      const x=d.sym!=='ud',y=d.sym!=='lr',oldX=['lr','both'].includes(l.sym),oldY=['ud','both'].includes(l.sym);
      const origin=l.symOrigin||l;
      t.size=Math.min(l.size,44);
      if(x&&!oldX&&Math.abs(l.x-.5)<.23)t.x=.265;
      if(y&&!oldY&&Math.abs(l.y-.5)<.23)t.y=.265;
      if(!x&&oldX)t.x=origin.x;if(!y&&oldY)t.y=origin.y;
    }
    if(d.sym==='none'&&l.sym!=='none'&&l.symOrigin){Object.assign(t,l.symOrigin,{symOrigin:null})}
    if(d.sym===l.sym)return;
    if(d.sym!=='none'&&l.sym==='none')t.symOrigin={size:l.size,x:l.x,y:l.y};
    return mod(t);
  }
  if(d.color){change(()=>recolor(d.c,d.color));return}
  if(d.bg!=null)putPhoto(defaults[+d.bg]);
});
dlg.addEventListener('click',e=>{if(e.target===dlg){const z=dlg.getBoundingClientRect();if(e.clientX<z.left||e.clientX>z.right||e.clientY<z.top||e.clientY>z.bottom)dlg.close()}});
const title=$('#title');
function titleWidth(){title.style.width=Math.max(5,[...title.value].reduce((n,c)=>n+(/[\x00-\x7F]/.test(c)?.6:1),.5))+'em'}
title.oninput=titleWidth;title.onblur=()=>{if(!title.value.trim())title.value='未命名作品';titleWidth()};titleWidth();
function hit(px,py){
  for(const l of doc.layers.slice().reverse()){
    if(!l.visible||l.opacity===0)continue;
    const z=T.box(l,doc.w,doc.h);
    for(const [a,b] of T.mirrors(l)){
      const x=((a===1?px:1-px)*doc.w-z.x),y=((b===1?py:1-py)*doc.h-z.y);
      const u=x*Math.cos(z.angle)+y*Math.sin(z.angle),v=y*Math.cos(z.angle)-x*Math.sin(z.angle);
      if(Math.abs(u)>z.w*.51||Math.abs(v)>z.h*.51)continue;
      if(l.type==='pattern'&&z.grid){
        const xx=u/z.u*(l.flip?-1:1),yy=v/z.u;
        if(!z.grid.pts.some(([i,j])=>Math.abs(xx-i)<1.7&&Math.abs(yy-j)<1.7)&&!(showFrame&&active===l.uid))continue;
      }
      return {l,a,b};
    }
  }
}
const points=new Map();
function dist(){const [[x,y],[u,v]]=[...points.values()];return Math.max(3,Math.hypot(x-u,y-v))}
sheet.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.button!==1)return;
  if(!e.target.closest('[data-h]'))art.focus({preventScroll:true});
  points.set(e.pointerId,[e.clientX,e.clientY]);sheet.setPointerCapture(e.pointerId);
  if(drag&&points.size===2&&selected()){drag.pinch=dist();drag.orig=selected().size;return}
  if(drag)return;
  e.preventDefault();finish();
  const r=sheet.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  const h=e.target.closest('[data-h]')?.dataset.h;
  if(space||e.button===1||e.altKey){drag={pan:true,x:e.clientX-panX,y:e.clientY-panY};return}
  let match=hit(x,y);
  if(h)match={l:selected(),a:1,b:1};
  if(!match){showFrame=false;paint();return}
  const {l,a,b}=match;if(active!==l.uid||compare){choose(l.uid);mobile(false)}
  const cx=r.left+l.x*r.width,cy=r.top+l.y*r.height;
  drag={id:e.pointerId,h,x,y,a,b,cx,cy,old:{...l},r,dist:Math.max(1,Math.hypot(e.clientX-cx,e.clientY-cy)),angle:Math.atan2(e.clientY-cy,e.clientX-cx),before:snap()};
  showFrame=true;bounding();
});
function updateDrag(e){
  if(!drag||!points.has(e.pointerId))return;
  points.set(e.pointerId,[e.clientX,e.clientY]);
  if(drag.pan){panX=e.clientX-drag.x;panY=e.clientY-drag.y;fit();return}
  const d=drag,l=selected();if(!l)return;
  const x=e.clientX-d.cx,y=e.clientY-d.cy;
  if(d.pinch&&points.size>=2){l.size=cl(Math.round(d.orig*dist()/d.pinch),5,250)}
  else if(d.h==='r'){
    const unit=e.shiftKey?15:1;l.angle=wrap(Math.round((d.old.angle+(Math.atan2(y,x)-d.angle)*180/Math.PI)/unit)*unit);
  }else if(d.h)l.size=cl(Math.round(d.old.size*Math.hypot(x,y)/d.dist),5,250);
  else{
    l.x=cl(d.old.x+((e.clientX-d.r.left)/d.r.width-d.x)*d.a,-.5,1.5);l.y=cl(d.old.y+((e.clientY-d.r.top)/d.r.height-d.y)*d.b,-.5,1.5);
    if(!e.shiftKey){
      if(Math.abs(l.x-.5)*d.r.width<4){l.x=.5;$('#gx').hidden=false}else $('#gx').hidden=true;
      if(Math.abs(l.y-.5)*d.r.height<4){l.y=.5;$('#gy').hidden=false}else $('#gy').hidden=true;
    }
  }
  sync();paint();
}
function stopDrag(e){
  points.delete(e.pointerId);$('#gx').hidden=$('#gy').hidden=true;
  if(!drag)return;const d=drag,o=d.old,l=selected();drag=null;
  if(!d.pan&&l&&['x','y','size','angle'].some(k=>Math.abs(o[k]-l[k])>1e-7))remember(d.before);
}
sheet.addEventListener('pointermove',updateDrag);['pointerup','pointercancel','lostpointercapture'].forEach(k=>sheet.addEventListener(k,stopDrag));
sheet.addEventListener('wheel',e=>{
  const l=selected();if(!l||!l.visible||drag)return;e.preventDefault();
  if(e.ctrlKey||e.metaKey){zoom=cl(zoom*Math.exp(-e.deltaY*.007),.5,3);fit();paint();return}
  editBefore??=snap();l.size=cl(l.size-Math.sign(e.deltaY)*Math.ceil(Math.min(6,Math.abs(e.deltaY)*.08)),5,250);showFrame=true;compare=false;sync();paint();
  clearTimeout(resetWheel);resetWheel=setTimeout(finish,240);
},{passive:false});
window.addEventListener('keydown',e=>{
  if(dlg.open)return;
  if(e.target.matches('input:not([type=range]),select')){if(e.key==='Enter')e.target.blur();return}
  const key=e.key.toLowerCase(),cmd=e.metaKey||e.ctrlKey,l=selected();
  if(cmd&&['z','s','d','y'].includes(key)){e.preventDefault();trigger(key==='s'?'export':key==='d'?'copy':key==='y'||e.shiftKey?'redo':'undo');return}
  if(key==='escape'){if($('.desk').classList.contains('full'))trigger('fullscreen');showFrame=compare=space=false;paint();status();return}
  if(key===' '&&!e.target.matches('button')){e.preventDefault();space=true;paint();status();return}
  if(!l||drag)return;
  if(['delete','backspace'].includes(key)){e.preventDefault();rm();return}
  if(key.startsWith('arrow')&&!e.target.matches('input')){
    e.preventDefault();editBefore??=snap();const m=e.shiftKey?10:1;
    l.x=cl(l.x+((key==='arrowright')-(key==='arrowleft'))*m/doc.w,-.5,1.5);l.y=cl(l.y+((key==='arrowdown')-(key==='arrowup'))*m/doc.h,-.5,1.5);
    showFrame=true;sync();paint();
  }
});
function stopCompare(){space=false;paint();status()}
window.addEventListener('keyup',e=>{if(e.key===' ')stopCompare();if(e.key.startsWith('Arrow'))finish()});
window.addEventListener('blur',()=>{finish();stopCompare()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sheet,#settings,.layer,.toolbar')){showFrame=false;bounding()}});

/* Sample layouts and versioned local project files. Library stamps use
   identifiers. Only user-created bitmaps and imported photos need embedding. */
function loadBackgrounds(){
  if(defaults.length<3)defaults.push({name:'蓝天',src:T.texture(true)},{name:'亚麻',src:T.texture(false)});
}
function sampleDocs(){
  loadBackgrounds();
  const pattern=(id,props)=>Object.assign(motif(library.find(o=>o.id===id)),props);
  const scene=(name,layers,paper='#efe7d6')=>({name,w:900,h:1200,layers,paper});
  return [
    scene('海风与蝶',[photo(defaults[0]),sample()]),
    scene('晴雪',[photo(defaults[1]),pattern('o-snow18',{size:75,color:'#ffffff',count:49,weight:33})]),
    scene('蔷薇来信',[{...photo(defaults[0]),size:58,x:.39,y:.357,border:17},
      pattern('f-v01',{x:.552,y:.635,size:77,count:70,color:'#c3456a',weight:30})],'#e7dfd1'),
    scene('亚麻花窗',[photo(defaults[2]),pattern('o-fe3',{color:'#2a2925',count:85,weight:48,stitch:'square',size:107})])
  ];
}
function setProject(p){
  dlg.close();change(()=>{
    doc={w:p.w,h:p.h,paper:p.paper,layers:p.layers};
    active=doc.layers.at(-1)?.uid;title.value=p.name;titleWidth();zoom=1;panX=panY=0;
    append=false;detailsOpen=false;category='全部';shelf();mobile(false);
  });
  $('#options').scrollTop=0;toast('已打开「'+p.name+'」，可撤销返回');
}
async function projectPanel(){
  const list=sampleDocs();
  modal('作品示例',`<div class="examples">${list.map((p,i)=>`<button data-example="${i}"><canvas></canvas><span>${p.name}</span></button>`).join('')}</div>
    <p style="margin:12px 0 18px">选择示例即可编辑。点「撤销」可回到原来的作品。</p>
    <h3>本地工程</h3><p>保存为可继续编辑的文件，包含照片、花型和排版。</p>
    <div class="projectActions"><button class="thin" id="openProj">${ic('upload')} 打开工程</button><button class="thin" id="saveProj">${ic('download')} 保存工程</button></div>
    <input hidden id="projFile" type="file" accept=".json,application/json"><p role="alert" hidden></p>`);
  $('#saveProj').onclick=saveProject;
  $('#openProj').onclick=()=>$('#projFile').click();
  $('#projFile').onchange=e=>{const f=e.target.files[0];if(f)openProject(f)};
  for(const b of $$('[data-example]')){
    const p=list[+b.dataset.example];b.onclick=()=>setProject(p);
    await Promise.all(p.layers.map(l=>T.load(l.src)));
    T.render(b.firstElementChild,p,'all',null,.4);
  }
}
function saveProject(){
  const assets=[],layers=doc.layers.map(l=>{
    const {uid,src,...rest}=l;
    if(l.type==='photo'){
      const n=defaults.findIndex(b=>b.src===src);
      if(n>=0)return {...rest,bg:n};
    }else if(builtin.some(b=>b.id===l.id))return rest;
    if(!assets.includes(src))assets.push(src);return {...rest,asset:assets.indexOf(src)};
  });
  const name=title.value.trim()||'未命名作品';
  download(new Blob([JSON.stringify({kind:'xiuji-1',name,...doc,assets,layers})],{type:'application/json'}),name.replace(/[\\/:*?"<>|]/g,'_')+'.xiuji.json');
  dlg.close();toast('已生成可编辑工程文件');
}
async function openProject(file){
  const check=x=>{if(!x)throw Error('文件内容不符合绣迹工程格式')};
  const color=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
  try{
    const p=JSON.parse(await file.text());
    check(p.kind==='xiuji-1'&&Array.isArray(p.assets)&&Array.isArray(p.layers)&&typeof p.name==='string'&&color(p.paper));
    check(Array.from($('#ratio').options).some(o=>{const [a,b]=o.value.split(':').map(Number),m=Math.round(1200/Math.max(a,b));return p.w===a*m&&p.h===b*m}));
    const layers=p.layers.map(l=>{
      const pat=l.type==='pattern';check(pat||l.type==='photo');
      let o=pat?builtin.find(item=>item.id===l.id):defaults[l.bg];
      if(l.asset!==undefined){
        const src=p.assets[l.asset];check(Number.isInteger(l.asset)&&typeof src==='string'&&/^data:image\/(png|webp|jpeg);base64,/.test(src)&&!/[<>"'\s]/.test(src));
        o={name:String(l.name).slice(0,40),src};
        if(pat){o.id='import-'+(++seq);o.cat='自定义'}
      }
      check(o&&typeof o.src==='string');
      const t=pat?motif(o):photo(o);
      for(const k of Object.keys(t)){
        if(['uid','name','id','src','cat','text'].includes(k))continue;
        if(typeof t[k]==='boolean')t[k]=!!l[k];
        if((k==='loft'||k==='shadow')&&l[k]===undefined)continue;
        if(typeof t[k]==='number'){check(Number.isFinite(l[k]));t[k]=l[k]}
      }
      const between=(key,a,b)=>check(t[key]>=a&&t[key]<=b);
      between('x',-.5,1.5);between('y',-.5,1.5);between('angle',-180,180);between('size',5,250);between('opacity',0,100);
      if(pat){
        check(color(l.color)&&color(l.end)&&Object.hasOwn(labels,l.stitch)&&['none','lr','ud','both'].includes(l.sym));
        between('loft',0,100);between('shadow',0,100);between('weight',10,66);between('cut',1,95);between('count',15,180);between('direction',-180,180);
        t.color=l.color;t.end=l.end;t.stitch=l.stitch;t.sym=l.sym;
        if(l.symOrigin&&l.sym!=='none'){
          const {x,y,size}=l.symOrigin;
          check([x,y,size].every(Number.isFinite)&&x>=-.5&&x<=1.5&&y>=-.5&&y<=1.5&&size>=5&&size<=250);
          t.symOrigin={x,y,size};
        }
      }else between('border',0,72);
      return t;
    });
    await Promise.all(layers.map(l=>T.load(l.src)));setProject({...p,name:p.name.slice(0,36),layers});
  }catch{if(dlg.open){const n=$('#dialogBody [role=alert]');n.hidden=false;n.textContent='无法打开，请选择绣迹保存的 .xiuji.json 文件。'}}
}

initCustom();shelf();refresh();new ResizeObserver(()=>{fit();paint()}).observe(view);
setTimeout(()=>{if(defaults.length===1){loadBackgrounds();if(selected()?.type==='photo')settings()}},220);
})();
