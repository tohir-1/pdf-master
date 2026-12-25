reg('add-text',{accept:'.pdf',mount:placer.mount,fields:[['text','text',['Matn','Text','Текст'],''],['size','number',['O‘lcham','Size','Размер'],18,'min="6" max="96"'],['color','color',['Rang','Color','Цвет'],'#111111'],...placer.fields],
async run([f],o){
  if(!o.text.trim()) fail('Matn kiriting.','Enter some text.','Введите текст.');
  const doc=await load(f), [i]=ranges(String(o.page),doc.getPageCount()), {img,w}=await textImg(doc,o.text,Math.min(96,Math.max(6,+o.size||18)),o.color);
  stamp(doc.getPage(i),img,o.x??.5,o.y??.8,w);
  return out(doc,base(f)+'-text');
}});
