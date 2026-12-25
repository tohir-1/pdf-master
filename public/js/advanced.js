// 4-bosqich: qidiruv, fayl menejeri, preview, yuklab olishlar, sidebar, klaviatura
Object.assign(T,{files:['Fayllarim','My files','Мои файлы'],downloads:['Yuklab olishlar','Downloads','Загрузки']});
const CAT={merge:'org',split:'org',organize:'org',rotate:'org',compress:'org','add-text':'edit',sign:'edit',watermark:'edit','page-numbers':'edit',metadata:'edit',protect:'sec'};
const cats=()=>[['all',tr('Hammasi','All','Все')],['conv',tr('Konvertatsiya','Convert','Конвертация')],['org',tr('Tartiblash','Organize','Организация')],['edit',tr('Tahrirlash','Edit','Редактирование')],['sec',tr('Himoya','Security','Защита')]];
const skeleton=(n=3)=>'<div class="sk"></div>'.repeat(n);
const empty=(i,text)=>`<div class="card empty">${icon(i)}<p>${text}</p><a class="btn primary" href="tools.html">${t('tools')}</a></div>`;
const sizeOf=n=>n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
const extOf=n=>n.split('.').pop().toLowerCase();
const btn=(a,i,label,extra='')=>`<button class="btn" data-adv="${a}" ${extra} aria-label="${label}" title="${label}">${icon(i)}</button>`;
const urls=new Set();
const blobUrl=b=>{const u=URL.createObjectURL(b);urls.add(u);return u;};
const dropUrl=u=>{URL.revokeObjectURL(u);urls.delete(u);};
const saveAs=(blob,name)=>{const a=document.createElement('a');a.href=blobUrl(blob);a.download=name;a.click();setTimeout(()=>dropUrl(a.href),60000);};
const scripts={};
const ensure=src=>scripts[src]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete scripts[src];s.remove();no(Error('CDN'));};document.head.append(s);});
const stored=id=>idb('readonly',s=>s.get('h'+id)).catch(()=>null);

// ---- Modal oyna ----
let closeHook=null, opener=null;
function modal(html,cls){
  closeModal(); opener=document.activeElement;
  const m=document.createElement('div'); m.id='modal';
  m.innerHTML=`<div class="box ${cls}" role="dialog" aria-modal="true">${btn('close','x',tr('Yopish','Close','Закрыть'))}${html}</div>`;
  m.onclick=e=>{if(e.target===m)closeModal();};
  document.body.append(m); lucide.createIcons(); return m;
}
function closeModal(){ if(!$('#modal')) return; closeHook?.(); closeHook=null; $('#modal').remove(); opener?.focus(); }

// ---- Global qidiruv ----
let cat='all', sel=0;
function search(){
  cat='all';
  modal(`<input id="q" type="search" autocomplete="off" placeholder="${tr('Vosita qidirish…','Search tools…','Поиск инструментов…')}"><div class="chips">${cats().map(([k,n])=>`<button class="btn" data-adv="cat" data-k="${k}">${n}</button>`).join('')}</div><div id="hits"></div>`,'small');
  hits(); $('#q').oninput=hits; $('#q').focus();
}
function hits(){
  const q=$('#q').value.trim().toLowerCase(); sel=0;
  const recent=store.get('hist',[]).map(h=>h.tool);
  let list=TOOLS.filter(x=>!isOff(x.id) && (cat==='all'||(CAT[x.id]||'conv')===cat) && [x.name,x.id,...x.desc].join(' ').toLowerCase().includes(q));
  if(!q) list=[...list].sort((a,b)=>recent.includes(b.id)-recent.includes(a.id));
  $('#hits').innerHTML=(!q?`<small>${tr('Tavsiyalar','Suggestions','Подсказки')}</small>`:'')+(list.map((x,i)=>`<a class="hit ${i?'':'on'}" href="${x.id}.html">${icon(x.icon)}<span><b>${x.name}</b><br><small>${L(x.desc)}</small></span></a>`).join('')||`<p>${tr('Hech narsa topilmadi.','Nothing found.','Ничего не найдено.')}</p>`);
  document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('primary',b.dataset.k===cat));
  lucide.createIcons();
}

