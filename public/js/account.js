// Profil, dashboard, tarix, sozlamalar va ma'lumot sahifalari
const tr = (u,e,r) => [u,e,r][lang];
const fmt = (d,time=true) => new Date(d)[time?'toLocaleString':'toLocaleDateString'](['uz-UZ','en-GB','ru-RU'][lang]);
Object.assign(T,{dashboard:['Kabinet','Dashboard','Кабинет'],profile:['Profil','Profile','Профиль'],history:['Tarix','History','История'],settings:['Sozlamalar','Settings','Настройки'],faq:['FAQ','FAQ','FAQ']});
const moreLinks = () => ['dashboard','files','downloads','history','settings','faq'].map(k=>`<a href="${k}.html">${t(k)}</a>`).join('');
const prefs = () => ({history:true, files:true, notify:false, ...store.get('prefs',{})});
// ---- Tarix ----
async function record(files, result, ok){
  const p=prefs(); if(!p.history) return;
  const id=Date.now(), x=tool(), size=files.reduce((s,f)=>s+f.size,0);
  const keep = p.files && x.id!=='protect' && size+(result?.[0].size||0) < 20e6;
  const list=[{id,tool:x.id,names:files.map(f=>f.name),date:id,ok,out:result?.[1],keep},...store.get('hist',[])].slice(0,50);
  try{ if(keep) await idb('readwrite',s=>s.put({files:[...files],blob:result?.[0]},'h'+id)); }catch{ list[0].keep=false; }
  for(const h of list.filter(h=>h.keep).slice(10)){ h.keep=false; idb('readwrite',s=>s.delete('h'+h.id)).catch(()=>{}); }
  store.set('hist',list);
  if(p.notify && window.Notification?.permission==='granted') try{ new Notification('PDF Master',{body:x.name+': '+(ok?'✓':'✕')}); }catch{}
}
async function clearHistory(){
  for(const h of store.get('hist',[])) await idb('readwrite',s=>s.delete('h'+h.id)).catch(()=>{});
  store.set('hist',[]);
}
const rows = list => list.length ? list.map(h=>{const x=TOOLS.find(x=>x.id===h.tool);return `<div class="card item">${icon(x.icon)}<div><b>${esc(h.names.join(', '))}</b><p>${x.name}, ${fmt(h.date)}</p></div>
  <span class="${h.ok?'ok':'bad'}">${h.ok?tr('Muvaffaqiyatli','Success','Успешно'):tr('Xato','Failed','Ошибка')}</span>
  ${h.keep&&h.ok?`<button class="btn" data-acc="get" data-id="${h.id}">${icon('download')}${tr('Yuklab olish','Download','Скачать')}</button>`:''}
  <button class="btn" data-acc="again" data-id="${h.id}">${icon('rotate-cw')}${tr('Qayta ishlash','Process again','Повторить')}</button></div>`}).join('')
  : `<p>${tr('Hozircha amal yo‘q.','No activity yet.','Пока нет операций.')} <a class="link" href="tools.html">${t('tools')}</a></p>`;

// ---- Sahifalar ----
const profileData = () => ({...store.get('user',{}), name: store.get('user')?.name || tr('Foydalanuvchi','User','Пользователь')});
const avatar = u => u.avatar ? `<img class="avatar" src="${u.avatar}" alt="">` : `<span class="avatar">${esc(u.name.trim()[0]?.toUpperCase()||'?')}</span>`;
const input = (name,label,type='text',value='') => `<label>${label}<span class="pw"><input name="${name}" type="${type}" value="${esc(value)}">${type==='password'?`<button type="button" class="btn" data-acc="eye" aria-label="${tr('Parolni ko‘rsatish/yashirish','Show/hide password','Показать/скрыть пароль')}">${icon('eye')}</button>`:''}</span><small class="bad" data-err="${name}"></small></label>`;
const check = (name,label,on) => `<label class="check"><input type="checkbox" name="${name}" ${on?'checked':''}><span>${label}</span></label>`;
const form = (id,body,button) => `<form id="${id}" novalidate>${body}<button class="btn primary">${button}</button></form>`;
const blocks = list => list.map(([h,p])=>`<h3>${h}</h3><p>${p}</p>`).join('');

