// <head> ichida ishlaydi: sahifa chizilishidan oldin mavzuni qo‘yadi
(()=>{ let t; try{ t=JSON.parse(localStorage.getItem('pm_theme')); }catch{}
  document.documentElement.dataset.theme = t || (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'); })();
window.lucide ??= {createIcons(){}}; // ikonkalar CDN’i ochilmasa ham sayt ishlaydi
