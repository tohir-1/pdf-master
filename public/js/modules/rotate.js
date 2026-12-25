reg('rotate',{accept:'.pdf',fields:[['deg','select',['Burchak','Angle','Угол'],'90',[['90','90°'],['180','180°'],['270','270°']]],
 ['range','text',['Sahifalar (bo‘sh = hammasi)','Pages (empty = all)','Страницы (пусто = все)'],'']],
async run([f],o){
  const doc=await load(f);
  for(const i of ranges(o.range,doc.getPageCount())){const p=doc.getPage(i);p.setRotation(PDFLib.degrees((p.getRotation().angle+ +o.deg)%360));}
  return out(doc,base(f)+'-rotated');
}});