Object.assign(VIEWS,{
dashboard: () => { const u=profileData(), h=store.get('hist',[]), recent=[...new Set(h.map(x=>x.tool))].slice(0,4), docs=h.filter(x=>x.keep).slice(0,5);
  return sec(tr('Xush kelibsiz','Welcome','Добро пожаловать')+', '+esc(u.name), `<div class="grid"><div class="card">${avatar(u)}<p>${esc(u.name)}</p><a class="link" href="profile.html">${t('profile')}</a></div>
  <div class="card"><h3>${tr('Tezkor amallar','Quick actions','Быстрые действия')}</h3><div class="social wraps">${['merge','compress','image-to-pdf','sign'].map(i=>`<a class="btn" href="${i}.html">${TOOLS.find(x=>x.id===i).name}</a>`).join('')}</div></div>
  <div class="card"><h3>${tr('Oxirgi vositalar','Recently used','Недавние инструменты')}</h3>${recent.map(i=>`<p><a class="link" href="${i}.html">${TOOLS.find(x=>x.id===i).name}</a></p>`).join('')||'<p>—</p>'}</div>
  <div class="card"><h3>${tr('Yuklangan hujjatlar','Uploaded documents','Загруженные документы')}</h3>${docs.map(d=>`<p><button class="link" data-acc="source" data-id="${d.id}">${esc(d.names.join(', '))}</button></p>`).join('')||'<p>—</p>'}</div></div>
  <br><h3>${tr('Amallar tarixi','Processing history','История операций')}</h3>${rows(h.slice(0,5))}<a class="link" href="history.html">${t('history')}</a>`); },
profile: () => { const u=profileData(); return sec(t('profile'), `<div class="card">${avatar(u)}<h3>${esc(u.name)}</h3><p>${tr('Profil faqat shu brauzerda saqlanadi.','Your profile is stored only in this browser.','Профиль хранится только в этом браузере.')}</p></div><br>`
  +form('edit', input('name',tr('Ism','Name','Имя'),'text',u.name)+`<p><button type="button" class="btn" data-acc="browse">${icon('image')}${tr('Avatar rasmini tanlash','Choose avatar image','Выбрать аватар')}</button><input type="file" name="avatar" accept="image/*" hidden> <small></small></p><br>`, tr('Saqlash','Save','Сохранить')),'narrow'); },
history: () => sec(t('history'), `<p>${tr('Fayllar faqat shu brauzerda saqlanadi (oxirgi 10 ta amal, 20 MB gacha).','Files are kept only in this browser (last 10 tasks, up to 20 MB).','Файлы хранятся только в этом браузере (10 последних операций, до 20 МБ).')}</p><br>${rows(store.get('hist',[]))}<br><button class="btn" data-acc="clear">${icon('trash-2')}${tr('Tarixni tozalash','Clear history','Очистить историю')}</button>`),
settings: () => { const p=prefs(); return sec(t('settings'), `<h3>${tr('Ko‘rinish va til','Appearance and language','Вид и язык')}</h3><div class="social wraps">${['light','dark'].map(m=>`<button class="btn ${theme===m?'primary':''}" data-acc="mode" data-id="${m}">${m==='light'?tr('Yorug‘','Light','Светлая'):tr('Qorong‘i','Dark','Тёмная')}</button>`).join('')}${['UZ','EN','RU'].map((l,i)=>`<button class="btn ${lang===i?'primary':''}" data-acc="lang" data-id="${i}">${l}</button>`).join('')}</div><br>
  <h3>${tr('Bildirishnomalar','Notifications','Уведомления')}</h3>${check('notify',tr('Amal tugaganda brauzer bildirishnomasi','Browser notification when a task finishes','Уведомление после завершения'),p.notify)}
  <h3>${tr('Maxfiylik','Privacy','Конфиденциальность')}</h3>${check('history',tr('Tarixni saqlash','Save history','Сохранять историю'),p.history)}${check('files',tr('Fayllarni tarix uchun saqlash','Keep files for history','Хранить файлы для истории'),p.files)}
  <button class="btn" data-acc="clear">${tr('Tarixni tozalash','Clear history','Очистить историю')}</button><br><br><h3>${tr('Ma’lumotlar','Data','Данные')}</h3><div class="social wraps"><a class="btn" href="profile.html">${t('profile')}</a><button class="btn" data-acc="delete">${tr('Barcha ma’lumotlarni o‘chirish','Delete all data','Удалить все данные')}</button></div>`,'narrow'); },
about: () => sec(t('about'), blocks([[tr('Platforma haqida','The platform','О платформе'),t('aboutText')],[tr('Maqsad','Our goal','Цель'),tr('Kundalik hujjat ishlarini dastur o‘rnatmasdan bajarish imkonini berish.','Let people handle everyday documents without installing software.','Помогать работать с документами без установки программ.')]])+`<br><h3>${tr('Afzalliklar','Advantages','Преимущества')}</h3><br>${feats()}`,'narrow'),
contact: () => { const tg=CONFIG.telegram?.startsWith('https://t.me/')?CONFIG.telegram:''; return sec(t('contact'), (CONFIG.email?`<p>Email: <a class="link" href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a></p>`:'')
  +(tg?`<p>Telegram: <a class="link" href="${esc(tg)}" target="_blank" rel="noopener">@${esc(tg.slice(13))}</a></p><br>`:'')
  +form('contact', input('name',tr('Ism','Name','Имя'))+input('email','Email','email')+`<label>${tr('Xabar','Message','Сообщение')}<textarea name="msg" rows="5" maxlength="1500"></textarea><small class="bad" data-err="msg"></small></label>`, tr('Telegram orqali yuborish','Send via Telegram','Отправить в Telegram'))
  +`<p><small>${tr('Telegram ochiladi: xabar yetib borishi uchun u yerda “Yuborish” tugmasini bosing.','Telegram will open: press Send there to deliver the message.','Откроется Telegram: нажмите там «Отправить».')}</small></p>`,'narrow'); },
faq: () => sec('FAQ', [
  [tr('Fayllarim serverga yuklanadimi?','Are my files uploaded?','Файлы отправляются на сервер?'),t('private')],
  [tr('Xizmat bepulmi?','Is it free?','Это бесплатно?'),tr('Ha, mavjud vositalar bepul.','Yes, the current tools are free.','Да, все доступные инструменты бесплатны.')],
  [tr('Skanerlangan PDF Word’ga o‘tadimi?','Can scanned PDFs become Word?','Сканы конвертируются в Word?'),tr('Yo‘q, OCR hozircha yo‘q.','No, OCR is not available yet.','Нет, OCR пока нет.')],
  [tr('Parolni unutsam, PDF ochiladimi?','Can you unlock a PDF without the password?','Можно открыть PDF без пароля?'),tr('Yo‘q, mavjud parol kerak.','No, the existing password is required.','Нет, нужен действующий пароль.')],
  [tr('Ro‘yxatdan o‘tish kerakmi?','Do I need an account?','Нужна регистрация?'),tr('Yo‘q, barcha vositalar darhol ishlaydi.','No, every tool works right away.','Нет, все инструменты работают сразу.')]
 ].map(([q,a])=>`<details class="card" name="faq"><summary>${q}</summary><p>${a}</p></details>`).join(''),'narrow'),
privacy: () => sec(t('privacy'), blocks([[tr('Fayllar','Files','Файлы'),t('private')],[tr('Brauzerda saqlanadi','Stored in your browser','Хранится в браузере'),tr('Til, mavzu, profil, avatar, sozlamalar, tarix va (yoqilgan bo‘lsa) fayllar. Ular shu brauzerdan foydalanadiganlarning hammasiga ko‘rinadi; umumiy kompyuterda o‘chirib qo‘ying.','Language, theme, profile, avatar, settings, history and (if enabled) files. Anyone using this browser can see them; turn this off on shared computers.','Язык, тема, профиль, аватар, настройки, история и (если включено) файлы. Их видит любой пользователь этого браузера; на общем компьютере отключите.')],[tr('Tashqi xizmatlar','Third parties','Сторонние сервисы'),tr('Kutubxona va shriftlar CDN’dan yuklanadi.','Libraries and fonts load from CDNs.','Библиотеки и шрифты загружаются с CDN.')],[tr('O‘chirish','Deletion','Удаление'),tr('Sozlamalar sahifasida tarix va ma’lumotlarni o‘chirishingiz mumkin.','Delete history and data on the Settings page.','Удалить историю и данные можно в настройках.')]]),'narrow'),
terms: () => sec(t('terms'), blocks([[tr('Xizmat','Service','Сервис'),t('termsText')],[tr('Javobgarlik','Liability','Ответственность'),tr('Natijani foydalanishdan oldin tekshiring.','Check every result before relying on it.','Проверяйте результат перед использованием.')]]),'narrow')
});

