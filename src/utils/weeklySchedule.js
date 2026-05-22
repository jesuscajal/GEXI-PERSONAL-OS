import {
  blocksToSegments,
  buildSleepSegments,
  formatMinutes,
  parseTime,
} from './schedule';

export const WEEK_DAYS = [
  { dayIndex: 1, key: 'mon', label: 'Lunes', short: 'Lun', weekend: false },
  { dayIndex: 2, key: 'tue', label: 'Martes', short: 'Mar', weekend: false },
  { dayIndex: 3, key: 'wed', label: 'Miércoles', short: 'Mié', weekend: false },
  { dayIndex: 4, key: 'thu', label: 'Jueves', short: 'Jue', weekend: false },
  { dayIndex: 5, key: 'fri', label: 'Viernes', short: 'Vie', weekend: false },
  { dayIndex: 6, key: 'sat', label: 'Sábado', short: 'Sáb', weekend: true },
  { dayIndex: 0, key: 'sun', label: 'Domingo', short: 'Dom', weekend: true },
];

/** Franjas horarias visibles en la grilla (como la plantilla) */
export const GRID_HOURS = [
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
];

export const CELL_STYLES = {
  sleep: {
    bg: 'bg-indigo-950/70',
    border: 'border-indigo-500/40',
    text: 'text-indigo-100',
  },
  thesis: {
    bg: 'bg-blue-950/80',
    border: 'border-blue-500/45',
    text: 'text-blue-50',
  },
  work: {
    bg: 'bg-amber-950/70',
    border: 'border-amber-500/40',
    text: 'text-amber-50',
  },
  training: {
    bg: 'bg-orange-950/70',
    border: 'border-orange-500/45',
    text: 'text-orange-50',
  },
  personal: {
    bg: 'bg-zinc-900/80',
    border: 'border-zinc-500/35',
    text: 'text-zinc-200',
  },
  custom: {
    bg: 'bg-teal-950/60',
    border: 'border-teal-500/35',
    text: 'text-teal-50',
  },
  free: {
    bg: 'time-free-striped',
    border: 'border border-dashed',
    text: 'text-accent-neon/90',
  },
};

function dateForWeekday(dayIndex) {
  const d = new Date();
  const diff = dayIndex - d.getDay();
  d.setDate(d.getDate() + diff);
  d.setHours(12, 0, 0, 0);
  return d;
}

export function segmentsForWeekday(schedule, dayIndex) {
  const date = dateForWeekday(dayIndex);
  const sleep = buildSleepSegments(schedule.sleepStart, schedule.sleepEnd);
  const blocks = blocksToSegments(
    [...(schedule.blocks || []), ...(schedule.customBlocks || [])],
    date
  );
  return [...sleep, ...blocks];
}

export function cellKey(dayKey, hour) {
  return `${dayKey}-${String(hour).padStart(2, '0')}`;
}

/** Actividad que ocupa esta franja horaria */
export function getHourCell(segments, hour) {
  const slotStart = hour * 60;
  const slotEnd = slotStart + 60;

  const hit = segments.find((s) => s.start < slotEnd && s.end > slotStart);
  if (!hit) return { type: 'free', label: '', isStart: true };

  const isStart = hit.start >= slotStart && hit.start < slotEnd;
  const shortLabel =
    hit.label.length > 14 ? `${hit.label.slice(0, 12)}…` : hit.label;

  return {
    type: hit.type,
    label: shortLabel,
    fullLabel: hit.label,
    isStart,
    timeRange: `${formatMinutes(hit.start)} – ${formatMinutes(hit.end)}`,
  };
}

export function buildWeekGrid(schedule) {
  return WEEK_DAYS.map((day) => {
    const segments = segmentsForWeekday(schedule, day.dayIndex);
    const hours = GRID_HOURS.map((hour) => ({
      hour,
      timeLabel: `${String(hour).padStart(2, '0')}:00`,
      ...getHourCell(segments, hour),
      noteKey: cellKey(day.key, hour),
    }));
    return { ...day, hours };
  });
}
