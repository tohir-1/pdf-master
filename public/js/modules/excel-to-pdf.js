reg('excel-to-pdf',{accept:'.xls,.xlsx',note:['Qiymatlar jadval sifatida chiqadi; diagramma va ranglar ko‘chirilmaydi.','Values are exported as tables; charts and colors are not kept.','Переносятся значения; диаграммы и цвета не сохраняются.'],
async run([f],o,prog){
  const wb=XLSX.read(await f.arrayBuffer()), doc=await PDFLib.PDFDocument.create();
  for(const [i,n] of wb.SheetNames.entries()){
    if(!wb.Sheets[n]['!ref']) continue;
    await htmlPdf(doc,`<h2>${esc(n)}</h2>`+XLSX.utils.sheet_to_html(wb.Sheets[n]),()=>prog(i/wb.SheetNames.length));
  }
  if(!doc.getPageCount()) fail('Jadval bo‘sh.','The workbook is empty.','Таблица пуста.');
  return out(doc,base(f));
}});
