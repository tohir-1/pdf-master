reg('split',{accept:'.pdf',fields:[['range','text',['Sahifalar (masalan: 1-3,5)','Pages (e.g. 1-3,5)','Страницы (например: 1-3,5)'],'1']],
async run([f],o){
  const s=await load(f), doc=await PDFLib.PDFDocument.create();
  (await doc.copyPages(s,ranges(o.range,s.getPageCount()))).forEach(p=>doc.addPage(p));
  return out(doc,base(f)+'-split');
}});
