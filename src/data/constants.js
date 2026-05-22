/** Metas y fechas — ciclo 22 mayo → 22 julio 2026 (~60 días) */

export const THESIS_PROJECT = {
  name: 'Sistema Gexi',
  stack: 'Flutter · LSTM · NLP · Firebase',
};

/** Meta de páginas por defecto (editable en la app: 110, 131, etc.) */
export const THESIS_DEFAULT_TOTAL_PAGES = 110;
export const THESIS_MIN_TOTAL_PAGES = 20;
export const THESIS_MAX_TOTAL_PAGES = 200;

/**
 * Reparto de páginas por hito (referencia 131 pág.).
 * Si cambiás el total, los rangos se recalculan en proporción.
 */
export const THESIS_MILESTONE_DEFS = [
  { id: 'fundamentacion', label: 'Cap. I–IV — Fundamentación', pages: 36 },
  { id: 'plan', label: 'Cap. V — Plan', pages: 20 },
  { id: 'diseno', label: 'Cap. VI–VII — Diseño y Desarrollo', pages: 66 },
  { id: 'cierre', label: 'Cierre / Anexos / Referencias', pages: 9 },
];

/**
 * Rutina híbrida — 0 = Domingo … 6 = Sábado.
 * Solo se muestra el día actual en la app.
 */
export const WEEKLY_ROUTINE = {
  0: {
    type: 'rest',
    dayLabel: 'Domingo',
    title: 'Descanso',
    muscles: [],
    exercises: [],
    note: 'Recuperación. Sin rutina de fuerza.',
  },
  1: {
    type: 'training',
    dayLabel: 'Lunes',
    title: 'Espalda + Bíceps',
    muscles: ['Espalda', 'Bíceps'],
    exercises: [
      'Dominadas pronas (barra)',
      'Dominadas supinas (barra)',
      'Remo con mancuerna o barra',
      'Curl de bíceps con mancuernas',
    ],
  },
  2: {
    type: 'training',
    dayLabel: 'Martes',
    title: 'Pecho + Hombros + Tríceps',
    muscles: ['Pecho', 'Hombros', 'Tríceps'],
    exercises: [
      'Flexiones (variantes según nivel)',
      'Press de hombro con mancuernas',
      'Aperturas / flyes con mancuernas',
      'Extensión de tríceps',
    ],
  },
  3: {
    type: 'rest',
    dayLabel: 'Miércoles',
    title: 'Descanso activo',
    muscles: [],
    exercises: ['Caminata ligera 20–30 min', 'Movilidad de hombros y cadera', 'Estiramientos'],
    note: 'Sin cargar fuerza. Priorizar recuperación.',
  },
  4: {
    type: 'training',
    dayLabel: 'Jueves',
    title: 'Espalda + Hombros + Brazos',
    muscles: ['Espalda', 'Hombros', 'Brazos'],
    exercises: [
      'Remo (mancuerna o barra)',
      'Elevaciones laterales de hombro',
      'Elevaciones frontales',
      'Curl de bíceps / trabajo de brazos',
    ],
  },
  5: {
    type: 'training',
    dayLabel: 'Viernes',
    title: 'Piernas',
    muscles: ['Cuádriceps', 'Glúteos', 'Isquiotibiales', 'Gemelos'],
    exercises: [
      'Sentadillas (gimnasio o barra)',
      'Prensa / hack squat (gimnasio)',
      'Peso muerto rumano o bisagra de cadera',
      'Gemelos en máquina o escalón',
    ],
    note: 'Día de gimnasio — piernas completas.',
  },
  6: {
    type: 'rest',
    dayLabel: 'Sábado',
    title: 'Descanso',
    muscles: [],
    exercises: [],
    note: 'Recuperación. Sin rutina de fuerza.',
  },
};

export const MISSION_START = new Date('2026-05-22');
export const MISSION_END = new Date('2026-07-22');
export const MISSION_DAYS = 60;

