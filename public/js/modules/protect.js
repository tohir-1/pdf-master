reg('protect',{accept:'.pdf',fields:[['mode','select',['Amal','Action','Действие'],'lock',[['lock',['Parol qo‘yish','Protect','Защитить']],['unlock',['Parolni ochish','Unlock','Снять пароль']]]],
 ['pass','password',['Parol','Password','Пароль'],'','autocomplete="off"']],
async run([f],o){
  if(!o.pass) fail('Parol kiriting.','Enter a password.','Введите пароль.');
  const {PDFDocument}=PDFLib;
  if(o.mode==='lock'){
    const d=await load(f);
    await d.encrypt({userPassword:o.pass,ownerPassword:String(crypto.getRandomValues(new Uint32Array(4))),permissions:{printing:'highResolution',copying:true,modifying:true}});
    return out(d,base(f)+'-protected');
  }
  let src;
  try{ src=await PDFDocument.load(await f.arrayBuffer(),{password:o.pass}); }
  catch{ fail('Parol noto‘g‘ri yoki shifrlash turi qo‘llab-quvvatlanmaydi.','Wrong password or unsupported encryption.','Неверный пароль или неподдерживаемое шифрование.'); }
  const d=await PDFDocument.create();
  (await d.copyPages(src,src.getPageIndices())).forEach(p=>d.addPage(p));
  return out(d,base(f)+'-unlocked');
}});
