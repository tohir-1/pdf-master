reg('sign',{accept:'.pdf',fields:[['width','number',['Imzo kengligi (pt)','Signature width (pt)','Ширина подписи (pt)'],160,'min="30" max="500"'],...placer.fields],
html:()=>`<p>${L(['Imzoni chizing yoki rasm yuklang (PNG/JPG).','Draw your signature or upload an image (PNG/JPG).','Нарисуйте подпись или загрузите картинку.'])}</p><canvas id="pad" width="500" height="180"></canvas>
<button type="button" class="btn" data-acc="browse">${L(['Rasm yuklash','Upload image','Загрузить картинку'])}</button><input type="file" id="sigfile" accept="image/png,image/jpeg" hidden><small></small> <button class="btn" data-act="clear">${L(['Imzoni tozalash','Clear signature','Очистить подпись'])}</button>`,
mount(){
  const c=$('#pad'); if(!c) return;
  const x=c.getContext('2d'), show=src=>{const i=new Image();i.onload=()=>{const k=Math.min(c.width/i.width,c.height/i.height,1);x.clearRect(0,0,c.width,c.height);x.drawImage(i,0,0,i.width*k,i.height*k);S.sig=c.toDataURL();};i.src=src;};
  if(S.sig) show(S.sig);
  let on=false;
  const at=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height];};
  c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...at(e));};
  c.onpointermove=e=>{if(!on)return;x.lineWidth=3;x.lineCap='round';x.strokeStyle='#14206b';x.lineTo(...at(e));x.stroke();};
  c.onpointerup=()=>{if(on){on=false;S.sig=c.toDataURL();Tool.dirty();}};
  $('#sigfile').addEventListener('change',e=>{const f=e.target.files[0];if(f){const r=new FileReader();r.onload=()=>show(r.result);r.readAsDataURL(f);}});
  placer.mount();
},
act(a){ if(a==='clear'){S.sig='';Tool.dirty();Tool.refresh();} },
async run([f],o){
  if(!S.sig) fail('Avval imzo chizing yoki yuklang.','Draw or upload a signature first.','Сначала нарисуйте или загрузите подпись.');
  const doc=await load(f), [i]=ranges(String(o.page),doc.getPageCount());
  stamp(doc.getPage(i),await doc.embedPng(S.sig),o.x??.5,o.y??.8,+o.width||160);
  return out(doc,base(f)+'-signed');
}});
