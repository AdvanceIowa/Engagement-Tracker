import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import type { Report } from './report.types';

const PURPLE = 'FF4B2E83';
const GOLD = 'FFF2B705';

export function reportFilename(report: Report, ext: 'xlsx' | 'pdf') {
  return `${Number(report.number)}. ${report.fileLabel}.${report.year}.${ext}`;
}

function heading(report: Report) {
  return `#${Number(report.number)}: ${report.title.toUpperCase()} – FY ${report.year}`;
}

export async function toXlsx(report: Report): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Milestone · Advance Iowa';
  wb.created = new Date();

  for (const sheet of report.sheets) {
    const ws = wb.addWorksheet(sheet.name.slice(0, 31));
    const width = sheet.columns.length;

    ws.mergeCells(1, 1, 1, width);
    ws.getCell(1, 1).value = heading(report);
    ws.getCell(1, 1).font = { bold: true, size: 13 };
    ws.getCell(1, 1).alignment = { horizontal: 'center' };

    let next = 2;
    if (report.subtitle) {
      ws.mergeCells(next, 1, next, width);
      ws.getCell(next, 1).value = report.subtitle;
      ws.getCell(next, 1).alignment = { horizontal: 'center' };
      next += 1;
    }
    next += 1;

    const header = ws.getRow(next);
    sheet.columns.forEach((c, i) => {
      const cell = header.getCell(i + 1);
      cell.value = c;
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PURPLE } };
      cell.alignment = { vertical: 'middle', horizontal: i === 0 ? 'left' : 'center', wrapText: true };
    });
    ws.views = [{ state: 'frozen', ySplit: next, xSplit: 1 }];

    sheet.rows.forEach((r, ri) => {
      const row = ws.getRow(next + 1 + ri);
      r.forEach((v, i) => {
        const cell = row.getCell(i + 1);
        cell.value = v;
        if (typeof v === 'number') cell.alignment = { horizontal: 'center' };
      });
    });

    if (sheet.totals) {
      const row = ws.getRow(next + 1 + sheet.rows.length);
      sheet.totals.forEach((v, i) => {
        const cell = row.getCell(i + 1);
        cell.value = v;
        cell.font = { bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD } };
        if (typeof v === 'number') cell.alignment = { horizontal: 'center' };
      });
    }

    sheet.columns.forEach((c, i) => {
      const longest = Math.max(c.length, ...sheet.rows.slice(0, 200).map((r) => String(r[i] ?? '').length));
      ws.getColumn(i + 1).width = Math.min(Math.max(longest + 3, 10), 42);
    });

    const noteRow = next + sheet.rows.length + 3;
    report.notes.forEach((n, i) => {
      ws.mergeCells(noteRow + i, 1, noteRow + i, width);
      const cell = ws.getCell(noteRow + i, 1);
      cell.value = n;
      cell.font = { italic: true, size: 9 };
      cell.alignment = { wrapText: true, vertical: 'top' };
      ws.getRow(noteRow + i).height = 38;
    });
  }

  return Buffer.from(await wb.xlsx.writeBuffer());
}

export function toPdf(report: Report): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'LETTER', layout: 'landscape', margin: 36, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const left = doc.page.margins.left;
    const usable = () => doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const bottom = () => doc.page.height - doc.page.margins.bottom;

    report.sheets.forEach((sheet, si) => {
      if (si > 0) doc.addPage();
      doc.font('Helvetica-Bold').fontSize(13).fillColor('#25212b').text(heading(report), { align: 'center' });
      if (report.subtitle) doc.font('Helvetica').fontSize(10).text(report.subtitle, { align: 'center' });
      if (report.sheets.length > 1) doc.fontSize(10).fillColor('#6b6475').text(`Worksheet: ${sheet.name}`, { align: 'center' });
      doc.moveDown(0.8);

      // First column wider; the rest share the remainder (service report gets weighted columns).
      const n = sheet.columns.length;
      const weights = sheet.columns.map((_, i) => (i === 0 ? 2 : report.id === 'service' && i >= n - 2 ? 2 : 1));
      const total = weights.reduce((a, b) => a + b, 0);
      const widths = weights.map((w) => (w / total) * usable());
      const fontSize = n > 9 ? 6.5 : n > 6 ? 7.5 : 8.5;
      const pad = 3;

      const drawRow = (cells: Array<string | number>, opts: { bold?: boolean; fill?: string; color?: string }) => {
        doc.font(opts.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(fontSize);
        const texts = cells.map((c) => String(c ?? ''));
        const h = Math.max(...texts.map((t, i) => doc.heightOfString(t, { width: widths[i] - pad * 2 })), fontSize) + pad * 2;
        if (doc.y + h > bottom()) doc.addPage();
        const y = doc.y;
        let x = left;
        texts.forEach((t, i) => {
          if (opts.fill) doc.rect(x, y, widths[i], h).fill(opts.fill);
          doc.rect(x, y, widths[i], h).lineWidth(0.3).stroke('#d9d4e0');
          doc.fillColor(opts.color ?? '#25212b').text(t, x + pad, y + pad, { width: widths[i] - pad * 2, align: i === 0 || typeof cells[i] === 'string' ? 'left' : 'center' });
          x += widths[i];
        });
        doc.x = left;
        doc.y = y + h;
      };

      drawRow(sheet.columns, { bold: true, fill: '#4b2e83', color: '#ffffff' });
      sheet.rows.forEach((r) => drawRow(r, {}));
      if (sheet.totals) drawRow(sheet.totals, { bold: true, fill: '#f2b705' });
      if (sheet.rows.length === 0) {
        doc.moveDown(0.5).font('Helvetica-Oblique').fontSize(9).fillColor('#6b6475').text('No engagements recorded for this fiscal year.', left);
      }
    });

    doc.moveDown(1);
    doc.font('Helvetica-Oblique').fontSize(7.5).fillColor('#6b6475');
    report.notes.forEach((n) => doc.text(n, left, doc.y, { width: usable() }).moveDown(0.3));

    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      doc.font('Helvetica').fontSize(7).fillColor('#6b6475').text(`Milestone · Advance Iowa · Page ${i + 1} of ${range.count}`, left, doc.page.height - 26, { width: usable(), align: 'center', lineBreak: false });
    }
    doc.end();
  });
}
