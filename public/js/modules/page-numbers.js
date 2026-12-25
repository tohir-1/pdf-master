reg('page-numbers',{accept:'.pdf',fields:[['start','number',['Boshlanish raqami','Start at','Начать с'],1],
 ['fmt','select',['Format','Format','Формат'],'n',[['n','1'],['of','1 / N']]],
 ['pos','select',['Joylashuv','Position','Положение'],'.5,.95',[['.5,.95',['Past markaz','Bottom center','Снизу по центру']],['.9,.95',['Past o‘ng','Bottom right','Снизу справа']],['.9,.05',['Tepa o‘ng','Top right','Сверху справа']]]]],
async run([f],o,prog){
  const doc=await load(f), pages=doc.getPages(), s=Math.trunc(+o.start||0), [x,y]=o.pos.split(',').map(Number);
  for(const [i,p] of pages.entries()){
    const {img,w}=await textImg(doc,o.fmt==='of'?`${s+i} / ${s+pages.length-1}`:String(s+i),12,'#111');
    stamp(p,img,x,y,w); prog((i+1)/pages.length);
  }
  return out(doc,base(f)+'-numbered');
}});
