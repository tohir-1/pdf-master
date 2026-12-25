// Barcha vositalar uchun umumiy qism: yuklash, ro‘yxat, progress, natija
// Og‘ir kutubxonalar faqat fayl tanlanganda yuklanadi (lazy loading)
const J='https://cdn.jsdelivr.net/npm/';
const LIB={lib:J+'@cantoo/pdf-lib@2.11.1/dist/pdf-lib.min.js', js:J+'pdfjs-dist@3.11.174/build/pdf.min.js',
  xlsx:'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', mammoth:J+'mammoth@1.8.0/mammoth.browser.min.js',
  h2c:J+'html2canvas@1.4.1/dist/html2canvas.min.js', purify:J+'dompurify@3.2.6/dist/purify.min.js',
  docx:J+'docx@8.5.0/build/index.umd.js', zip:J+'jszip@3.10.1/dist/jszip.min.js'};
const NEED={merge:'lib',split:'lib',compress:'lib js','image-to-pdf':'lib','word-to-pdf':'lib mammoth h2c purify','excel-to-pdf':'lib xlsx h2c purify',
  'pdf-to-word':'js docx','pdf-to-excel':'js xlsx','pdf-to-jpg':'js zip','pdf-to-png':'js zip',organize:'lib js',rotate:'lib','add-text':'lib js',sign:'lib js',watermark:'lib','page-numbers':'lib',metadata:'lib',protect:'lib'};