/** Horarios bloqueados diarios */
export const BLOCKED_SCHEDULE = {
  thesis: { label: 'Tesis', hours: '09:00 – 12:00' },
  consultancy: { label: 'Inmobiliaria', hours: '14:00 – 17:00' },
};

/** Countdowns del header — meta única 22 jul 2026 */
export const DEADLINES = {
  thesis: new Date('2026-07-22'),
  renovacion: new Date('2026-07-22'),
  mission: new Date('2026-07-22'),
};

export const CAR_GOAL_TOTAL = 9_000_000;
export const CAR_GOAL_SAVED = 3_000_000;
export const CAR_GOAL_GAP = 6_000_000;

export const BASE_WEIGHT_KG = 65;
export const BASE_HEIGHT_M = 1.62;

export const PHYSICAL_EQUIPMENT = [
  'Barra de dominadas',
  'Mancuernas (hasta 7 kg)',
  'Banco',
];

export const PROFESSIONAL_DEFAULTS = {
  position: 'Consultor',
  schedule: '14:00 – 17:00 hs',
  julyGoal: 'Renovación de contrato + Aumento salarial',
};

/** Proyectos iniciales — encuesta entregada + sistema de seguimiento activo */
export const DEFAULT_WORK_PROJECTS = [
  {
    id: 'proj-encuesta',
    name: 'Encuesta — relevamiento de leads inmobiliarios',
    notes: 'Primer proyecto. Informe ejecutivo ya entregado.',
    status: 'entregado',
    progress: 100,
    deliveredAt: '2026-05-22',
    createdAt: '2026-05-01',
    tasks: [
      { id: 'enc-1', text: 'Encuesta diseñada y aplicada', done: true },
      { id: 'enc-2', text: 'Relevamiento de leads', done: true },
      { id: 'enc-3', text: 'Informe ejecutivo entregado', done: true },
    ],
  },
  {
    id: 'proj-seguimiento',
    name: 'Sistema de seguimiento de leads',
    notes: 'Seguimiento post-relevamiento de los leads obtenidos.',
    status: 'en_curso',
    progress: 0,
    deliveredAt: null,
    createdAt: '2026-05-22',
    tasks: [
      { id: 'seg-1', text: 'Definir requerimientos y alcance', done: false },
      { id: 'seg-2', text: 'Diseño / arquitectura del sistema', done: false },
      { id: 'seg-3', text: 'Desarrollo', done: false },
      { id: 'seg-4', text: 'Pruebas y entrega', done: false },
    ],
  },
];

export const NUTRITION_PROTEIN_TARGET_G = 120;

export const STORAGE_KEY = 'gexi-personal-os-v2';

export const DEFAULT_STATE = {
  thesis: {
    totalPages: THESIS_DEFAULT_TOTAL_PAGES,
    currentPage: 0,
    writingSecondsLeft: 3 * 60 * 60,
    timerRunning: false,
    writingHook: '',
  },
  physical: {
    trainingCompleted: {},
    weightKg: BASE_WEIGHT_KG,
    heightM: BASE_HEIGHT_M,
    muscleMassKg: null,
    maxPullups: null,
    weightHistory: [{ date: '2026-05-22', value: BASE_WEIGHT_KG }],
    proteinGoal: false,
    caloricDeficit: false,
    photos: { before: null, after: null },
  },
  professional: {
    projects: structuredClone(DEFAULT_WORK_PROJECTS),
    initialCapital: CAR_GOAL_SAVED,
    savingsByMonth: {},
    monthlySavingsProjection: 0,
    salaryBoostJuly: true,
  },
  schedule: {
    sleepStart: '23:00',
    sleepEnd: '07:00',
    blocks: [],
    customBlocks: [],
    gridNotes: {},
    minFreeSlot: 30,
  },
  notes: {
    byDate: {},
  },
};
