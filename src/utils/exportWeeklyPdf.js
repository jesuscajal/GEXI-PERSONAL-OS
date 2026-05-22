import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { buildWeekGrid, WEEK_DAYS } from './weeklySchedule';
import { formatSleepRange } from './schedule';

/** Colores PDF [R,G,B] alineados con la grilla */
const PDF_CELL = {
  sleep: { fill: [49, 46, 129], text: [224, 231, 255] },
  thesis: { fill: [23, 37, 84], text: [219, 234, 254] },
  work: { fill: [69, 26, 3], text: [254, 243, 199] },
  training: { fill: [67, 20, 7], text: [255, 237, 213] },
  personal: { fill: [39, 39, 42], text: [228, 228, 231] },
  custom: { fill: [4, 47, 46], text: [204, 251, 241] },
  free: { fill: [220, 252, 231], text: [21, 128, 61] },
};

const PDF_HOUR_COL = { fill: [120, 53, 15], text: [254, 243, 199] };
const PDF_HEAD_WEEKDAY = [30, 58, 138];
const PDF_HEAD_WEEKEND = [76, 29, 149];

function cellText(cell, note) {
  const parts = [];
  if (cell.isStart && cell.label) parts.push(cell.label);
  if (note?.trim()) parts.push(note.trim());
  if (!parts.length && cell.type === 'free') return '';
  return parts.join('\n');
}

/**
 * Genera y descarga PDF del horario semanal (cuadrícula Lun–Dom).
 */
export function downloadWeeklySchedulePdf(schedule) {
  const week = buildWeekGrid(schedule);
  const gridNotes = schedule.gridNotes ?? {};
  const rowCount = week[0]?.hours?.length ?? 0;

  const head = [
    [
      'Hora',
      ...WEEK_DAYS.map((d) => {
        const routine = d.weekend ? 'Fin de semana' : 'Semana';
        return `${d.label}\n${routine}`;
      }),
    ],
  ];

  const body = Array.from({ length: rowCount }, (_, rowIdx) => {
    const timeLabel = week[0].hours[rowIdx].timeLabel;
    return [
      timeLabel,
      ...week.map((day) => {
        const cell = day.hours[rowIdx];
        return cellText(cell, gridNotes[cell.noteKey]);
      }),
    ];
  });

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const margin = 10;
  let y = margin;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(37, 99, 235);
  doc.text('GEXI Personal OS', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.text('Horario semanal', margin, y);
  y += 5;

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  const generated = new Date().toLocaleString('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  doc.text(`Generado: ${generated}`, margin, y);
  y += 4;
  doc.text(
    `Dormir: ${formatSleepRange(schedule.sleepStart, schedule.sleepEnd)} · Tesis/trabajo lun–vie`,
    margin,
    y
  );
  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head,
    body,
    theme: 'plain',
    styles: {
      fontSize: 6.5,
      cellPadding: 1.2,
      overflow: 'linebreak',
      valign: 'middle',
      lineColor: [48, 54, 61],
      lineWidth: 0.15,
      textColor: [30, 30, 30],
    },
    headStyles: {
      fontStyle: 'bold',
      fontSize: 7,
      halign: 'center',
      valign: 'middle',
      minCellHeight: 10,
    },
    columnStyles: {
      0: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
    },
    didParseCell(data) {
      if (data.section === 'head') {
        if (data.column.index === 0) {
          data.cell.styles.fillColor = PDF_HOUR_COL.fill;
          data.cell.styles.textColor = PDF_HOUR_COL.text;
        } else {
          const day = WEEK_DAYS[data.column.index - 1];
          data.cell.styles.fillColor = day.weekend
            ? PDF_HEAD_WEEKEND
            : PDF_HEAD_WEEKDAY;
          data.cell.styles.textColor = [255, 255, 255];
        }
        return;
      }

      if (data.section !== 'body') return;

      if (data.column.index === 0) {
        data.cell.styles.fillColor = PDF_HOUR_COL.fill;
        data.cell.styles.textColor = PDF_HOUR_COL.text;
        data.cell.styles.fontStyle = 'bold';
        return;
      }

      const dayIdx = data.column.index - 1;
      const rowIdx = data.row.index;
      const cell = week[dayIdx]?.hours[rowIdx];
      if (!cell) return;

      const colors = PDF_CELL[cell.type] ?? PDF_CELL.free;
      data.cell.styles.fillColor = colors.fill;
      data.cell.styles.textColor = colors.text;
      data.cell.styles.fontStyle =
        cell.isStart && cell.label ? 'bold' : 'normal';
    },
  });

  const finalY = (doc.lastAutoTable?.finalY ?? y) + 6;
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 80);
  const legend =
    'Leyenda: Dormir · Tesis · Trabajo · Gym · Personal · Extra · Libre (verde claro). ' +
    'Las notas de celdas libres se incluyen en la cuadrícula.';
  doc.text(legend, margin, finalY, { maxWidth: 277 });

  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`horario-semanal-gexi-${stamp}.pdf`);
}
