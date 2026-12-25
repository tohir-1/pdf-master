// HTML sahifalar, config.js, sitemap.xml va robots.txt yaratadi:  node build.mjs
import {readFileSync, writeFileSync} from 'node:fs';
try{ process.loadEnvFile(); }catch{}
const site=(process.env.SITE_URL||process.env.URL||'').replace(/\/$/,''), old=JSON.parse(readFileSync('public/js/config.js','utf8').trim().replace(/^window\.PM_CONFIG=|;$/g,''));
const email=process.env.CONTACT_EMAIL||old.email||'';
const TOOLS=new Function(readFileSync('public/js/tools.js','utf8')+';return TOOLS')();
const pages=[
 ['index','home','Bepul onlayn PDF vositalari','18 ta PDF vositasi: birlashtirish, siqish, konvertatsiya, imzo va parol. Fayllar brauzerda ishlanadi.'],
 ['tools','tools','Barcha PDF vositalari','PDF Master’dagi 18 ta vosita ro‘yxati.'],
 ['features','features','Imkoniyatlar','Tezkor, bepul va brauzerda ishlaydigan PDF vositalari.'],
 ['about','about','Biz haqimizda','PDF Master platformasi, maqsadi va afzalliklari.'],
 ['contact','contact','Aloqa','PDF Master bilan bog‘lanish.'],
 ['faq','faq','Savol-javob','PDF Master haqida ko‘p beriladigan savollar.'],
 ['privacy','privacy','Maxfiylik siyosati','Fayllar va ma’lumotlar qanday saqlanadi.'],
 ['terms','terms','Foydalanish shartlari','PDF Master’dan foydalanish shartlari.'],
 ...['dashboard','profile','history','settings','files','downloads'].map(p=>[p,p,p[0].toUpperCase()+p.slice(1),'PDF Master shaxsiy sahifasi.',true]),
 ['admin','admin','Admin','Boshqaruv paneli.',true],
 ['404','notfound','404','Sahifa topilmadi.',true],
 ...TOOLS.map(t=>[t.id,'tool',t.name,`${t.name}: ${t.desc[0]}. Brauzerda, bepul.`])
];
for(const [file,page,title,desc,hidden] of pages){
 const full=`${title} | PDF Master`, url=site&&`${site}/${file==='index'?'':file+'.html'}`;
 writeFileSync(`public/${file}.html`,`<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="connect-src 'self' blob: data:; form-action 'self' mailto:; object-src 'none'">
${page==='notfound'?'<base href="/">\n':''}<title>${full}</title>
<meta name="description" content="${desc}">${hidden?'\n<meta name="robots" content="noindex">':''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="PDF Master">
<meta property="og:title" content="${full}">
<meta property="og:description" content="${desc}">${site?`
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}/og.png">
<link rel="canonical" href="${url}">`:''}
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;800&display=swap">
<link rel="stylesheet" href="css/style.css">
<script src="js/theme.js"></script>
</head>
<body data-page="${page}"${page==='tool'?` data-tool="${file}"`:''}>
<a class="skip" href="#main">↓</a>
<header id="header"></header>
<main id="main"></main>
<footer id="footer"></footer>
<div id="toast" role="status"></div>
<noscript>PDF Master ishlashi uchun JavaScript yoqilgan bo‘lishi kerak.</noscript>
<script src="https://cdn.jsdelivr.net/npm/lucide@0.383.0/dist/umd/lucide.min.js" defer></script>
${['config','i18n','tools','core',...(page==='tool'?['modules/'+file]:[]),'app','account','advanced',...(page==='admin'?['admin']:[])].map(s=>`<script src="js/${s}.js" defer></script>`).join('\n')}
</body>
</html>
`);
}
writeFileSync('public/js/config.js',`window.PM_CONFIG=${JSON.stringify({...old,email})};\n`);
writeFileSync('public/robots.txt',`User-agent: *\nAllow: /\n${site?`Sitemap: ${site}/sitemap.xml\n`:''}`);
if(site) writeFileSync('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p=>!p[4]).map(([f])=>`<url><loc>${site}/${f==='index'?'':f+'.html'}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${pages.length} sahifa${site?' + sitemap':' (SITE_URL yo‘q: sitemap o‘tkazib yuborildi)'}`);