// ---- PDF va rasm preview ----
let pv=null;
async function preview(file){
  modal(`<h3>${esc(file.name)}</h3><div class="tools">${btn('prev','chevron-left',tr('Oldingi','Previous','Назад'))}<input id="pn" type="number" min="1" value="1"><span id="pc">/ 1</span>${btn('next','chevron-right',tr('Keyingi','Next','Вперёд'))}${btn('out','zoom-out',tr('Kichraytirish','Zoom out','Уменьшить'))}<span id="zm">100%</span>${btn('in','zoom-in',tr('Kattalashtirish','Zoom in','Увеличить'))}</div><div class="viewer"><div id="thumbs"></div><div id="stage">${skeleton(3)}</div></div>`,'big');
  const me=pv={page:1,pages:1,zoom:1,seq:0};
  closeHook=()=>{pv=null;me.pdf?.destroy();if(me.url)dropUrl(me.url);};
  try{
    if(['jpg','jpeg','png','webp'].includes(extOf(file.name))){ me.url=blobUrl(file); return draw(); }
    if(extOf(file.name)!=='pdf') return $('#stage').innerHTML=`<p>${tr('Bu fayl turi uchun preview yo‘q.','No preview for this file type.','Предпросмотр этого типа недоступен.')}</p>`;
    await ensure(LIB.js);
    const pdf=await view(file); if(pv!==me) return pdf.destroy();
    me.pdf=pdf; me.pages=pdf.numPages; $('#pc').textContent='/ '+me.pages; await draw();
    const count=Math.min(me.pages,100);
    $('#thumbs').innerHTML=Array.from({length:count},(_,i)=>`<button class="sk" data-adv="go" data-n="${i+1}">${i+1}</button>`).join('');
    for(let n=1;n<=count&&pv===me;n++){
      const c=await canvasOf(pdf,n,.2), b=$(`[data-n="${n}"]`); if(pv!==me||!b) return;
      b.classList.remove('sk'); b.prepend(c);
    }
  }catch(e){ if(pv===me) $('#stage').innerHTML=`<p class="bad">${tr('Ochib bo‘lmadi (parollangan yoki buzilgan fayl, yoki internet yo‘q).','Could not open it (password, damaged file or no internet).','Не удалось открыть (пароль, повреждение или нет интернета).')}</p>`; }
}
async function draw(){
  const me=pv; if(!me) return; const seq=++me.seq;
  $('#pn').value=me.page; $('#zm').textContent=Math.round(me.zoom*100)+'%';
  let el;
  if(me.url){ el=new Image(); el.src=me.url; el.style.width=me.zoom*100+'%'; }
  else if(me.pdf) el=await canvasOf(me.pdf,me.page,me.zoom*1.2);
  if(el && pv===me && seq===me.seq) $('#stage').replaceChildren(el);
}
function goTo(n){ if(pv){ pv.page=Math.min(pv.pages,Math.max(1,n||1)); draw().catch(()=>{}); } }
function zoom(d){ if(pv){ pv.zoom=Math.min(3,Math.max(.25,pv.zoom+d)); draw().catch(()=>{}); } }

