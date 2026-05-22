import {
  DEFAULT_STATE,
  DEFAULT_WORK_PROJECTS,
  STORAGE_KEY,
  THESIS_DEFAULT_TOTAL_PAGES,
} from '../data/constants';
import { PRELOADED_STATE } from '../data/preloadedState';
import { getDefaultScheduleBlocks } from './schedule';
import { clampTotalPages } from './thesis';

function baseState() {
  return structuredClone(PRELOADED_STATE);
}

/** Capa de persistencia — reemplazar por Firebase/API sin tocar los widgets */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return migrateLegacyOrDefault();
    const parsed = JSON.parse(raw);
    return normalizeState(deepMerge(baseState(), parsed));
  } catch {
    return normalizeState(baseState());
  }
}

function migrateLegacyOrDefault() {
  try {
    const legacy = localStorage.getItem('gexi-personal-os-v1');
    if (!legacy) return normalizeState(baseState());
    const parsed = JSON.parse(legacy);
    const state = baseState();
    if (parsed.thesis?.chapterProgress) {
      const cp = parsed.thesis.chapterProgress;
      const approx =
        Math.round(
          ((cp.fundamentacion ?? 0) / 100) * 36 +
            ((cp.plan ?? 0) / 100) * 20 +
            ((cp.diseno ?? 0) / 100) * 66
        ) || 0;
      state.thesis.currentPage = approx;
    }
    if (parsed.thesis?.writingHook) state.thesis.writingHook = parsed.thesis.writingHook;
    if (parsed.thesis?.writingSecondsLeft != null) {
      state.thesis.writingSecondsLeft = parsed.thesis.writingSecondsLeft;
    }
    if (parsed.physical) Object.assign(state.physical, parsed.physical);
    if (parsed.professional) Object.assign(state.professional, parsed.professional);
    return normalizeState(deepMerge(baseState(), state));
  } catch {
    return normalizeState(baseState());
  }
}

function normalizeState(state) {
  if (state.thesis.chapterProgress && state.thesis.currentPage == null) {
    const cp = state.thesis.chapterProgress;
    state.thesis.currentPage =
      Math.round(
        ((cp.fundamentacion ?? 0) / 100) * 36 +
          ((cp.plan ?? 0) / 100) * 20 +
          ((cp.diseno ?? 0) / 100) * 66
      ) || 0;
  }
  delete state.thesis.chapterProgress;
  if (state.thesis.totalPages == null) {
    state.thesis.totalPages = THESIS_DEFAULT_TOTAL_PAGES;
  } else {
    state.thesis.totalPages = clampTotalPages(state.thesis.totalPages);
  }
  const max = state.thesis.totalPages;
  if ((state.thesis.currentPage ?? 0) > max) {
    state.thesis.currentPage = max;
  }
  if (state.physical.heightM == null) state.physical.heightM = 1.62;

  if (!Array.isArray(state.professional.projects) || state.professional.projects.length === 0) {
    state.professional.projects = structuredClone(DEFAULT_WORK_PROJECTS);
    if (state.professional.executiveReportReady) {
      const enc = state.professional.projects.find((p) => p.id === 'proj-encuesta');
      if (enc) {
        enc.status = 'entregado';
        enc.progress = 100;
        enc.tasks?.forEach((t) => {
          t.done = true;
        });
      }
    }
  }

  state.professional.projects = state.professional.projects.map((p) => ({
    ...p,
    tasks: Array.isArray(p.tasks) ? p.tasks : [],
    progress: typeof p.progress === 'number' ? p.progress : 0,
  }));

  if (state.professional.initialCapital == null) {
    state.professional.initialCapital = 3_000_000;
  }
  if (
    !state.professional.savingsByMonth ||
    typeof state.professional.savingsByMonth !== 'object'
  ) {
    state.professional.savingsByMonth = {};
  }

  if (!state.schedule) {
    state.schedule = structuredClone(DEFAULT_STATE.schedule);
  }
  if (!state.schedule.blocks?.length) {
    state.schedule.blocks = getDefaultScheduleBlocks();
  } else {
    const weekdaysIds = new Set(['thesis', 'lunch', 'consultancy']);
    state.schedule.blocks = state.schedule.blocks.map((b) => ({
      ...b,
      weekdaysOnly: weekdaysIds.has(b.id) ? true : !!b.weekdaysOnly,
    }));
  }
  if (!Array.isArray(state.schedule.customBlocks)) {
    state.schedule.customBlocks = [];
  }
  if (!state.schedule.gridNotes || typeof state.schedule.gridNotes !== 'object') {
    state.schedule.gridNotes = {};
  }
  if (!state.schedule.sleepStart) {
    state.schedule.sleepStart = DEFAULT_STATE.schedule.sleepStart;
  }
  if (!state.schedule.sleepEnd) {
    state.schedule.sleepEnd = DEFAULT_STATE.schedule.sleepEnd;
  }

  if (!state.notes?.byDate || typeof state.notes.byDate !== 'object') {
    state.notes = { byDate: {} };
  }

  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo persistir en localStorage:', e);
  }
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key])
    ) {
      target[key] = target[key] ? deepMerge({ ...target[key] }, source[key]) : source[key];
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
