# PDF Master
18 ta PDF vositasi, UZ / EN / RU, Dark/Light. Fayllar brauzerning o‘zida qayta ishlanadi. Framework va npm paketlari kerak emas.

## Lokal ishga tushirish
    cd public
    python -m http.server 8000
`http://localhost:8000` ni oching. Kutubxonalar CDN’dan yuklanadi, internet kerak.

## Build (Node 22)
    cp .env.example .env     # SITE_URL, CONTACT_EMAIL
    node build.mjs
HTML sahifalar, `config.js`, `robots.txt` va (SITE_URL bo‘lsa) `sitemap.xml` yaratiladi.
HTML’ni qo‘lda emas, `build.mjs` orqali o‘zgartiring.

## GitHub
    git init && git add . && git commit -m "PDF Master"
    git branch -M main
    git remote add origin https://github.com/<login>/<repo>.git
    git push -u origin main

## Netlify
GitHub repo’ni “Add new project → Import” orqali ulang: sozlamalar `netlify.toml`dan olinadi.
`CONTACT_EMAIL` ni Environment variables bo‘limida kiriting; sayt manzili (`URL`) avtomatik olinadi.
Drag & drop bilan `public/` papkasini yuklasangiz build ishlamaydi (sitemap va email qo‘shilmaydi).

## Tuzilma
- public/js/core.js: vositalar uchun umumiy qism va lazy loading
- public/js/modules/: 18 ta vosita
- public/js/app.js, account.js, advanced.js: sahifalar, profil, qidiruv/fayllar/preview
- tests/smoke.py: to‘liq sinov (ko‘rsatma fayl boshida)

## Cheklovlar
- Ro‘yxatdan o‘tish yo‘q; profil ixtiyoriy va faqat brauzerda saqlanadi.
- `.doc` va OCR yo‘q. Word/Excel → PDF sahifalari rasm ko‘rinishida; PDF → Word/Excel faqat matnni ko‘chiradi.
- Kuchli siqishda matn rasmga aylanadi.
- Unlock mavjud parolni talab qiladi.
- Vosita nomlari (PDF Merge va h.k.) barcha tillarda inglizcha; qidiruv tizimlari uchun meta matnlar o‘zbekcha.

## Admin panel
`/admin.html`. Email, Telegram, e’lon, vositalarni yoqish/o‘chirish va parol. O‘zgarishlar `config.js` bo‘lib yuklab olinadi; uni `public/js/` ga qo‘yib, qayta joylang.
Kirish tekshiruvi brauzerda bo‘ladi: bu haqiqiy himoya emas, maxfiy ma’lumot saqlamang.