// ---- Fayl menejeri va yuklab olishlar ----
let added=[], shown=[], fq='', fkind='all', fsort='new';
function addFiles(list){ added.push(...list.map(f=>({f,when:Date.now()}))); paintFiles(); toast(tr('Fayl qo‘shildi.','Files added.','Файлы добавлены.'),'ok'); }
async function paintFiles(){
  const box=$('#list'); if(!box) return;
  const all=[...added];
  for(const h of store.get('hist',[]).filter(h=>h.keep)){ const d=await stored(h.id); d?.files.forEach((f,i)=>all.push({f,when:h.date,id:h.id,i})); }
  shown=all.filter(x=>x.f.name.toLowerCase().includes(fq.toLowerCase()) && (fkind==='all'||(fkind==='pdf')===(extOf(x.f.name)==='pdf')))
    .sort((a,b)=>fsort==='name'?a.f.name.localeCompare(b.f.name):fsort==='size'?b.f.size-a.f.size:b.when-a.when);
  box.innerHTML=shown.map((x,n)=>`<div class="card item">${icon(extOf(x.f.name)==='pdf'?'file-text':'file')}<div><b>${esc(x.f.name)}</b><p>${extOf(x.f.name).toUpperCase()}, ${sizeOf(x.f.size)}, ${fmt(x.when)}</p></div>
    ${btn('view','eye',tr('Ko‘rish','Preview','Просмотр'),`data-n2="${n}"`)}${btn('use','wand-2',tr('Vositada ochish','Open in a tool','Открыть в инструменте'),`data-n2="${n}"`)}${btn('rm','trash-2',tr('O‘chirish','Remove','Удалить'),`data-n2="${n}"`)}</div>`).join('')
    || empty('folder-open',tr('Fayl topilmadi.','No files here.','Файлов нет.'));
  lucide.createIcons();
}
async function paintDownloads(){
  const box=$('#list'); if(!box) return;
  const list=[];
  for(const h of store.get('hist',[]).filter(h=>h.keep&&h.ok)) if((await stored(h.id))?.blob) list.push(h);
  box.innerHTML=list.length?`<label class="check"><input type="checkbox" id="all"><span>${tr('Hammasini tanlash','Select all','Выбрать все')}</span></label>`+list.map(h=>`<div class="card item"><input type="checkbox" class="pick-out" value="${h.id}" aria-label="${tr('Tanlash','Select','Выбрать')}"><div><input class="ren" data-id="${h.id}" value="${esc(h.out)}" aria-label="${tr('Fayl nomi','File name','Имя файла')}"><p>${TOOLS.find(x=>x.id===h.tool).name}, ${fmt(h.date)}</p></div>${btn('one','download',tr('Yuklab olish','Download','Скачать'),`data-id="${h.id}"`)}</div>`).join('')
    +`<div class="row"><button class="btn primary" data-adv="zip">${icon('archive')}ZIP</button><button class="btn" data-adv="many">${icon('download')}${tr('Tanlanganlarni yuklash','Download selected','Скачать выбранные')}</button></div>`
    : empty('download',tr('Natijalar yo‘q. Ular faqat tarix va fayl saqlash yoqilganda ko‘rinadi.','No results. They appear only when history and file keeping are on.','Нет результатов. Они появляются, если включены история и хранение файлов.'));
  lucide.createIcons();
}
const rename=(name,old)=>{const e='.'+extOf(old), n=name.replace(/[\\/:*?"<>|]/g,'').trim().replace(new RegExp('\\'+e+'$','i'),'');return (n||'pdf-master')+e;};
const selectHtml=(id,value,opts)=>`<select id="${id}">${opts.map(([k,n])=>`<option value="${k}" ${k===value?'selected':''}>${n}</option>`).join('')}</select>`;
Object.assign(VIEWS,{
files:()=>sec(t('files'),`<p>${tr('Yangi qo‘shilgan fayllar sahifa yopilguncha xotirada turadi. Tarix fayllari 24 soatdan keyin o‘chadi.','New files stay in memory until you leave the page. History files are deleted after 24 hours.','Новые файлы остаются в памяти до ухода со страницы. Файлы истории удаляются через 24 часа.')}</p><br>
  <div class="drop">${icon('upload-cloud')}<br><button class="btn primary" data-act="pick">${icon('plus')}${tr('Fayl qo‘shish','Add files','Добавить файлы')}</button><input type="file" id="pick" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp" multiple hidden></div>
  <div class="opts"><input id="fq" type="search" value="${esc(fq)}" placeholder="${tr('Nom bo‘yicha','By name','По имени')}">${selectHtml('fkind',fkind,[['all',cats()[0][1]],['pdf','PDF'],['other',tr('Boshqa','Other','Другие')]])}${selectHtml('fsort',fsort,[['new',tr('Yangi','Newest','Новые')],['name',tr('Nom','Name','Имя')],['size',tr('Hajm','Size','Размер')]])}</div><div id="list">${skeleton()}</div>`,'narrow'),
downloads:()=>sec(t('downloads'),`<div id="list">${skeleton()}</div>`,'narrow')
});

// ---- Sidebar, mobil navigatsiya ----
const SIDE=[['dashboard','layout-dashboard'],['files','folder'],['downloads','download'],['history','history'],['profile','user'],['settings','settings']];
function afterRender(){
  $('#side')?.remove(); $('#bottom')?.remove();
  const link=([k,i])=>`<a href="${k}.html" class="${page===k?'on':''}" title="${t(k)}">${icon(i)}<span>${t(k)}</span></a>`;
  const side=SIDE.some(([k])=>k===page);
  document.body.classList.toggle('has-side',side);
  document.body.classList.toggle('mini',store.get('mini',false));
  if(side) document.body.insertAdjacentHTML('beforeend',`<aside id="side">${btn('mini','panel-left',tr('Panelni yig‘ish','Collapse sidebar','Свернуть панель'))}${SIDE.map(link).join('')}</aside>`);
  document.body.insertAdjacentHTML('beforeend',`<nav id="bottom">${[['home','home'],['tools','grid-2x2']].map(([k,i])=>link([k,i]).replace('home.html','index.html')).join('')}<button data-adv="search">${icon('search')}<span>${tr('Qidiruv','Search','Поиск')}</span></button>${link(SIDE[1])}${link(SIDE[0])}</nav>`);
  if(page==='home'){
    const h=store.get('hist',[]).slice(0,4);
    $('#main').insertAdjacentHTML('beforeend',sec(tr('So‘nggi amallar','Recent activity','Недавние действия'),h.map(x=>`<div class="card item">${icon(x.ok?'check-circle':'x-circle')}<div><b>${TOOLS.find(y=>y.id===x.tool).name}</b><p>${fmt(x.date)}</p></div></div>`).join('')||empty('clock',tr('Hali amal bajarilmagan.','No activity yet.','Пока нет действий.'))));
  }
  if(page==='files') paintFiles(); if(page==='downloads') paintDownloads();
  lucide.createIcons();
}

// ---- Hodisalar ----
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-adv]'); if(!b) return;
  const a=b.dataset.adv, x=shown[b.dataset.n2], ids=()=>[...document.querySelectorAll('.pick-out:checked')].map(c=>+c.value);
  if(a==='search') search();
  if(a==='keys') help();
  if(a==='close') closeModal();
  if(a==='cat'){cat=b.dataset.k;hits();}
  if(a==='peek') preview(S.files[b.dataset.i]);
  if(a==='prev') goTo(pv?.page-1);
  if(a==='next') goTo(pv?.page+1);
  if(a==='go') goTo(+b.dataset.n);
  if(a==='in') zoom(.25);
  if(a==='out') zoom(-.25);
  if(a==='mini'){store.set('mini',!store.get('mini',false));document.body.classList.toggle('mini');}
  if(a==='view') preview(x.f);
  if(a==='use'){
    const ext=extOf(x.f.name), list=TOOLS.filter(y=>ext==='pdf'?!/^(image|word|excel)/.test(y.id):/docx?/.test(ext)?y.id==='word-to-pdf':/xlsx?/.test(ext)?y.id==='excel-to-pdf':y.id==='image-to-pdf');
    modal(`<h3>${esc(x.f.name)}</h3><div class="chips">${list.map(y=>`<button class="btn" data-adv="send" data-n2="${b.dataset.n2}" data-k2="${y.id}">${y.name}</button>`).join('')}</div>`,'small');
  }
  if(a==='send'){ try{ await idb('readwrite',s=>s.put([x.f],'pending')); location.href=b.dataset.k2+'.html'; }catch{ toast(tr('Brauzer xotirasi ishlamadi.','Browser storage failed.','Ошибка хранилища браузера.'),'bad'); } }
  if(a==='rm'){
    if(!x.id) added=added.filter(y=>y.f!==x.f);
    else{
      const d=await stored(x.id); d.files.splice(x.i,1); await idb('readwrite',s=>s.put(d,'h'+x.id));
    }
    paintFiles(); toast(tr('O‘chirildi.','Removed.','Удалено.'),'ok');
  }
  if(['one','zip','many'].includes(a)){
    const list=a==='one'?[+b.dataset.id]:ids();
    if(!list.length) return toast(tr('Avval fayl tanlang.','Select files first.','Сначала выберите файлы.'));
    try{
      const items=[];
      for(const id of list){ const d=await stored(id); if(d?.blob) items.push([d.blob,store.get('hist',[]).find(h=>h.id===id).out]); }
      if(a!=='zip') return items.forEach(([blob,name],n)=>setTimeout(()=>saveAs(blob,name),n*300));
      await ensure(LIB.zip);
      const zip=new JSZip(), used=new Set();
      for(const [blob,name] of items){ let n=name, i=1; while(used.has(n)) n=`${i++}-${name}`; used.add(n); zip.file(n,blob); }
      saveAs(await zip.generateAsync({type:'blob'}),'pdf-master.zip');
    }catch{ toast(tr('Yuklab bo‘lmadi.','Download failed.','Не удалось скачать.'),'bad'); }
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='fkind'){fkind=el.value;paintFiles();}
  if(el.id==='fsort'){fsort=el.value;paintFiles();}
  if(el.id==='all') document.querySelectorAll('.pick-out').forEach(c=>c.checked=el.checked);
  if(el.id==='pn') goTo(+el.value);
  if(el.matches('.ren')){ const list=store.get('hist',[]), h=list.find(h=>h.id==el.dataset.id); h.out=el.value=rename(el.value,h.out); store.set('hist',list); toast(tr('Nom o‘zgartirildi.','Renamed.','Переименовано.'),'ok'); }
  if(el.id==='outname'&&S.out){ S.out.name=el.value=rename(el.value,S.out.name); $('a[download]').download=S.out.name; }
});
document.addEventListener('input',e=>{ if(e.target.id==='fq'){fq=e.target.value;paintFiles();} });
function help(){ modal(`<h3>${tr('Klaviatura yorliqlari','Keyboard shortcuts','Горячие клавиши')}</h3>`+[['Ctrl+K, /',tr('Qidiruv','Search','Поиск')],['Ctrl+O',tr('Fayl tanlash','Choose file','Выбрать файл')],['Ctrl+Enter',tr('Bajarish','Process','Обработать')],['Esc',tr('Yopish yoki bekor qilish','Close or cancel','Закрыть или отменить')],['← → + −',tr('Preview boshqaruvi','Preview controls','Управление просмотром')],['?',tr('Shu oyna','This help','Эта справка')]].map(([k,v])=>`<p><kbd>${k}</kbd> ${v}</p>`).join(''),'small'); }
document.addEventListener('keydown',e=>{
  const typing=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName), mod=e.ctrlKey||e.metaKey, k=e.key.toLowerCase();
  if(mod&&k==='k'){e.preventDefault();return search();}
  if(k==='escape') return $('#modal')?closeModal():S.busy&&Tool.act('cancel');
  if($('#q')&&['arrowdown','arrowup','enter'].includes(k)){
    const h=[...document.querySelectorAll('.hit')]; if(!h.length||(k==='enter'&&e.target.tagName==='BUTTON')) return;
    e.preventDefault(); if(k==='enter') return h[sel].click();
    h[sel].classList.remove('on'); sel=(sel+(k==='arrowdown'?1:h.length-1))%h.length; h[sel].classList.add('on'); return h[sel].scrollIntoView({block:'nearest'});
  }
  if($('#modal')){
    if(pv&&!typing){ if(k==='arrowleft')goTo(pv.page-1); if(k==='arrowright')goTo(pv.page+1); if(k==='+'||k==='=')zoom(.25); if(k==='-')zoom(-.25); }
    return;
  }
  if(mod&&k==='o'&&$('#pick')){e.preventDefault();$('#pick').click();}
  else if(mod&&k==='enter'&&page==='tool') Tool.act('run');
  else if(!typing&&!mod&&k==='/'){e.preventDefault();search();}
  else if(!typing&&k==='?') help();
});

// ---- Maxfiylik: vaqtinchalik ma'lumotlarni tozalash ----
addEventListener('pagehide',e=>{ if(!e.persisted) urls.forEach(dropUrl); });
(()=>{ const list=store.get('hist',[]), old=list.filter(h=>h.keep&&Date.now()-h.date>864e5);
  old.forEach(h=>{h.keep=false;idb('readwrite',s=>s.delete('h'+h.id)).catch(()=>{});}); if(old.length) store.set('hist',list); })();
