reg('word-to-pdf',{accept:'.docx,.doc',note:['Murakkab Word maketi aniq saqlanmasligi mumkin; PDF sahifalari rasm ko‘rinishida bo‘ladi.','Complex Word layouts may differ; PDF pages are images.','Сложная вёрстка может отличаться; страницы PDF — картинки.'],
async run([f],o,prog){
  if(/\.doc$/i.test(f.name)) fail('Eski .doc formati qo‘llab-quvvatlanmaydi. Faylni .docx qilib saqlang.','Legacy .doc is not supported. Save it as .docx.','Формат .doc не поддерживается. Сохраните как .docx.');
  const {value}=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});
  if(!value) fail('Hujjat bo‘sh.','The document is empty.','Документ пуст.');
  const doc=await PDFLib.PDFDocument.create(); await htmlPdf(doc,value,prog);
  return out(doc,base(f));
}});
