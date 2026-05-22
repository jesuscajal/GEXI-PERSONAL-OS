/** Utilidades para proyectos laborales */

export function genId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Separa texto pegado o escrito en varias líneas → una tarea por renglón */
export function parseTaskLines(raw) {
  if (!raw || typeof raw !== 'string') return [];
  return raw
    .split(/\r?\n/)
    .map((line) => {
      let s = line.trim();
      s = s.replace(/^[-•*●]\s+/, '');
      s = s.replace(/^\d+[.)]\s+/, '');
      return s.trim();
    })
    .filter((line) => line.length > 0);
}

export function progressFromTasks(tasks = []) {
  if (!tasks.length) return null;
  const done = tasks.filter((t) => t.done).length;
  return Math.round((done / tasks.length) * 100);
}

export function createProject({ name, notes = '', status = 'en_curso', tasks = [] }) {
  const taskList = tasks.length
    ? tasks.map((text) => ({ id: genId('t'), text, done: false }))
    : [];
  const auto = progressFromTasks(taskList);

  return {
    id: genId('p'),
    name: name.trim(),
    notes: notes.trim(),
    status,
    progress: auto ?? 0,
    deliveredAt: status === 'entregado' ? new Date().toLocaleDateString('en-CA') : null,
    tasks: taskList,
    createdAt: new Date().toLocaleDateString('en-CA'),
  };
}

export const PROJECT_STATUS = {
  en_curso: { label: 'En curso', color: 'electric' },
  entregado: { label: 'Entregado', color: 'neon' },
  pausado: { label: 'Pausado', color: 'gray' },
};

export function statusLabel(status) {
  return PROJECT_STATUS[status]?.label ?? status;
}

function todayISO() {
  return new Date().toLocaleDateString('en-CA');
}

/**
 * Tras cambiar tareas o %, pasa a Entregado si llega a 100%;
 * vuelve a En curso si baja de 100% estando entregado.
 */
export function syncProjectAfterProgress(project, changes = {}) {
  const tasks = changes.tasks ?? project.tasks ?? [];
  let progress = changes.progress;

  if (tasks.length > 0) {
    progress = progressFromTasks(tasks) ?? progress ?? project.progress ?? 0;
  } else if (progress == null) {
    progress = project.progress ?? 0;
  }

  const patch = { ...changes, tasks, progress };
  const allTasksDone = tasks.length > 0 && tasks.every((t) => t.done);
  const reached100 = progress >= 100 && (tasks.length === 0 || allTasksDone);

  if (reached100) {
    patch.status = 'entregado';
    patch.progress = 100;
    patch.deliveredAt = project.deliveredAt ?? todayISO();
    if (tasks.length > 0) {
      patch.tasks = tasks.map((t) => ({ ...t, done: true }));
    }
  } else if (project.status === 'entregado' && progress < 100) {
    patch.status = 'en_curso';
    patch.deliveredAt = null;
  }

  return patch;
}
