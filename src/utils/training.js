import { MISSION_END, MISSION_START } from '../data/constants';

export function dateKeyFromDate(d) {
  return d.toLocaleDateString('en-CA');
}

/** Celdas del mes (null = hueco inicial). month: 1–12 */
export function getMonthCalendarCells(year, month) {
  const first = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const startPad = (first.getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month - 1, day));
  }
  return cells;
}

export function countTrainingDays(trainingCompleted = {}, filter) {
  return Object.entries(trainingCompleted).filter(
    ([key, done]) => done && filter(key)
  ).length;
}

export function countMonthTraining(trainingCompleted, year, month) {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return countTrainingDays(trainingCompleted, (key) => key.startsWith(prefix));
}

export function countMissionTraining(trainingCompleted) {
  const start = dateKeyFromDate(MISSION_START);
  const end = dateKeyFromDate(MISSION_END);
  return countTrainingDays(
    trainingCompleted,
    (key) => key >= start && key <= end
  );
}

export function countAllTraining(trainingCompleted) {
  return countTrainingDays(trainingCompleted, () => true);
}

export function formatMonthYear(year, month) {
  const label = new Date(year, month - 1, 1).toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export const WEEKDAY_HEADERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
