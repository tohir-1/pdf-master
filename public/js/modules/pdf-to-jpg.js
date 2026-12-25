reg('pdf-to-jpg',{accept:'.pdf',fields:[['scale','select',['Sifat','Quality','Качество'],'2',[['1','72 DPI'],['2','144 DPI'],['3','216 DPI']]]],
async run([f],o,prog){
  const pdf=await view(f), zip=new JSZip(); let one;
  for(let n=1;n<=pdf.numPages;n++){
    one=await blobOf(await canvasOf(pdf,n,+o.scale),'image/jpeg',.92);
    zip.file('page-'+n+'.jpg',one); prog(n/pdf.numPages);
  }
  const count=pdf.numPages; await pdf.destroy();
  return count===1?[one,base(f)+'.jpg']:[await zip.generateAsync({type:'blob'}),base(f)+'-jpg.zip'];
}});
