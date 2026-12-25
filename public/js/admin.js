// Admin panel. DIQQAT: tekshiruv brauzerda bo‘ladi, bu haqiqiy server himoyasi emas. Bu yerda maxfiy ma’lumot saqlamang.
Object.assign(T,{admin:['Admin panel','Admin panel','Админ-панель']});
const derive = async (password, salt) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:new TextEncoder().encode(salt), iterations:150000}, key, 256);
  return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('');
};
const isAdmin = () => sessionStorage.getItem('pm_admin') === CONFIG.admin?.hash;
const field = (id,label,value='',type='text') => `<label>${label}<input id="${id}" type="${type}" value="${esc(value)}" autocomplete="off"></label>`;
VIEWS.admin = () => {
  if(!isAdmin()) return sec(t('admin'), field('au',tr('Login','Login','Логин'))+field('ap',tr('Parol','Password','Пароль'),'','password')
    +`<button class="btn primary" data-adm="in">${icon('log-in')}${t('login')}</button>`, 'narrow');
  const h=store.get('hist',[]);
  return sec(t('admin'), `<div class="stats list"><div><b>${TOOLS.length-(CONFIG.off||[]).length}</b><span>${tr('yoqilgan vosita','tools on','включено')}</span></div><div><b>${store.get('done',0)}</b><span>${tr('amal (shu brauzerda)','tasks (this browser)','операций (этот браузер)')}</span></div><div><b>${h.filter(x=>!x.ok).length}</b><span>${tr('xato','errors','ошибок')}</span></div></div><br>
  <h3>${tr('Xabarlar (shu brauzerdan yuborilgan)','Messages (sent from this browser)','Сообщения (из этого браузера)')}</h3>${store.get('msgs',[]).map(m=>`<div class="card item"><div><b>${esc(m.name)}</b> (${esc(m.email)})<p>${esc(m.msg)}</p><small>${fmt(m.id)}</small></div><button class="btn" data-adm="del" data-id="${m.id}">${icon('trash-2')}${tr('O‘chirish','Delete','Удалить')}</button></div>`).join('')||'<p>—</p>'}<br>
  <h3>${tr('Sayt sozlamalari','Site settings','Настройки сайта')}</h3>${field('email',tr('Aloqa emaili','Contact email','Email'),CONFIG.email)}${field('tg','Telegram (https://t.me/…)',CONFIG.telegram||'')}${field('note',tr('E’lon (sayt tepasida chiqadi)','Announcement (shown at the top)','Объявление'),CONFIG.note||'')}
  <h3>${tr('Vositalar (belgilangani yoqilgan)','Tools (checked = on)','Инструменты')}</h3><div class="grid">${TOOLS.map(x=>`<label class="check"><input type="checkbox" class="tool-on" value="${x.id}" ${isOff(x.id)?'':'checked'}><span>${x.name}</span></label>`).join('')}</div>
  <h3>${tr('Yangi parol (bo‘sh qolsa o‘zgarmaydi)','New password (empty = unchanged)','Новый пароль')}</h3>${field('np',tr('Kamida 8 belgi','At least 8 characters','Минимум 8 символов'),'','password')}
  <p>${tr('Saqlash uchun yuklab olingan config.js faylini public/js/ papkasidagi eskisi o‘rniga qo‘ying, keyin saytni qayta joylang.','To save, replace public/js/config.js with the downloaded file and redeploy.','Замените public/js/config.js скачанным файлом и разверните сайт заново.')}</p><br>
  <div class="row"><button class="btn primary" data-adm="save">${icon('download')}config.js</button><button class="btn" data-adm="out">${t('logout')}</button></div>`);
};
document.addEventListener('click', async e => {
  const b=e.target.closest('[data-adm]'); if(!b) return;
  const a=b.dataset.adm, val=id=>$('#'+id).value.trim();
  if(a==='del'){ store.set('msgs',store.get('msgs',[]).filter(m=>m.id!=b.dataset.id)); return render(); }
  if(a==='out'){ sessionStorage.removeItem('pm_admin'); return render(); }
  try{
    if(a==='in'){
      const ad=CONFIG.admin;
      if(!ad || val('au')!==ad.user || await derive($('#ap').value,ad.salt)!==ad.hash) return toast(tr('Login yoki parol xato.','Wrong login or password.','Неверный логин или пароль.'),'bad');
      sessionStorage.setItem('pm_admin',ad.hash); return render();
    }
    const next={...CONFIG, email:val('email'), telegram:val('tg'), note:val('note'), off:[...document.querySelectorAll('.tool-on:not(:checked)')].map(c=>c.value)};
    if(next.telegram && !next.telegram.startsWith('https://t.me/')) return toast('https://t.me/…','warn');
    const pw=$('#np').value;
    if(pw){
      if(pw.length<8) return toast(tr('Parol kamida 8 belgi.','Password needs 8+ characters.','Минимум 8 символов.'),'warn');
      const salt=String(crypto.getRandomValues(new Uint32Array(4)));
      next.admin={user:CONFIG.admin.user, salt, hash:await derive(pw,salt)};
    }
    saveAs(new Blob([`window.PM_CONFIG=${JSON.stringify(next)};\n`],{type:'text/javascript'}),'config.js');
  }catch{ toast(tr('Saytni localhost yoki https orqali oching.','Open the site over localhost or https.','Откройте сайт через localhost или https.'),'bad'); }
});
document.addEventListener('keydown', e => { if(e.key==='Enter' && ['au','ap'].includes(e.target.id)) $('[data-adm=in]').click(); });
