export const createCompactPdf = () => {
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 100 200]>>',
    '<</Title(Private)>>',
  ];
  const entries = ['0000000000 65535 f '];
  let pdf = '%PDF-1.5\n';
  for (const [index, object] of objects.entries()) {
    entries.push(`${String(pdf.length).padStart(10, '0')} 00000 n `);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  pdf += `xref\n0 5\n${entries.join('\n')}\ntrailer\n<</Root 1 0 R/Info 4 0 R/Size 5>>\nstartxref\n${pdf.length}\n%%EOF\n`;
  return new File([pdf], 'compact.pdf', { type: 'application/pdf' });
};
