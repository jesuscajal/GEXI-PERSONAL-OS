import { CAR_GOAL_SAVED, CAR_GOAL_TOTAL } from '../data/constants';

export function monthKey(year, month) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parseMonthKey(key) {
  const [y, m] = key.split('-').map(Number);
  return { year: y, month: m };
}

export function formatMonthLabel(key) {
  const { year, month } = parseMonthKey(key);
  const name = new Date(year, month - 1, 1).toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  });
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function sumMonthlySavings(savingsByMonth = {}) {
  return Object.values(savingsByMonth).reduce(
    (acc, v) => acc + (Number(v) || 0),
    0
  );
}

export function calcTotalCapital(initialCapital, savingsByMonth = {}) {
  const base = Number(initialCapital) || 0;
  const monthly = sumMonthlySavings(savingsByMonth);
  return base + monthly;
}

export function calcCarProgress(
  initialCapital = CAR_GOAL_SAVED,
  savingsByMonth = {},
  total = CAR_GOAL_TOTAL
) {
  const saved = calcTotalCapital(initialCapital, savingsByMonth);
  const remaining = Math.max(0, total - saved);
  const percent = Math.min(100, Math.round((saved / total) * 100));
  return { saved, remaining, percent, monthlyAdded: sumMonthlySavings(savingsByMonth) };
}

export function sortedMonthKeys(savingsByMonth = {}) {
  return Object.keys(savingsByMonth).sort();
}

/**
 * Meses hasta meta con ahorro mensual proyectado (futuro).
 */
export function projectMonthlySavings(
  monthlyAmount,
  currentSaved,
  total = CAR_GOAL_TOTAL,
  salaryBoostJuly = false
) {
  const remaining = total - currentSaved;
  if (monthlyAmount <= 0) {
    return { months: Infinity, message: 'Ingresá un ahorro mensual mayor a 0' };
  }

  let months = 0;
  let accumulated = 0;
  const startMonth = new Date().getMonth();

  while (accumulated < remaining && months < 120) {
    const monthIndex = (startMonth + months) % 12;
    const isJulyOrAfter = monthIndex >= 6;
    const effective =
      monthlyAmount * (salaryBoostJuly && isJulyOrAfter ? 1.15 : 1);
    accumulated += effective;
    months += 1;
  }

  return {
    months,
    message:
      months === Infinity
        ? '—'
        : `~${months} mes(es) para cubrir $${(remaining / 1_000_000).toFixed(1)}M restantes`,
  };
}

export function formatCurrency(n) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  return `$${Math.round(n).toLocaleString('es-AR')}`;
}

/** Años disponibles en el selector (ciclo misión + año actual) */
export function savingsYearOptions() {
  const y = new Date().getFullYear();
  return [...new Set([2026, 2027, y - 1, y, y + 1])].sort();
}
