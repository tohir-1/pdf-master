// Har bir matn: [UZ, EN, RU]
const T = {
home:['Bosh sahifa','Home','Главная'], tools:['Barcha vositalar','All Tools','Все инструменты'],
features:['Imkoniyatlar','Features','Возможности'], about:['Biz haqimizda','About','О нас'], contact:['Aloqa','Contact','Контакты'],
login:['Kirish','Login','Войти'], register:['Ro‘yxatdan o‘tish','Register','Регистрация'], logout:['Chiqish','Log out','Выйти'],
title:['PDF bilan ishlash endi oson','PDF work, made simple','Работать с PDF теперь просто'],
lead:['Fayllarni birlashtiring, ajrating va rasmlardan PDF yarating. Hammasi brauzeringizda.','Merge, split and turn images into PDF, right in your browser.','Объединяйте, разделяйте и создавайте PDF из картинок прямо в браузере.'],
private:['Fayllaringiz serverga yuklanmaydi, qurilmangizda qayta ishlanadi.','Your files are never uploaded. They are processed on your device.','Файлы не загружаются на сервер и обрабатываются на вашем устройстве.'],
drop:['Faylni shu yerga tashlang','Drop your file here','Перетащите файл сюда'], choose:['PDF tanlash','Choose PDF','Выбрать PDF'],
formats:['Formatlar: PDF, DOCX, XLS, XLSX, JPG, PNG, WEBP','Formats: PDF, DOCX, XLS, XLSX, JPG, PNG, WEBP','Форматы: PDF, DOCX, XLS, XLSX, JPG, PNG, WEBP'],
popular:['Ommabop vositalar','Popular tools','Популярные инструменты'], why:['Nega PDF Master','Why PDF Master','Почему PDF Master'],
sTools:['vosita','tools','инструментов'], sFormats:['format','formats','форматов'], sDone:['bu qurilmada bajarilgan amallar','tasks done on this device','операций на этом устройстве'],
pages:['Sahifalar','Pages','Страницы'], privacy:['Maxfiylik siyosati','Privacy Policy','Конфиденциальность'], terms:['Foydalanish shartlari','Terms','Условия'],
share:['Ulashish','Share','Поделиться'], add:['Fayl qo‘shish','Add files','Добавить файлы'], 
bad:['Bu fayl turi mos emas.','This file type is not supported here.','Этот тип файла не подходит.'],
need:['Fayllar yetarli emas.','Not enough files.','Недостаточно файлов.'],
err:['Bajarib bo‘lmadi. Fayl, sahifalar va internetni tekshiring.','Failed. Check the file, page range and connection.','Ошибка. Проверьте файл, страницы и интернет.'],
noUser:['Profil topilmadi. Avval ro‘yxatdan o‘ting.','No profile found. Register first.','Профиль не найден. Сначала зарегистрируйтесь.'],
aboutText:['PDF Master kundalik PDF ishlarini bitta qulay joyga jamlaydi. Asosiy tamoyilimiz: fayl egasining qurilmasida qoladi.','PDF Master brings everyday PDF tasks into one place. Our principle: your file stays on your device.','PDF Master объединяет повседневные задачи с PDF. Наш принцип: файл остаётся на вашем устройстве.'],
privacyText:['Fayllar serverga yuborilmaydi. Til, mavzu, demo profil va amallar soni brauzeringiz xotirasida saqlanadi. Kutubxona va shriftlar tashqi CDN’dan yuklanadi.','Files are not sent to a server. Language, theme, demo profile and task count are kept in your browser. Libraries and fonts load from external CDNs.','Файлы не отправляются на сервер. Язык, тема, демо-профиль и счётчик хранятся в браузере. Библиотеки и шрифты загружаются с CDN.'],
termsText:['Xizmat bepul va “boricha” taqdim etiladi. Faqat ishlashga haqqingiz bor fayllardan foydalaning va asl nusxani saqlab qoling.','The service is free and provided as is. Only use files you have the right to use, and keep the originals.','Сервис бесплатный и предоставляется «как есть». Используйте только файлы, на которые имеете право, и храните оригиналы.']
};
const FEATURES = [
['zap',['Tezkor ishlash','Fast','Быстро'],['Fayl yuklashni kutmaysiz.','No upload waiting.','Без ожидания загрузки.']],
['gift',['Bepul vositalar','Free tools','Бесплатно'],['To‘lovsiz foydalaning.','Use at no cost.','Пользуйтесь без оплаты.']],
['shield-check',['Xavfsiz ishlov','Secure processing','Безопасно'],['Fayl qurilmada qoladi.','Files stay on your device.','Файлы остаются у вас.']],
['gem',['Sifatni saqlash','Keeps quality','Качество'],['Sahifalar qayta siqilmaydi.','Pages are not recompressed.','Страницы не сжимаются повторно.']],
['smartphone',['Mobilga mos','Mobile friendly','Для мобильных'],['Telefon va planshetda ishlaydi.','Works on phones and tablets.','Работает на телефонах и планшетах.']]
];
