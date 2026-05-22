import { MISSION_END, MISSION_START } from '../data/constants';

export const EMPTY_DAY_NOTES = { work: '', ideas: '', alerts: '' };

export function dateKeyFromDate(d) {
  return d.toLocaleDateString('en-CA');
}

export function todayKey() {
  return dateKeyFromDate(new Date());
}

export function parseDateKey(key) {
  const [y, m, day] = key.split('-').map(Number);
  return new Date(y, m - 1, day);
}

export function formatDateKeyLong(key) {
  const label = parseDateKey(key).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatDateKeyShort(key) {
  return parseDateKey(key).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
  });
}

export function shiftDateKey(key, deltaDays) {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + deltaDays);
  return dateKeyFromDate(d);
}

export function hasNoteContent(note = {}) {
  return !!(note.work?.trim() || note.ideas?.trim() || note.alerts?.trim());
}

export function daysWithNotes(byDate = {}) {
  return Object.keys(byDate)
    .filter((k) => hasNoteContent(byDate[k]))
    .sort()
    .reverse();
}

export function missionDateKeys() {
  return {
    min: dateKeyFromDate(MISSION_START),
    max: dateKeyFromDate(MISSION_END),
  };
}

export function clampDateKey(key) {
  const { min, max } = missionDateKeys();
  if (key < min) return min;
  if (key > max) return max;
  return key;
}
