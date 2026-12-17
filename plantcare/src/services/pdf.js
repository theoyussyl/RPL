import { formatID, today } from '../utils/dateUtils';

// jsPDF memakai font standar (tanpa emoji), jadi teks dibersihkan ke karakter yang didukung
const plain = (s) => String(s ?? '')
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
  .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '');

// Membuat dan mengunduh PDF. Pustaka dimuat lazy (hanya saat tombol Ekspor PDF ditekan).
// `sections`: [{ title, summary: [teks], head: [kolom], rows: [[sel]] }]
export async function exportPdf({ title, sections, filename }) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(plain(title), 14, 16);
  doc.setFontSize(9);
  doc.text(plain(`Dibuat: ${formatID(today())}`), 14, 22);
  let y = 30;

  sections.forEach((s) => {
    if (y > 250) { doc.addPage(); y = 16; }
    doc.setFontSize(12);
    doc.text(plain(s.title), 14, y);
    doc.setFontSize(9);
    (s.summary ?? []).forEach((line) => { y += 5; doc.text(plain(line), 14, y); });
    autoTable(doc, {
      startY: y + 3,
      head: [s.head.map(plain)],
      body: s.rows.length ? s.rows.map((r) => r.map(plain)) : [[{ content: 'Belum ada data', colSpan: s.head.length, styles: { halign: 'center' } }]],
      styles: { fontSize: 8 },
      headStyles: { fillColor: [47, 125, 58] },
    });
    y = doc.lastAutoTable.finalY + 10;
  });
  doc.save(filename);
}
