reg('watermark',{accept:'.pdf',fields:[['text','text',['Matn','Text','Текст'],'PDF Master'],['color','color',['Rang','Color','Цвет'],'#6d45e8'],
 ['size','number',['O‘lcham','Size','Размер'],48,'min="8" max="150"'],['opacity','range',['Shaffoflik','Opacity','Прозрачность'],.3,'min="0.05" max="1" step="0.05"'],
 ['turn','number',['Burilish (°)','Rotation (°)','Поворот (°)'],45],
 ['pos','select',['Joylashuv','Position','Положение'],'.5',[['.5',['Markaz','Center','Центр']],['.12',['Tepa','Top','Сверху']],['.88',['Past','Bottom','Снизу']]]]],
async run([f],o,prog){
  if(!o.text.trim()) fail('Matn kiriting.','Enter some text.','Введите текст.');
  const doc=await load(f), {img,w}=await textImg(doc,o.text,Math.min(150,Math.max(8,+o.size||48)),o.color);
  doc.getPages().forEach(p=>stamp(p,img,.5,+o.pos,w,+o.turn||0,+o.opacity));
  return out(doc,base(f)+'-watermark');
}});
