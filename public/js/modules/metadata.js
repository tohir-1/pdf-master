const META=['Title','Author','Subject','Keywords'];
reg('metadata',{accept:'.pdf',fields:[['Title','text',['Sarlavha','Title','Название'],''],['Author','text',['Muallif','Author','Автор'],''],['Subject','text',['Mavzu','Subject','Тема'],''],['Keywords','text',['Kalit so‘zlar','Keywords','Ключевые слова'],'']],
async onFile(f){ const d=await load(f); META.forEach(k=>S.o[k]=d['get'+k]()||''); },
async run([f]){
  const d=await load(f);
  META.forEach(k=>d['set'+k](k==='Keywords'?[S.o[k]]:S.o[k]));
  return out(d,base(f)+'-metadata');
}});