const MOD = {}, reg = (id, def) => MOD[id] = def;
const S = {files:[], o:{}, pages:[], msg:'', ok:false, out:null, busy:false, sig:''};
const L = a => Array.isArray(a) ? a[lang] : a;
class U extends Error { constructor(a){super();this.a=a;} }
const fail = (...a) => { throw new U(a); };
const PDF_MIME = 'application/pdf';
const base = f => f.name.replace(/\.[^.]+$/,'');
const out = async (doc, name) => [new Blob([await doc.save()],{type:PDF_MIME}), name+'.pdf'];
async function load(f){
  try{ return await PDFLib.PDFDocument.load(await f.arrayBuffer()); }
  catch(e){ if(/encrypt/i.test(e.message)) fail('Fayl parollangan. Avval Unlock qiling.','The file is password protected. Unlock it first.','Файл защищён паролем. Сначала снимите пароль.'); throw e; }
}
async function view(f){
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  return pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer()), isEvalSupported:false}).promise;
}
async function canvasOf(pdf, n, scale){
  const p=await pdf.getPage(n), v=p.getViewport({scale}), c=document.createElement('canvas');
  c.width=v.width; c.height=v.height;
  await p.render({canvasContext:c.getContext('2d'), viewport:v, background:'#fff'}).promise;
  return c;
}
const blobOf = (c, type, q) => new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('canvas')),type,q));
const bytesOf = async (c, type, q) => (await blobOf(c,type,q)).arrayBuffer();
function ranges(str, max){
  if(!str?.trim()) return [...Array(max).keys()];
  return str.split(',').flatMap(part=>{
    const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/), a=+m?.[1], b=+(m?.[2]??m?.[1]);
    if(!m||a<1||b<a||b>max) fail('Sahifa diapazoni noto‘g‘ri.','Invalid page range.','Неверный диапазон страниц.');
    return Array.from({length:b-a+1},(_,i)=>a-1+i);
  });
}
// Matnni rasmga aylantirish: kirill va o‘zbek belgilari ham chiqadi
async function textImg(doc, text, size, color){
  const c=document.createElement('canvas'), x=c.getContext('2d'), font=`${size*4}px sans-serif`;
  x.font=font; c.width=Math.ceil(x.measureText(text).width)+8; c.height=size*5;
  x.font=font; x.fillStyle=color; x.textBaseline='middle'; x.fillText(text,4,c.height/2);
  return {img:await doc.embedPng(c.toDataURL()), w:c.width/4};
}
// fx, fy: ko‘rinadigan sahifada element markazi (0..1). Aylantirilgan sahifalar hisobga olinadi.
function stamp(page, img, fx, fy, w, turn=0, opacity=1){
  const R=(page.getRotation().angle%360+360)%360, b=page.getCropBox(), side=R%180;
  const u=fx*(side?b.height:b.width), v=fy*(side?b.width:b.height);
  const [cx,cy]={0:[u,b.height-v],90:[v,u],180:[b.width-u,v],270:[b.width-v,b.height-u]}[R];
  const h=w*img.height/img.width, a=R+turn, r=a*Math.PI/180;
  page.drawImage(img,{x:b.x+cx-(w*Math.cos(r)-h*Math.sin(r))/2, y:b.y+cy-(w*Math.sin(r)+h*Math.cos(r))/2,
    width:w, height:h, rotate:PDFLib.degrees(a), opacity});
}
// HTML → A4 PDF (sahifa rasm sifatida chiziladi)
async function htmlPdf(doc, html, prog){
  const el=document.createElement('div'); el.className='sheet';
  el.innerHTML=DOMPurify.sanitize(html,{FORBID_TAGS:['style','form','input']}); document.body.append(el);
  try{
    await Promise.all([...el.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
    const W=Math.max(794,el.scrollWidth); el.style.width=W+'px';
    const H=W*1.414, top=el.getBoundingClientRect().top, cuts=[0];
    for(const n of el.querySelectorAll('p,tr,li,h1,h2,h3,img')){
      const r=n.getBoundingClientRect(), a=r.top-top, start=cuts.at(-1);
      if(r.bottom-top-start>H && a>start) cuts.push(a);
    }
    const total=el.scrollHeight;
    while(total-cuts.at(-1)>H) cuts.push(cuts.at(-1)+H);
    if(cuts.length>80) fail('Hujjat juda katta (80 sahifadan ortiq).','Document is too large (over 80 pages).','Документ слишком большой (более 80 страниц).');
    for(let i=0;i<cuts.length;i++){
      const h=Math.min(H,(cuts[i+1]??total)-cuts[i]);
      const c=await html2canvas(el,{y:cuts[i],height:h,width:W,windowWidth:Math.max(W,innerWidth),scale:1.5,backgroundColor:'#fff'});
      const img=await doc.embedJpg(await bytesOf(c,'image/jpeg',.92)), k=595/W;
      doc.addPage([595,842]).drawImage(img,{x:0,y:842-h*k,width:595,height:h*k});
      prog((i+1)/cuts.length);
    }
  } finally { el.remove(); }
}
// PDF matnini qatorlar va ustunlarga ajratish
async function textRows(f, prog){
  const pdf=await view(f), pages=[];
  for(let n=1;n<=pdf.numPages;n++){
    const items=(await (await pdf.getPage(n)).getTextContent()).items.filter(i=>i.str.trim());
    const rows=[];
    for(const i of items.sort((a,b)=>b.transform[5]-a.transform[5])){
      const y=i.transform[5], row=rows.at(-1);
      row && Math.abs(row.y-y)<4 ? row.items.push(i) : rows.push({y,items:[i]});
    }
    pages.push(rows.map(r=>{
      let end=null; const cells=[];
      for(const i of r.items.sort((a,b)=>a.transform[4]-b.transform[4])){
        const x=i.transform[4];
        if(end===null||x-end>10) cells.push(i.str); else cells[cells.length-1]+=(x-end>1?' ':'')+i.str;
        end=x+i.width;
      }
      return cells;
    }));
    prog(n/pdf.numPages);
  }
  await pdf.destroy();
  if(!pages.some(p=>p.length)) fail('PDF’da matn topilmadi. Skanerlangan fayllar (OCR) qo‘llab-quvvatlanmaydi.','No text found. Scanned PDFs (OCR) are not supported.','Текст не найден. Сканы (OCR) не поддерживаются.');
  return pages;
}

const Tool = {
  id: () => document.body.dataset.tool,
  def: () => MOD[Tool.id()],
  libs: () => Promise.all(NEED[Tool.id()].split(' ').map(n=>ensure(LIB[n]))),
  field([n,type,label,dflt,opts]){
    const v=S.o[n]??=dflt, a=`data-o="${n}"`;
    return `<label>${L(label)}${type==='select'
      ? `<select ${a}>${opts.map(([k,l])=>`<option value="${k}" ${k==v?'selected':''}>${L(l)}</option>`).join('')}</select>`
      : `<input ${a} type="${type}" value="${esc(v)}" ${opts||''}>`}</label>`;
  },
  view(x){
    const d=Tool.def();
    return `<p>${L(x.desc)}. ${t('private')}</p>${d.note?`<p><small>${L(d.note)}</small></p>`:''}<br>
    <div class="drop">${icon(x.icon)}<br><button class="btn" data-act="pick">${icon('plus')}${t('add')}</button><p>${d.accept}</p>
    <input type="file" id="pick" accept="${d.accept}" ${d.multi?'multiple':''} hidden></div><div id="files"></div>
    <div class="opts">${(d.fields||[]).map(Tool.field).join('')}</div>${d.html?d.html():''}<div id="extra"></div>
    ${S.busy?`<progress id="prog" max="1" value="0"></progress><p class="row"><span class="spin"></span><span id="pct">0%</span><button class="btn" data-act="cancel">${icon('x')}${L(['Bekor qilish','Cancel','Отмена'])}</button></p>`:''}
    ${S.out?`<label>${L(['Fayl nomi','File name','Имя файла'])}<input id="outname" value="${esc(S.out.name)}"></label>`:''}
    <p id="msg" role="status" class="${S.ok?'ok':'bad'}">${esc(L(S.msg))}</p>
    <div class="row"><button class="btn primary" data-act="run" ${S.busy?'disabled':''}>${icon('play')}${L(['Bajarish','Process','Обработать'])}</button>
    ${S.out?`<a class="btn primary" href="${S.out.url}" download="${esc(S.out.name)}">${icon('download')}${L(['Yuklab olish','Download','Скачать'])}</a>`:''}
    <button class="btn" data-act="reset">${icon('rotate-ccw')}${L(['Tozalash','Reset','Сбросить'])}</button></div>`;
  },
  mount(){
    const el=$('#files'); if(!el) return;
    el.innerHTML=S.files.map((f,i)=>`<div class="card file" draggable="true" data-drag="files" data-i="${i}"><span>${esc(f.name)} <small>${sizeOf(f.size)}</small></span>
    ${Tool.def().multi?`<button class="btn" data-act="up" data-i="${i}" aria-label="${L(['Yuqoriga','Move up','Вверх'])}">${icon('arrow-up')}</button><button class="btn" data-act="down" data-i="${i}" aria-label="${L(['Pastga','Move down','Вниз'])}">${icon('arrow-down')}</button>`:''}
    <button class="btn" data-adv="peek" data-i="${i}" aria-label="${L(['Ko‘rish','Preview','Просмотр'])}">${icon('eye')}</button><button class="btn" data-act="del" data-i="${i}" aria-label="${L(['O‘chirish','Delete','Удалить'])}">${icon('x')}</button></div>`).join('');
    if(window.pdfjsLib||!['organize','add-text','sign'].includes(Tool.id())) Tool.def().mount?.();
    else if(S.files.length||Tool.id()==='sign') Tool.libs().then(()=>Tool.def().mount?.()).catch(e=>toast(L(T.err),'bad'));
    lucide.createIcons();
  },
  refresh(){ $('#main').innerHTML=VIEWS.tool(); lucide.createIcons(); Tool.mount(); },
  dirty(){ if(S.out) dropUrl(S.out.url); S.out=null; S.msg=''; },
  error(e){ S.ok=false; S.msg = e instanceof U ? e.a : T.err; },
  async add(list){
    if(S.busy) return;
    const d=Tool.def(), ok=list.filter(f=>d.accept.split(',').includes('.'+f.name.split('.').pop().toLowerCase()));
    Tool.dirty();
    if(ok.length){ S.files=d.multi?[...S.files,...ok]:[ok[0]]; Tool.changed(); }
    if(ok.length<list.length){S.ok=false;S.msg=T.bad;}
    try{ if(ok.length){ await Tool.libs(); await d.onFile?.(S.files[0]); } }catch(e){ Tool.error(e); }
    Tool.refresh();
  },
  changed(){ S.pages=[]; S.loaded=null; S.o.page=1; },
  async act(a,i){
    if(a==='cancel') return S.busy&&S.cancel();
    if(S.busy) return;
    const F=S.files;
    if(a==='reset'){ Tool.dirty(); Object.assign(S,{files:[],o:{},pages:[],loaded:null,sig:''}); }
    else if(a==='del'){ Tool.dirty(); F.splice(i,1); Tool.changed(); }
    else if(a==='up'||a==='down'){ const j=i+(a==='up'?-1:1); if(!F[j]) return; [F[i],F[j]]=[F[j],F[i]]; Tool.dirty(); }
    else if(a==='run'){
      const d=Tool.def(); Tool.dirty();
      if(F.length<(d.min||1)){ S.ok=false; S.msg=T.need; return Tool.refresh(); }
      S.busy=true; const job=S.job=Symbol(), list=[...F]; Tool.refresh();
      const stop=['Bekor qilindi.','Cancelled.','Отменено.'];
      const cancelled=new Promise((_,no)=>S.cancel=()=>{S.job=null;no(new U(stop));});
      const prog=p=>{ if(S.job!==job) throw new U(stop); const b=$('#prog'); if(b){b.value=p;$('#pct').textContent=Math.round(p*100)+'%';} };
      try{
        const o={...S.o}, [blob,name]=await Promise.race([Tool.libs().then(()=>d.run(list,o,prog)),cancelled]);
        S.out={url:blobUrl(blob),name}; S.ok=true;
        S.msg=['Tayyor! Natijani yuklab oling.','Done! Download the result.','Готово! Скачайте результат.'];
        store.set('done',store.get('done',0)+1); toast(L(S.msg),'ok');
        await record(list,[blob,name],true);
      }catch(e){ Tool.error(e); const stopped=S.job!==job; toast(L(S.msg),stopped?'warn':'bad'); if(!stopped) await record(list,null,false); }
      S.busy=false;
    } else return d_act(a,i);
    Tool.refresh();
  }
};
const d_act = (a,i) => Tool.def().act?.(a,i);
document.addEventListener('input', e => { const n=e.target.dataset?.o; if(n){ S.o[n]=e.target.value; Tool.dirty(); } });
let dragged=null;
document.addEventListener('dragstart', e => { const n=e.target.closest?.('[data-drag]'); if(n){ dragged=n; e.dataTransfer.setData('text/plain',n.dataset.i); } });
document.addEventListener('dragend', () => dragged=null);
document.addEventListener('drop', e => {
  const n=e.target.closest?.('[data-drag]');
  if(!dragged||!n||n.dataset.drag!==dragged.dataset.drag) return;
  const arr=S[n.dataset.drag]; arr.splice(+n.dataset.i,0,...arr.splice(+dragged.dataset.i,1));
  dragged=null; Tool.dirty(); Tool.refresh();
});
// Sahifa preview: bosib joy tanlash (Add Text, Sign)
const placer = {
  fields:[['page','number',['Sahifa','Page','Страница'],1,'min="1"']],
  async mount(){
    const f=S.files[0]; if(!f) return;
    try{
      const pdf=await view(f), n=Math.min(Math.max(1,+S.o.page||1),pdf.numPages);
      const c=await canvasOf(pdf,n,1), box=$('#extra'); await pdf.destroy(); if(!box||S.files[0]!==f) return;
      S.o.x??=.5; S.o.y??=.8;
      box.innerHTML=`<p>${L(['Joylashtirish uchun sahifani bosing.','Click the page to place it.','Нажмите на страницу, чтобы выбрать место.'])}</p><div class="place"><i></i></div>`;
      const w=box.querySelector('.place'), m=w.querySelector('i'), mark=()=>{m.style.left=S.o.x*100+'%';m.style.top=S.o.y*100+'%';};
      w.prepend(c); mark();
      c.onclick=e=>{const r=c.getBoundingClientRect(); S.o.x=(e.clientX-r.left)/r.width; S.o.y=(e.clientY-r.top)/r.height; Tool.dirty(); mark();};
    }catch(e){ Tool.error(e); $('#msg').textContent=L(S.msg); }
  }
};
document.addEventListener('change', e => { if(e.target.dataset?.o==='page') Tool.def().mount?.(); });
