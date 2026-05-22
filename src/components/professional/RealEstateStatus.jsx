import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PROFESSIONAL_DEFAULTS } from '../../data/constants';
import {
  createProject,
  genId,
  parseTaskLines,
  progressFromTasks,
  statusLabel,
  syncProjectAfterProgress,
} from '../../utils/projects';
import ProgressBar from '../ui/ProgressBar';

const STATUS_ORDER = { en_curso: 0, pausado: 1, entregado: 2 };

function ProjectCard({ project, onUpdate, onRemove, canRemove }) {
  const [newTask, setNewTask] = useState('');
  const autoProgress = progressFromTasks(project.tasks);
  const displayProgress =
    project.tasks.length > 0 ? (autoProgress ?? project.progress) : project.progress;

  const setStatus = (status) => {
    const patch = { status };
    if (status === 'entregado') {
      patch.progress = 100;
      patch.deliveredAt = new Date().toLocaleDateString('en-CA');
      patch.tasks = project.tasks.map((t) => ({ ...t, done: true }));
    } else {
      patch.deliveredAt = null;
      if (project.tasks.length > 0) {
        patch.progress = progressFromTasks(project.tasks) ?? 0;
      }
    }
    onUpdate(patch);
  };

  const applyProgressChange = (changes) => {
    onUpdate(syncProjectAfterProgress(project, changes));
  };

  const toggleTask = (taskId) => {
    const tasks = project.tasks.map((t) =>
      t.id === taskId ? { ...t, done: !t.done } : t
    );
    applyProgressChange({ tasks });
  };

  const addTasksFromText = (raw) => {
    const lines = parseTaskLines(raw);
    if (!lines.length) return;
    const tasks = [
      ...project.tasks,
      ...lines.map((text) => ({ id: genId('t'), text, done: false })),
    ];
    applyProgressChange({ tasks });
    setNewTask('');
  };

  const addTask = () => addTasksFromText(newTask);

  const handleTaskPaste = (e) => {
    const pasted = e.clipboardData.getData('text');
    if (!pasted.includes('\n') && !pasted.includes('\r')) return;

    const lines = parseTaskLines(pasted);
    if (lines.length <= 1) return;

    e.preventDefault();
    addTasksFromText(pasted);
  };

  const removeTask = (taskId) => {
    const tasks = project.tasks.filter((t) => t.id !== taskId);
    applyProgressChange({ tasks });
  };

  const borderClass =
    project.status === 'entregado'
      ? 'border-accent-neon/30 opacity-90'
      : project.status === 'en_curso'
        ? 'border-accent-electric/40 shadow-glow'
        : 'border-surface-border';

  return (
    <article className={`rounded-xl border p-3 ${borderClass} bg-surface`}>
      <div className="flex justify-between items-start gap-2 mb-2">
        <input
          type="text"
          value={project.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          className="flex-1 bg-transparent font-medium text-gray-100 text-sm focus:outline-none focus:border-b border-accent-electric/50"
        />
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[10px] text-gray-600 hover:text-red-400 shrink-0"
            title="Eliminar proyecto"
          >
            Eliminar
          </button>
        )}
      </div>

      <textarea
        value={project.notes ?? ''}
        onChange={(e) => onUpdate({ notes: e.target.value })}
        placeholder="Notas del proyecto…"
        rows={2}
        className="input-field text-xs mb-3 resize-none"
      />

      <div className="flex flex-wrap gap-1.5 mb-3">
        {(['en_curso', 'pausado', 'entregado']).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`px-2 py-1 rounded text-[10px] font-semibold border transition ${
              project.status === s
                ? s === 'entregado'
                  ? 'bg-accent-neon/20 border-accent-neon text-accent-neon'
                  : s === 'en_curso'
                    ? 'bg-accent-electric/20 border-accent-electric text-accent-electric'
                    : 'bg-surface-raised border-gray-500 text-gray-300'
                : 'border-surface-border text-gray-600 hover:border-gray-500'
            }`}
          >
            {statusLabel(s)}
          </button>
        ))}
      </div>

      <ProgressBar
        percent={displayProgress}
        label="Avance"
        sublabel={`${displayProgress}%`}
      />

      {project.status === 'entregado' && project.deliveredAt && (
        <p className="text-[10px] text-accent-neon mt-1">
          Entregado: {project.deliveredAt}
        </p>
      )}

      {project.tasks.length === 0 && project.status !== 'entregado' && (
        <div className="mt-2">
          <label className="text-[10px] text-gray-500">Avance manual</label>
          <input
            type="range"
            min={0}
            max={100}
            value={project.progress}
            onChange={(e) =>
              applyProgressChange({ progress: Number(e.target.value) })
            }
            className="w-full mt-1 accent-accent-electric"
          />
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-surface-border">
        <p className="text-[10px] uppercase text-gray-500 mb-2">Tareas / hitos</p>
        <ul className="space-y-1.5 mb-2">
          {project.tasks.map((t) => (
            <li key={t.id} className="flex items-start gap-2 group">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleTask(t.id)}
                className="mt-0.5 rounded text-accent-neon"
              />
              <span
                className={`text-xs flex-1 ${t.done ? 'text-gray-500 line-through' : 'text-gray-300'}`}
              >
                {t.text}
              </span>
              <button
                type="button"
                onClick={() => removeTask(t.id)}
                className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 hover:text-red-400"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-1 items-start">
          <textarea
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onPaste={handleTaskPaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                addTask();
              }
            }}
            placeholder="Una tarea por línea. Pegá varias o Ctrl+Enter para agregar."
            rows={2}
            className="input-field text-xs flex-1 py-1.5 resize-y min-h-[2.5rem]"
          />
          <button
            type="button"
            onClick={addTask}
            className="btn-primary text-xs py-1.5 px-2 shrink-0"
            title="Agregar tarea(s)"
          >
            +
          </button>
        </div>
        <p className="text-[10px] text-gray-600 mt-1">
          Al pegar varias líneas se crean tareas separadas automáticamente.
        </p>
      </div>
    </article>
  );
}