// ---- Hodisalar ----
function canStore(){ try{ localStorage.setItem('pm_test','1'); localStorage.removeItem('pm_test'); sessionStorage.setItem('pm_test','1'); sessionStorage.removeItem('pm_test'); return true; }catch{ return false; } }
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f=e.target, d=Object.fromEntries(new FormData(f));
  const e1={}, need=tr('Maydonni to‘ldiring.','This field is required.','Заполните поле.');
  for(const el of f.querySelectorAll('input:not([type=file]),textarea')) if(!el.value.trim()) e1[el.name]=need;
  if(d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e1.email=tr('Email noto‘g‘ri.','Invalid email.','Неверный email.');
  f.querySelectorAll('[data-err]').forEach(s=>s.textContent=e1[s.dataset.err]||'');
  const first=Object.keys(e1)[0];
  if(first){ toast(e1[first],'bad'); return f.querySelector(`[name="${first}"]`)?.focus(); }
  if(f.id==='contact'){
    store.set('msgs',[{id:Date.now(),name:d.name.trim(),email:d.email.trim(),msg:d.msg.trim()},...store.get('msgs',[])].slice(0,50));
    const url=(CONFIG.telegram||'https://t.me/TohirTarilov')+'?text='+encodeURIComponent(`PDF Master\n${d.name}\n${d.email}\n\n${d.msg}`);
    if(!window.open(url,'_blank')) location.href=url; else f.reset();
  }
  if(f.id==='edit'){
    const next={...store.get('user',{}),name:d.name.trim()};
    try{
      if(d.avatar?.size){ const b=await createImageBitmap(d.avatar), c=document.createElement('canvas'), m=Math.min(b.width,b.height); c.width=c.height=128;
        c.getContext('2d').drawImage(b,(b.width-m)/2,(b.height-m)/2,m,m,0,0,128,128); b.close(); next.avatar=c.toDataURL('image/jpeg',.85); }
    }catch{ return toast(t('bad'),'bad'); }
    store.set('user',next); render(); toast(tr('Saqlandi.','Saved.','Сохранено.'),'ok');
  }
});
document.addEventListener('click', async e => {
  const b=e.target.closest('[data-acc]'); if(!b) return;
  const a=b.dataset.acc, id=b.dataset.id;
  if(a==='browse'){ const i=b.nextElementSibling; i.onchange=()=>i.nextElementSibling.textContent=i.files[0]?.name||''; i.click(); }
  if(a==='mode'){ theme=id; store.set('theme',id); render(); }
  if(a==='lang'){ lang=+id; store.set('lang',lang); render(); }
  if(a==='clear' && confirm(tr('Tarix o‘chirilsinmi?','Clear history?','Очистить историю?'))){ await clearHistory(); render(); }
  if(a==='delete' && confirm(tr('Barcha ma’lumotlar o‘chirilsinmi?','Delete all data?','Удалить все данные?'))){ await clearHistory(); ['user','prefs','done','mini','session'].forEach(k=>localStorage.removeItem('pm_'+k)); location.href='index.html'; }
  if(['get','again','source'].includes(a)){
    const h=store.get('hist',[]).find(h=>h.id==id), data=h.keep ? await idb('readonly',s=>s.get('h'+id)).catch(()=>null) : null;
    const save=(blob,name)=>{const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),60000);};
    if(a==='again'){ if(data) await idb('readwrite',s=>s.put(data.files,'pending')); location.href=h.tool+'.html'; }
    else if(!data) toast(tr('Fayl saqlanmagan.','The file was not kept.','Файл не сохранён.'));
    else if(a==='get') save(data.blob,h.out);
    else data.files.forEach(f=>save(f,f.name));
  }
});
document.addEventListener('change', async e => {
  const n=e.target.name; if(document.body.dataset.page!=='settings'||!['notify','history','files'].includes(n)) return;
  let v=e.target.checked;
  if(n==='notify'&&v){ v=window.Notification ? await Notification.requestPermission()==='granted' : false;
    if(!v){ e.target.checked=false; toast(tr('Brauzer ruxsat bermadi.','The browser did not allow it.','Браузер не разрешил.')); } }
  store.set('prefs',{...prefs(),[n]:v});
});
