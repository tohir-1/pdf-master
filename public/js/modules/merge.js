reg('merge',{accept:'.pdf',multi:true,min:2,async run(files,o,prog){
  const doc=await PDFLib.PDFDocument.create();
  for(const [i,f] of files.entries()){const s=await load(f);(await doc.copyPages(s,s.getPageIndices())).forEach(p=>doc.addPage(p));prog((i+1)/files.length);}
  return out(doc,'merged');
}});
