reg('organize',{accept:'.pdf',
async mount(){
  const f=S.files[0]; if(!f) return;
  try{
    if(!S.loaded){
      $('#extra').innerHTML=skeleton();
      const pdf=await view(f), thumbs=[];
      for(let n=1;n<=pdf.numPages;n++) thumbs.push((await canvasOf(pdf,n,.25)).toDataURL());
      await pdf.destroy();
      if(S.files[0]!==f) return;
      S.loaded=thumbs; S.pages=thumbs.map((_,i)=>i);
    }
    const box=$('#extra'); if(!box) return;
    box.innerHTML=`<div class="thumbs">${S.pages.map((p,i)=>`<figure class="card" draggable="true" data-drag="pages" data-i="${i}"><img src="${S.loaded[p]}" alt="${p+1}"><figcaption>${p+1}</figcaption>
    ${[['left','arrow-left'],['remove','trash-2'],['right','arrow-right']].map(([a,n])=>`<button class="btn" data-act="${a}" data-i="${i}" aria-label="${a}">${icon(n)}</button>`).join('')}</figure>`).join('')}</div>`;
    lucide.createIcons();
  }catch(e){ Tool.error(e); $('#msg').textContent=L(S.msg); }
},
act(a,i){
  const p=S.pages;
  if(a==='remove') p.splice(i,1);
  else { const j=i+(a==='left'?-1:1); if(j<0||j>=p.length) return; [p[i],p[j]]=[p[j],p[i]]; }
  Tool.dirty(); Tool.refresh();
},
async run([f]){
  if(!S.pages.length) fail('Kamida bitta sahifa qolishi kerak.','Keep at least one page.','Оставьте хотя бы одну страницу.');
  const s=await load(f), doc=await PDFLib.PDFDocument.create();
  (await doc.copyPages(s,S.pages)).forEach(p=>doc.addPage(p));
  return out(doc,base(f)+'-organized');
}});
