import { jsPDF } from 'jspdf';

export interface ParticipantReportRow {
  name: string;
  email: string;
  phone: string;
  department: string;
  yearOfStudy: string;
  device: string;
  duration: string;
  questionsSubmitted: string;
  status: string;
  unwantedActivity: string;
}

export interface ParticipantReportMeta {
  title: string;
  code: string | null;
  examinationDate: string;
  registeredCount: number;
  submittedCount: number;
  autoSubmittedCount: number;
}

const PAGE_WIDTH = 297;
const PAGE_HEIGHT = 210;
const MARGIN = 10;
const TABLE_TOP = 54;
const HEADER_HEIGHT = 12;
const ROW_MIN_HEIGHT = 9;
const FOOTER_Y = PAGE_HEIGHT - 7;

function safeFilename(value: string): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9-_]+/g, '_').replace(/^_+|_+$/g, '');
  return cleaned || 'quiz';
}

function displayValue(value: string | null | undefined): string {
  return value?.trim() || 'N/A';
}

function formatDate(value: string): string {
  if (!value) return 'N/A';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function drawFooter(doc: jsPDF, generatedAt: string, pageNumber: number): void {
  doc.setDrawColor(215, 219, 228);
  doc.line(MARGIN, FOOTER_Y - 4, PAGE_WIDTH - MARGIN, FOOTER_Y - 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(105, 117, 144);
  doc.text(`Generated ${generatedAt}`, MARGIN, FOOTER_Y);
  doc.text(`Page ${pageNumber}`, PAGE_WIDTH - MARGIN, FOOTER_Y, { align: 'right' });
}

function drawHeader(doc: jsPDF, meta: ParticipantReportMeta, generatedAt: string): void {
  doc.setTextColor(31, 35, 48);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(displayValue(meta.title), MARGIN, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(69, 76, 97);
  doc.text('Participant Responses Report', MARGIN, 20);
  doc.setFontSize(6.5);
  doc.setTextColor(105, 117, 144);
  doc.text(`Quiz code: ${displayValue(meta.code)}  |  Examination date: ${formatDate(meta.examinationDate)}  |  Generated: ${generatedAt}`, MARGIN, 25);

  const summary = [
    ['Registered', String(meta.registeredCount)],
    ['Submitted', String(meta.submittedCount)],
    ['Auto-submitted', String(meta.autoSubmittedCount)],
  ];
  let x = MARGIN;
  for (const [label, value] of summary) {
    doc.setFillColor(243, 246, 251);
    doc.roundedRect(x, 30, 47, 13, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(31, 35, 48);
    doc.text(value, x + 4, 36);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(105, 117, 144);
    doc.text(label, x + 4, 40);
    x += 51;
  }
}

export function exportParticipantResponsesPdf(meta: ParticipantReportMeta, rows: ParticipantReportRow[]): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  const generatedAt = new Date().toLocaleString();
  const widths = [9, 31, 37, 24, 25, 13, 15, 22, 22, 26, 53];
  const headers = ['S. No.', 'Participant Name', 'Email', 'Phone Number', 'Department', 'Year', 'Device', 'Duration', 'Questions Submitted', 'Status', 'Unwanted Activity / Violation Details'];
  const xPositions = widths.reduce<number[]>((positions, width, index) => {
    positions.push(index === 0 ? MARGIN : positions[index - 1] + widths[index - 1]);
    return positions;
  }, []);

  let pageNumber = 1;
  let y = TABLE_TOP;
  const drawTableHeader = () => {
    doc.setFillColor(31, 44, 78);
    doc.setDrawColor(255, 255, 255);
    doc.rect(MARGIN, y, PAGE_WIDTH - MARGIN * 2, HEADER_HEIGHT, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.setTextColor(255, 255, 255);
    headers.forEach((header, index) => {
      const lines = doc.splitTextToSize(header, widths[index] - 3);
      doc.text(lines, xPositions[index] + 1.5, y + 4, { maxWidth: widths[index] - 3 });
    });
    y += HEADER_HEIGHT;
  };

  const startPage = () => {
    if (pageNumber > 1) doc.addPage();
    drawHeader(doc, meta, generatedAt);
    y = TABLE_TOP;
    drawTableHeader();
  };

  startPage();
  rows.forEach((row, index) => {
    const values = [String(index + 1), row.name, row.email, row.phone, row.department, row.yearOfStudy, row.device, row.duration, row.questionsSubmitted, row.status, row.unwantedActivity];
    const wrapped = values.map((value, column) => doc.splitTextToSize(displayValue(value), widths[column] - 3));
    const rowHeight = Math.max(ROW_MIN_HEIGHT, ...wrapped.map((lines) => lines.length * 2.7 + 3));
    if (y + rowHeight > FOOTER_Y - 7) {
      drawFooter(doc, generatedAt, pageNumber);
      pageNumber += 1;
      startPage();
    }

    doc.setFillColor(index % 2 === 0 ? 248 : 255, index % 2 === 0 ? 249 : 255, index % 2 === 0 ? 251 : 255);
    doc.setDrawColor(225, 228, 234);
    doc.rect(MARGIN, y, PAGE_WIDTH - MARGIN * 2, rowHeight, 'F');
    doc.rect(MARGIN, y, PAGE_WIDTH - MARGIN * 2, rowHeight, 'S');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.5);
    doc.setTextColor(69, 76, 97);
    wrapped.forEach((lines, column) => {
      doc.text(lines, xPositions[column] + 1.5, y + 3.7, { maxWidth: widths[column] - 3, align: column === 0 ? 'center' : 'left' });
      if (column > 0) doc.line(xPositions[column], y, xPositions[column], y + rowHeight);
    });
    y += rowHeight;
  });

  drawFooter(doc, generatedAt, pageNumber);
  doc.save(`${safeFilename(meta.title)}_participant_responses.pdf`);
}
