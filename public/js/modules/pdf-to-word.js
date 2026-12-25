reg('pdf-to-word',{accept:'.pdf',note:['Faqat matn ko‘chiriladi; rasm va maket saqlanmaydi.','Only text is converted; images and layout are not kept.','Переносится только текст.'],
async run([f],o,prog){
  const pages=await textRows(f,prog), {Document,Paragraph,Packer}=docx;
  const doc=new Document({sections:pages.map(rows=>({children:rows.map(r=>new Paragraph(r.join('    ')))}))});
  return [await Packer.toBlob(doc),base(f)+'.docx'];
}});
