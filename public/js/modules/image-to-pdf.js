reg('image-to-pdf',{accept:'.jpg,.jpeg,.png,.webp',multi:true,fields:[
 ['size','select',['Sahifa o‘lchami','Page size','Размер'],'a4',[['a4','A4'],['letter','Letter'],['fit',['Rasm o‘lchamida','Fit image','По картинке']]]],
 ['dir','select',['Yo‘nalish','Orientation','Ориентация'],'p',[['p',['Vertikal','Portrait','Книжная']],['l',['Gorizontal','Landscape','Альбомная']]]]],
async run(files,o,prog){
  const doc=await PDFLib.PDFDocument.create();
  for(const [i,f] of files.entries()){
    const bmp=await createImageBitmap(f), c=document.createElement('canvas'); c.width=bmp.width; c.height=bmp.height; c.getContext('2d').drawImage(bmp,0,0); bmp.close();
    const jpg=/jpe?g$/i.test(f.name), bytes=await bytesOf(c,jpg?'image/jpeg':'image/png',.95);
    const img=await (jpg?doc.embedJpg(bytes):doc.embedPng(bytes));
    let [w,h]=o.size==='fit'?[img.width*.75,img.height*.75]:o.size==='a4'?[595,842]:[612,792];
    if(o.size!=='fit'&&o.dir==='l')[w,h]=[h,w];
    const k=Math.min(w/img.width,h/img.height);
    doc.addPage([w,h]).drawImage(img,{x:(w-img.width*k)/2,y:(h-img.height*k)/2,width:img.width*k,height:img.height*k});
    prog((i+1)/files.length);
  }
  return out(doc,'images');
}});
