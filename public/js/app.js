const CONFIG = window.PM_CONFIG || {email:''}; // .env → build.mjs → js/config.js
const isOff = id => (CONFIG.off||[]).includes(id);
const $ = s => document.querySelector(s);
const store = {
  get(k, d){try{return JSON.parse(localStorage.getItem('pm_'+k)) ?? d}catch{return d}},
  set(k, v){try{localStorage.setItem('pm_'+k, JSON.stringify(v))}catch{}}
};
let lang = [0,1,2].includes(store.get('lang', 0)) ? store.get('lang', 0) : 0, theme = store.get('theme', matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const page = document.body.dataset.page;
const t = k => T[k][lang];
const icon = n => `<i data-lucide="${n}"></i>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const logo = `<a class="logo" href="index.html">${icon('file-check-2')}PDF Master</a>`;
const NAV = [['home','index'],['tools','tools'],['features','features'],['about','about'],['contact','contact']];
const links = () => NAV.map(([k,f]) => `<a href="${f}.html" class="${page===k?'on':''}">${t(k)}</a>`).join('');
const toast = (m, type='warn') => { const el=document.createElement('div'); el.className='toast '+type;
  el.textContent=({ok:'✓ ',bad:'✕ ',warn:'⚠ '})[type]+m; $('#toast').append(el); setTimeout(()=>el.remove(),4000); };

// Bosh sahifadan tanlangan faylni vosita sahifasiga o‘tkazish (IndexedDB)
const idb = (mode, fn) => new Promise((ok, no) => {
  const r = indexedDB.open('pdfmaster', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('f');
  r.onerror = () => no(r.error);
  r.onsuccess = () => { const tx=r.result.transaction('f',mode), q=fn(tx.objectStore('f')); tx.oncomplete=()=>ok(q.result); tx.onerror=()=>no(tx.error); };
});

const cards = () => `<div class="grid">${TOOLS.filter(x=>!isOff(x.id)).map(x=>`<a class="card" href="${x.id}.html">${icon(x.icon)}<h3>${x.name}</h3><p>${x.desc[lang]}</p></a>`).join('')}</div>`;
const feats = () => `<div class="list">${FEATURES.map(([i,n,d])=>`<div>${icon(i)}<h3>${n[lang]}</h3><p>${d[lang]}</p></div>`).join('')}</div>`;
const sec = (title, body, cls='') => `<section><div class="wrap ${cls}"><h${page==='home'?2:1}>${title}</h${page==='home'?2:1}>${body}</div></section>`;
const tool = () => TOOLS.find(x => x.id === document.body.dataset.tool);

const VIEWS = {
home: () => `<div class="hero"><div class="wrap"><div><h1>${t('title')}</h1><p>${t('lead')}</p><p class="trust">${icon('lock')}${t('private')}</p></div>
  <div class="drop">${icon('upload-cloud')}<h3>${t('drop')}</h3><button class="btn primary" data-act="pick">${icon('plus')}${t('choose')}</button><p>${t('formats')}</p><input type="file" id="pick" accept=".pdf,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp" hidden></div></div></div>
  ${sec(t('popular'),cards())}${sec(t('why'),feats())}
  <div class="wrap"><div class="stats list"><div><b>${TOOLS.filter(x=>!isOff(x.id)).length}</b><span>${t('sTools')}</span></div><div><b>7</b><span>${t('sFormats')}</span></div><div><b>${store.get('done',0)}</b><span>${t('sDone')}</span></div></div></div><section></section>`,
tools: () => sec(t('tools'), cards()),
features: () => sec(t('features'), feats()),
tool: () => sec(tool().name, isOff(tool().id) ? `<p>${tr('Bu vosita vaqtincha o‘chirilgan.','This tool is temporarily unavailable.','Инструмент временно отключён.')}</p>` : Tool.view(tool()), 'narrow'),
notfound: () => sec('404', `<p>${tr('Sahifa topilmadi.','Page not found.','Страница не найдена.')}</p><br><a class="btn primary" href="index.html">${t('home')}</a>`, 'narrow')
};
async function take(incoming){
  if(!incoming.length) return;
  if(page==='files') return addFiles(incoming);
  if(page==='tool') return isOff(tool().id) ? null : Tool.add(incoming);
  const accept = '.pdf,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp';
  const ok = incoming.filter(f => accept.split(',').includes('.'+f.name.split('.').pop().toLowerCase()));
  if(!ok.length) return toast(t('bad'));
  const ext = ok[0].name.split('.').pop().toLowerCase();
  const id = /docx?/.test(ext) ? 'word-to-pdf' : /xlsx?/.test(ext) ? 'excel-to-pdf' : ext==='pdf' ? (ok.length>1?'merge':'split') : 'image-to-pdf';
  try{ await idb('readwrite', s => s.put(ok,'pending')); }catch{}
  location.href = id+'.html';
}
function render(){
  document.documentElement.dataset.theme=theme;
  document.documentElement.lang=['uz','en','ru'][lang];
  $('#header').innerHTML=`<div class="wrap bar">${logo}<button class="btn" id="menu" data-act="menu" aria-label="${tr('Menyu','Menu','Меню')}">${icon('menu')}</button><nav>${links()}</nav><div class="actions">
  <button class="btn" data-adv="search" aria-label="${tr('Qidiruv','Search','Поиск')}" title="Ctrl+K">${icon('search')}</button><button class="btn" data-adv="keys" aria-label="${tr('Yorliqlar','Shortcuts','Клавиши')}" title="?">${icon('keyboard')}</button>
  <select id="lang" aria-label="${tr('Til','Language','Язык')}">${['UZ','EN','RU'].map((l,i)=>`<option value="${i}" ${i===lang?'selected':''}>${l}</option>`).join('')}</select>
  <button class="btn" data-act="theme" aria-label="${tr('Mavzu','Theme','Тема')}">${icon(theme==='dark'?'sun':'moon')}</button>
  <a class="btn" href="dashboard.html">${t('dashboard')}</a></div></div>`;
  $('#main').innerHTML=(CONFIG.note?`<div class="wrap"><p class="demo" style="margin-top:16px">${esc(CONFIG.note)}</p></div>`:'')+(VIEWS[page]||VIEWS.notfound)();
  $('#footer').innerHTML=`<div class="wrap"><div class="list"><div>${logo}<p>${t('private')}</p></div>
  <div><h3>${t('pages')}</h3>${links()}${moreLinks()}</div>
  <div><h3>${t('tools')}</h3>${TOOLS.filter(x=>!isOff(x.id)).map(x=>`<a href="${x.id}.html">${x.name}</a>`).join('')}</div>
  <div><a href="privacy.html">${t('privacy')}</a><a href="terms.html">${t('terms')}</a><a href="contact.html">${t('contact')}</a>
  </div></div><br><p>© ${new Date().getFullYear()} PDF Master</p></div>`;
  document.title='PDF Master | '+(page==='tool'?tool().name:page==='notfound'?'404':t(page));
  lucide.createIcons(); if(page==='tool') Tool.mount(); afterRender();
}
document.addEventListener('click', async e => {
  const b=e.target.closest('[data-act]'); if(!b) return;
  const a=b.dataset.act, i=+b.dataset.i;
  if(a==='menu') $('#header').classList.toggle('open');
  if(a==='theme'){theme=theme==='dark'?'light':'dark';store.set('theme',theme);document.documentElement.dataset.theme=theme;b.innerHTML=icon(theme==='dark'?'sun':'moon');lucide.createIcons();if(page==='settings')render();}
  if(a==='pick') $('#pick').click();
  if(page==='tool' && !['menu','theme','pick'].includes(a)) Tool.act(a,i);
});
document.addEventListener('change', e => {
  if(e.target.id==='lang'){lang=+e.target.value;store.set('lang',lang);render();}
  if(e.target.id==='pick'){take([...e.target.files]);e.target.value='';}
});
['dragover','dragleave','drop'].forEach(n => document.addEventListener(n, e => {
  e.preventDefault();
  $('.drop')?.classList.toggle('over', n==='dragover');
  if(n==='drop' && $('#pick')) take([...e.dataTransfer.files]);
}));
document.addEventListener('DOMContentLoaded', render);
document.addEventListener('DOMContentLoaded', () => { if(page==='tool') idb('readonly',s=>s.get('pending')).then(f=>{if(f){take(f);idb('readwrite',s=>s.delete('pending'));}}).catch(()=>{}); });
