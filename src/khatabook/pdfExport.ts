import { jsPDF } from 'jspdf';
import { formatFullDate, getTodayKey } from '../utils/dateUtils';
import { formatIndianNumber, roundMoney } from './ledgerUtils';
import { KhatabookEntryWithBalance, KhatabookParty } from './types';

function formatPdfRs(amount: number): string {
  const abs = formatIndianNumber(Math.abs(amount));
  return amount < 0 ? `-Rs. ${abs}` : `Rs. ${abs}`;
}

/**
 * Generates a clean, printable PDF ledger statement for a party using jsPDF.
 * Attempts native Web Share API with the PDF file on supported mobile devices,
 * falling back to direct download.
 */
export async function shareOrDownloadPartyStatementPdf(
  party: KhatabookParty,
  entriesNewestFirst: KhatabookEntryWithBalance[],
  netBalance: number
): Promise<'shared' | 'downloaded'> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Blue brand header bar
  doc.setFillColor(29, 78, 216); // blue-700
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('Punit Caterers — Khatabook Statement', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Generated on ${formatFullDate(getTodayKey())}`, margin, 22);

  // Party info card
  let y = 38;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(party.name.slice(0, 48), margin + 5, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const typeLabel = party.type === 'supplier' ? 'Supplier' : 'Customer';
  const phoneLabel = party.phone ? `+91 ${party.phone}` : 'No phone saved';
  doc.text(`${typeLabel}  |  ${phoneLabel}`, margin + 5, y + 17);

  // Balance badge on right side of card
  const statusText =
    netBalance > 0 ? 'YOU WILL GET' : netBalance < 0 ? 'YOU WILL GIVE' : 'SETTLED';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  if (netBalance > 0) {
    doc.setTextColor(4, 120, 87); // emerald-700
  } else if (netBalance < 0) {
    doc.setTextColor(220, 38, 38); // red-600
  } else {
    doc.setTextColor(71, 85, 105);
  }
  doc.text(statusText, pageWidth - margin - 5, y + 9, { align: 'right' });

  doc.setFontSize(13.5);
  doc.text(formatPdfRs(Math.abs(netBalance)), pageWidth - margin - 5, y + 17, {
    align: 'right',
  });

  // Totals summary strip
  y += 30;
  let totalGave = 0;
  let totalGot = 0;
  for (const e of entriesNewestFirst) {
    if (e.type === 'gave') totalGave = roundMoney(totalGave + e.amount);
    else totalGot = roundMoney(totalGot + e.amount);
  }

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(185, 28, 28);
  doc.text(`Total You Gave: ${formatPdfRs(totalGave)}`, margin, y);

  doc.setTextColor(4, 120, 87);
  doc.text(`Total You Got: ${formatPdfRs(totalGot)}`, margin + 70, y);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.text(`Entries: ${entriesNewestFirst.length}`, pageWidth - margin, y, { align: 'right' });

  // Table header
  y += 7;
  const colDate = margin;
  const colNote = margin + 26;
  const colGave = pageWidth - margin - 62;
  const colGot = pageWidth - margin - 32;
  const colBal = pageWidth - margin - 2;

  const drawTableHeader = (topY: number) => {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, topY, contentWidth, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text('Date', colDate + 2, topY + 5.7);
    doc.text('Details / Note', colNote, topY + 5.7);
    doc.text('You Gave', colGave, topY + 5.7, { align: 'right' });
    doc.text('You Got', colGot, topY + 5.7, { align: 'right' });
    doc.text('Balance', colBal, topY + 5.7, { align: 'right' });
  };

  drawTableHeader(y);
  y += 10;

  // Chronological oldest -> newest reads best on printed statements
  const chronological = [...entriesNewestFirst].reverse();

  if (chronological.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('No transactions recorded yet.', margin + 2, y + 6);
  } else {
    doc.setFontSize(8.5);
    for (const entry of chronological) {
      if (y > pageHeight - 22) {
        doc.addPage();
        y = 16;
        drawTableHeader(y);
        y += 10;
      }

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(entry.date, colDate + 2, y + 4);

      const noteText = entry.note
        ? entry.note.length > 34
          ? `${entry.note.slice(0, 33)}…`
          : entry.note
        : entry.type === 'gave'
          ? 'Udhaar given'
          : 'Payment received';
      doc.text(noteText, colNote, y + 4);

      if (entry.type === 'gave') {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(220, 38, 38);
        doc.text(formatPdfRs(entry.amount), colGave, y + 4, { align: 'right' });
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(4, 120, 87);
        doc.text(formatPdfRs(entry.amount), colGot, y + 4, { align: 'right' });
      }

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      const balSuffix =
        entry.runningBalance > 0 ? ' Dr' : entry.runningBalance < 0 ? ' Cr' : '';
      doc.text(
        `${formatPdfRs(Math.abs(entry.runningBalance))}${balSuffix}`,
        colBal,
        y + 4,
        { align: 'right' }
      );

      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6.5, pageWidth - margin, y + 6.5);
      y += 8;
    }
  }

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Punit Caterers Khatabook  •  Maitrik Raval (88663 38535, 9687409615)',
    pageWidth / 2,
    pageHeight - 8,
    { align: 'center' }
  );

  const safeSlug = party.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  const fileName = `khatabook-${safeSlug || 'statement'}-${getTodayKey()}.pdf`;

  try {
    const blob = doc.output('blob');
    const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [pdfFile] })
    ) {
      await navigator.share({
        title: `${party.name} — Khatabook Statement`,
        text: `Ledger statement for ${party.name}`,
        files: [pdfFile],
      });
      return 'shared';
    }
  } catch (err) {
    // If user canceled native share or share failed, fall back to download unless AbortError
    if (err instanceof Error && err.name === 'AbortError') {
      return 'shared';
    }
  }

  doc.save(fileName);
  return 'downloaded';
}
