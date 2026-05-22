import {
  THESIS_DEFAULT_TOTAL_PAGES,
  THESIS_MAX_TOTAL_PAGES,
  THESIS_MILESTONE_DEFS,
  THESIS_MIN_TOTAL_PAGES,
} from '../data/constants';

const REF_SUM = THESIS_MILESTONE_DEFS.reduce((s, d) => s + d.pages, 0);

export function clampTotalPages(total) {
  const n = Number(total);
  if (!Number.isFinite(n)) return THESIS_DEFAULT_TOTAL_PAGES;
  return Math.min(
    THESIS_MAX_TOTAL_PAGES,
    Math.max(THESIS_MIN_TOTAL_PAGES, Math.round(n))
  );
}

/** Hitos con rangos de página según el total elegido */
export function buildMilestones(totalPages) {
  const total = clampTotalPages(totalPages);
  const spans = [];
  let assigned = 0;

  for (let i = 0; i < THESIS_MILESTONE_DEFS.length; i++) {
    if (i === THESIS_MILESTONE_DEFS.length - 1) {
      spans.push(Math.max(1, total - assigned));
    } else {
      const span = Math.max(
        1,
        Math.round((THESIS_MILESTONE_DEFS[i].pages / REF_SUM) * total)
      );
      spans.push(span);
      assigned += span;
    }
  }

  if (assigned > total) {
    spans[spans.length - 1] -= assigned - total;
  }

  let pageStart = 1;
  return THESIS_MILESTONE_DEFS.map((def, i) => {
    const span = spans[i];
    const pageEnd = Math.min(total, pageStart + span - 1);
    const milestone = { ...def, pageStart, pageEnd };
    pageStart = pageEnd + 1;
    return milestone;
  });
}

export function calcThesisProgress(currentPage = 0, totalPages = THESIS_DEFAULT_TOTAL_PAGES) {
  const total = clampTotalPages(totalPages);
  const page = Math.min(total, Math.max(0, Number(currentPage) || 0));
  const totalPercent = total > 0 ? Math.round((page / total) * 100) : 0;

  const milestones = buildMilestones(total).map((m) => {
    const span = m.pageEnd - m.pageStart + 1;
    let percent = 0;
    let status = 'pendiente';

    if (page >= m.pageEnd) {
      percent = 100;
      status = 'completo';
    } else if (page >= m.pageStart) {
      percent = Math.round(((page - m.pageStart + 1) / span) * 100);
      status = 'en curso';
    }

    return {
      ...m,
      percent,
      status,
      pagesLabel: `págs. ${m.pageStart}–${m.pageEnd}`,
    };
  });

  return { currentPage: page, totalPages: total, totalPercent, milestones };
}

export function formatTimer(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function daysUntil(date) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
}

export function daysSince(date) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  if (now < start) return 0;
  return Math.floor((now - start) / (1000 * 60 * 60 * 24)) + 1;
}
