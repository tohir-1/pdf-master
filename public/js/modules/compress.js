reg('compress',{accept:'.pdf',fields:[['level','select',['Daraja','Level','Уровень'],'safe',[
 ['safe',['Sifatni saqlash','Keep quality','Сохранить качество']],
 ['strong',['Kuchli (sahifalar rasmga aylanadi, matn belgilanmaydi)','Strong (pages become images, text not selectable)','Сильное (страницы станут картинками)']]]]],
async run([f],o,prog){
  let doc=await load(f);
  if(o.level==='strong'){
    const pdf=await view(f); doc=await PDFLib.PDFDocument.create();
    for(let n=1;n<=pdf.numPages;n++){
      const c=await canvasOf(pdf,n,1.3), img=await doc.embedJpg(await bytesOf(c,'image/jpeg',.6));
      const w=c.width/1.3,h=c.height/1.3; doc.addPage([w,h]).drawImage(img,{x:0,y:0,width:w,height:h}); prog(n/pdf.numPages); c.width=0;
    }
    await pdf.destroy();
  }
  const res=await out(doc,base(f)+'-compressed');
  if(res[0].size>=f.size) fail('Bu faylni yanada kichraytirib bo‘lmadi.','This file could not be made smaller.','Не удалось уменьшить этот файл.');
  return res;
}});
