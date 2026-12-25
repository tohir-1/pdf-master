// Vositalar reyestri. Ishlash mantig‘i: js/modules/<id>.js
const TOOLS = [
['merge','combine','PDF Merge','PDF’larni birlashtirish','Combine PDFs','Объединить PDF'],
['compress','minimize-2','PDF Compress','PDF hajmini kichraytirish','Reduce PDF size','Сжать PDF'],
['image-to-pdf','image','Image to PDF','JPG, PNG, WEBP → PDF','JPG, PNG, WEBP → PDF','JPG, PNG, WEBP → PDF'],
['word-to-pdf','file-text','Word to PDF','DOCX → PDF','DOCX → PDF','DOCX → PDF'],
['pdf-to-word','file-type','PDF to Word','PDF matni → DOCX','PDF text → DOCX','Текст PDF → DOCX'],
['split','scissors','PDF Split','Sahifalarni ajratish','Extract pages','Извлечь страницы'],
['excel-to-pdf','table','Excel to PDF','XLS, XLSX → PDF','XLS, XLSX → PDF','XLS, XLSX → PDF'],
['pdf-to-excel','sheet','PDF to Excel','PDF matni → XLSX','PDF text → XLSX','Текст PDF → XLSX'],
['pdf-to-jpg','file-image','PDF to JPG','Sahifalar → JPG','Pages to JPG','Страницы в JPG'],
['pdf-to-png','images','PDF to PNG','Sahifalar → PNG','Pages to PNG','Страницы в PNG'],
['organize','layout-grid','Organize PDF','Sahifalarni tartiblash va o‘chirish','Reorder and delete pages','Порядок и удаление страниц'],
['rotate','rotate-cw','Rotate PDF','Sahifalarni aylantirish','Rotate pages','Повернуть страницы'],
['add-text','type','Add Text','PDF’ga matn qo‘shish','Add text to PDF','Добавить текст'],
['sign','pen-tool','Sign PDF','Imzo qo‘shish','Add your signature','Добавить подпись'],
['watermark','droplet','Watermark PDF','Watermark qo‘shish','Add a watermark','Водяной знак'],
['page-numbers','hash','Page Numbers','Sahifa raqamlari','Number the pages','Номера страниц'],
['metadata','tags','Edit Metadata','Metadata tahrirlash','Edit metadata','Метаданные'],
['protect','lock','Protect / Unlock PDF','Parol qo‘yish yoki ochish','Set or remove a password','Установить или снять пароль']
].map(([id,icon,name,...desc])=>({id,icon,name,desc}));