/** Proyectos laborales configurables con tareas y estados */
export default function RealEstateStatus() {
  const { state, setProfessional } = useApp();
  const [newName, setNewName] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const projects = state.professional.projects ?? [];
  const d = PROFESSIONAL_DEFAULTS;

  const sorted = useMemo(
    () =>
      [...projects].sort(
        (a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9)
      ),
    [projects]
  );

  const setProjects = (next) => setProfessional({ projects: next });

  const updateProject = (id, patch) => {
    setProjects(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removeProject = (id) => {
    if (projects.length <= 1) return;
    if (window.confirm('¿Eliminar este proyecto?')) {
      setProjects(projects.filter((p) => p.id !== id));
    }
  };

  const addProject = () => {
    const name = newName.trim();
    if (!name) return;
    setProjects([
      ...projects,
      createProject({ name, notes: newNotes, status: 'en_curso' }),
    ]);
    setNewName('');
    setNewNotes('');
  };

  const active = projects.filter((p) => p.status === 'en_curso');

  return (
    <section className="widget-card">
      <h2 className="widget-title">Trabajo — Consultoría (14:00–17:00)</h2>
      <p className="text-xs text-gray-500 mb-3 leading-relaxed">
        Listá cada proyecto (encuesta, sistema de leads, etc.). Marcá tareas, estado y
        cuándo quedó <strong className="text-gray-400">entregado</strong>.
      </p>

      <div className="p-2 rounded-lg bg-surface border border-surface-border mb-4 text-sm">
        <span className="text-[10px] text-gray-500 uppercase">Puesto</span>
        <p className="text-gray-100 font-medium">
          {d.position}{' '}
          <span className="text-gray-500 font-normal">({d.schedule})</span>
        </p>
        {active.length > 0 && (
          <p className="text-xs text-accent-electric mt-2">
            En curso ahora: {active.map((p) => p.name).join(' · ')}
          </p>
        )}
      </div>

      <div className="space-y-3 mb-4">
        {sorted.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            canRemove={projects.length > 1}
            onUpdate={(patch) => updateProject(p.id, patch)}
            onRemove={() => removeProject(p.id)}
          />
        ))}
      </div>

      <div className="p-3 rounded-lg border border-dashed border-surface-border mb-4">
        <p className="text-[10px] uppercase text-gray-500 mb-2">Nuevo proyecto</p>
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nombre del proyecto"
          className="input-field text-sm mb-2"
        />
        <input
          type="text"
          value={newNotes}
          onChange={(e) => setNewNotes(e.target.value)}
          placeholder="Descripción breve (opcional)"
          className="input-field text-xs mb-2"
        />
        <button type="button" onClick={addProject} className="btn-primary w-full text-sm">
          Agregar proyecto
        </button>
      </div>

      <div className="p-3 rounded-lg border border-accent-neon/30 bg-accent-neon/5">
        <span className="text-[10px] text-accent-neon uppercase">Objetivo final (22 jul)</span>
        <p className="text-sm font-medium text-gray-100 mt-1">{d.julyGoal}</p>
      </div>
    </section>
  );
}
