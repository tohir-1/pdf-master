reg('pdf-to-excel',{accept:'.pdf',note:['Ustunlar matn oralig‘iga qarab taxminan aniqlanadi.','Columns are estimated from text spacing.','Столбцы определяются приблизительно.'],
async run([f],o,prog){
  const wb=XLSX.utils.book_new();
  (await textRows(f,prog)).forEach((rows,i)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),tr('Sahifa ','Page ','Стр. ')+(i+1)));
  return [new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})]),base(f)+'.xlsx'];
}});
