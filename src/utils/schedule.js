import { BLOCKED_SCHEDULE, WEEKLY_ROUTINE } from '../data/constants';
import { genId } from './projects';

export function parseTime(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return Math.min(1440, Math.max(0, h * 60 + (m || 0)));
}

export function formatMinutes(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export function buildSleepSegments(sleepStart, sleepEnd) {
  const start = parseTime(sleepStart);
  const end = parseTime(sleepEnd);
  if (start === end) return [];
  if (start < end) {
    return [{ start, end, label: 'Dormir', type: 'sleep', id: 'sleep' }];
  }
  return [
    { start: 0, end, label: 'Dormir', type: 'sleep', id: 'sleep-am' },
    { start, end: 1440, label: 'Dormir', type: 'sleep', id: 'sleep-pm' },
  ];
}

/** Duración total del sueño (incluye si cruza medianoche) */
export function sleepDurationMinutes(sleepStart, sleepEnd) {
  const start = parseTime(sleepStart);
  const end = parseTime(sleepEnd);
  if (start === end) return 0;
  if (start < end) return end - start;
  return 1440 - start + end;
}

export function sleepCrossesMidnight(sleepStart, sleepEnd) {
  return parseTime(sleepStart) > parseTime(sleepEnd);
}

export function formatSleepRange(sleepStart, sleepEnd) {
  if (!sleepStart || !sleepEnd) return '—';
  if (sleepCrossesMidnight(sleepStart, sleepEnd)) {
    return `${sleepStart} – ${sleepEnd}`;
  }
  return `${sleepStart} – ${sleepEnd}`;
}

/** En la agenda, un solo ítem Dormir en lugar de dos franjas */
export function mergeSleepForAgenda(segments) {
  const sleep = segments.filter((s) => s.type === 'sleep');
  const other = segments.filter((s) => s.type !== 'sleep');
  if (!sleep.length) return [...segments].sort((a, b) => a.start - b.start);

  const totalMins = sleep.reduce((acc, s) => acc + (s.end - s.start), 0);
  const sorted = [...sleep].sort((a, b) => a.start - b.start);
  let timeRange;
  if (sorted.length > 1) {
    const afterMidnight = sorted.find((s) => s.start === 0) ?? sorted[0];
    const beforeMidnight = sorted.find((s) => s.end === 1440) ?? sorted[sorted.length - 1];
    timeRange = `${formatMinutes(beforeMidnight.start)} – ${formatMinutes(afterMidnight.end)}`;
  } else {
    timeRange = `${formatMinutes(sorted[0].start)} – ${formatMinutes(sorted[0].end)}`;
  }

  const merged = {
    id: 'sleep',
    label: 'Dormir',
    type: 'sleep',
    start: sorted[0].start,
    end: sorted[sorted.length - 1].end,
    timeRange,
    durationMinutes: totalMins,
    sleepParts: sleep.length,
  };

  return [merged, ...other].sort((a, b) => a.start - b.start);
}

export function getDefaultScheduleBlocks() {
  return [
    {
      id: 'thesis',
      label: BLOCKED_SCHEDULE.thesis.label,
      start: '09:00',
      end: '12:00',
      type: 'thesis',
      enabled: true,
      weekdaysOnly: true,
    },
    {
      id: 'lunch',
      label: 'Almuerzo / pausa',
      start: '12:00',
      end: '13:30',
      type: 'personal',
      enabled: true,
      weekdaysOnly: true,
    },
    {
      id: 'consultancy',
      label: BLOCKED_SCHEDULE.consultancy.label,
      start: '14:00',
      end: '17:00',
      type: 'work',
      enabled: true,
      weekdaysOnly: true,
    },
    {
      id: 'training',
      label: 'Entrenamiento',
      start: '18:00',
      end: '19:30',
      type: 'training',
      enabled: true,
      onlyTrainingDays: true,
    },
  ];
}

export function isTrainingDay(date = new Date()) {
  return WEEKLY_ROUTINE[date.getDay()]?.type === 'training';
}

/** Convierte bloques {start,end} string → segmentos en minutos */
export function blocksToSegments(blocks, date = new Date()) {
  const trainingDay = isTrainingDay(date);
  const dayIndex = date.getDay();
  const isWeekend = dayIndex === 0 || dayIndex === 6;

  return blocks
    .filter((b) => {
      if (!b.enabled) return false;
      if (b.onlyTrainingDays && !trainingDay) return false;
      if (b.weekdaysOnly && isWeekend) return false;
      if (b.weekendsOnly && !isWeekend) return false;
      return true;
    })
    .map((b) => ({
      id: b.id,
      label: b.label,
      type: b.type,
      start: parseTime(b.start),
      end: parseTime(b.end),
    }))
    .filter((s) => s.end > s.start);
}

/** Une intervalos para calcular huecos libres (aunque sean actividades distintas) */
export function unionOccupied(segments) {
  const sorted = [...segments].sort((a, b) => a.start - b.start);
  const out = [];
  for (const seg of sorted) {
    if (!out.length || seg.start >= out[out.length - 1].end) {
      out.push({ ...seg });
    } else {
      out[out.length - 1].end = Math.max(out[out.length - 1].end, seg.end);
    }
  }
  return out;
}

export function findFreeSlots(occupied, minDuration = 30) {
  const sorted = [...occupied].sort((a, b) => a.start - b.start);
  const free = [];
  let cursor = 0;

  for (const seg of sorted) {
    if (seg.start - cursor >= minDuration) {
      free.push({
        start: cursor,
        end: seg.start,
        label: 'Tiempo libre',
        type: 'free',
        id: `free-${cursor}`,
      });
    }
    cursor = Math.max(cursor, seg.end);
  }
  if (1440 - cursor >= minDuration) {
    free.push({
      start: cursor,
      end: 1440,
      label: 'Tiempo libre',
      type: 'free',
      id: `free-${cursor}`,
    });
  }
  return free;
}

export function buildDayPlan(schedule, date = new Date()) {
  const sleep = buildSleepSegments(schedule.sleepStart, schedule.sleepEnd);
  const activity = blocksToSegments(
    [...(schedule.blocks || []), ...(schedule.customBlocks || [])],
    date
  );
  const activityMins = activity.map((s) => ({
    ...s,
    start: s.start,
    end: s.end,
  }));

  const allSegments = [...sleep, ...activityMins];
  const occupiedUnion = unionOccupied(allSegments);
  const free = findFreeSlots(occupiedUnion, schedule.minFreeSlot ?? 30);
  const freeMinutes = free.reduce((acc, f) => acc + (f.end - f.start), 0);

  const timeline = [...allSegments, ...free].sort((a, b) => a.start - b.start);

  return {
    occupied: allSegments,
    occupiedUnion,
    free,
    freeMinutes,
    freeHours: (freeMinutes / 60).toFixed(1),
    timeline,
    trainingDay: isTrainingDay(date),
    dayLabel: date.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}

/** Alcance de días para actividades extra */
export const DAY_SCOPES = [
  { id: 'all', label: 'Todos los días' },
  { id: 'weekdays', label: 'Lun–Vie' },
  { id: 'weekends', label: 'Sáb–Dom' },
];

export function dayScopeFromBlock(block) {
  if (block?.weekendsOnly) return 'weekends';
  if (block?.weekdaysOnly) return 'weekdays';
  return 'all';
}

export function applyDayScopeToBlock(block, scope) {
  const next = { ...block, weekdaysOnly: false, weekendsOnly: false };
  if (scope === 'weekdays') next.weekdaysOnly = true;
  if (scope === 'weekends') next.weekendsOnly = true;
  return next;
}

export function dateForWeekday(dayIndex) {
  const d = new Date();
  const diff = dayIndex - d.getDay();
  d.setDate(d.getDate() + diff);
  d.setHours(12, 0, 0, 0);
  return d;
}

function blocksForDate(schedule, date, excludeBlockId) {
  const all = [...(schedule.blocks || []), ...(schedule.customBlocks || [])];
  const filtered = excludeBlockId
    ? all.filter((b) => b.id !== excludeBlockId)
    : all;
  return blocksToSegments(filtered, date);
}

export function getFreeSlotsForDate(schedule, date = new Date(), excludeBlockId) {
  const sleep = buildSleepSegments(schedule.sleepStart, schedule.sleepEnd);
  const activity = blocksForDate(schedule, date, excludeBlockId);
  const occupied = unionOccupied([...sleep, ...activity]);
  return findFreeSlots(occupied, schedule.minFreeSlot ?? 30);
}

function intersectFreeSlots(slotsA, slotsB, minDuration = 30) {
  const out = [];
  for (const a of slotsA) {
    for (const b of slotsB) {
      const start = Math.max(a.start, b.start);
      const end = Math.min(a.end, b.end);
      if (end - start >= minDuration) {
        out.push({
          start,
          end,
          label: 'Tiempo libre',
          type: 'free',
          id: `free-${start}-${end}`,
        });
      }
    }
  }
  return out.sort((x, y) => x.start - y.start);
}

/** Huecos libres según días donde aplicará la actividad */
export function getFreeSlotsForScope(schedule, scope = 'all', excludeBlockId) {
  const min = schedule.minFreeSlot ?? 30;
  const weekdayDays = [1, 2, 3, 4, 5];
  const weekendDays = [6, 0];

  const merge = (dayIndexes) =>
    dayIndexes
      .map((d) => getFreeSlotsForDate(schedule, dateForWeekday(d), excludeBlockId))
      .reduce((acc, slots, idx) => (idx === 0 ? slots : intersectFreeSlots(acc, slots, min)), []);

  if (scope === 'weekdays') return merge(weekdayDays);
  if (scope === 'weekends') return merge(weekendDays);
  return merge([0, 1, 2, 3, 4, 5, 6]);
}

export function buildAllowedTimeSet(freeSlots, minuteStep = 15) {
  const allowed = new Set();
  for (const slot of freeSlots) {
    for (let t = slot.start; t < slot.end; t += minuteStep) {
      allowed.add(formatMinutes(t));
    }
  }
  return allowed;
}

export function slotContainingTime(freeSlots, timeStr) {
  const t = parseTime(timeStr);
  return freeSlots.find((s) => t >= s.start && t < s.end) ?? null;
}

export function getValidEndTimes(startStr, freeSlots, minuteStep = 15) {
  const slot = slotContainingTime(freeSlots, startStr);
  if (!slot) return [];
  const start = parseTime(startStr);
  const ends = [];
  for (let t = start + minuteStep; t <= slot.end; t += minuteStep) {
    ends.push(formatMinutes(t));
  }
  return ends;
}

export function isRangeInFreeSlots(startStr, endStr, freeSlots) {
  const start = parseTime(startStr);
  const end = parseTime(endStr);
  if (end <= start) return false;
  return freeSlots.some((s) => start >= s.start && end <= s.end);
}

export function pickDefaultRange(freeSlots, minuteStep = 15) {
  if (!freeSlots.length) return null;
  const slot = freeSlots[0];
  const start = slot.start;
  const end = Math.min(slot.end, start + 60);
  if (end - start < minuteStep) return null;
  const roundedEnd = Math.floor((end - start) / minuteStep) * minuteStep + start;
  return {
    start: formatMinutes(start),
    end: formatMinutes(Math.max(start + minuteStep, roundedEnd)),
  };
}

export function createCustomBlock(label, start, end, scope = 'all') {
  const block = {
    id: genId('sched'),
    label: label.trim(),
    start,
    end,
    type: 'custom',
    enabled: true,
  };
  return applyDayScopeToBlock(block, scope);
}

export const BLOCK_COLORS = {
  sleep: 'bg-indigo-950/80 border-indigo-500/30 text-indigo-100',
  thesis: 'bg-blue-950/70 border-blue-500/35 text-blue-50',
  work: 'bg-amber-950/60 border-amber-500/35 text-amber-50',
  training: 'bg-orange-950/70 border-orange-500/40 text-orange-50',
  personal: 'bg-zinc-900/80 border-zinc-500/30 text-zinc-200',
  custom: 'bg-teal-950/60 border-teal-500/35 text-teal-50',
  free: 'time-free-striped border-dashed text-accent-neon/90',
};
