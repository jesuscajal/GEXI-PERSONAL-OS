import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WEEKLY_ROUTINE } from '../../data/constants';
import { buildDayPlan, parseTime } from '../../utils/schedule';
import AddCustomActivity from './AddCustomActivity';
import CustomBlockEditor from './CustomBlockEditor';
import DayTimeline from './DayTimeline';
import SleepEditor from './SleepEditor';
import TimeSelect from '../ui/TimeSelect';
import WeeklyGrid from './WeeklyGrid';

const BLOCK_SORT_ORDER = { thesis: 0, personal: 1, work: 2, training: 3, custom: 4 };

function sortBlocksByMission(blocks) {
  return [...blocks].sort((a, b) => {
    const oa = BLOCK_SORT_ORDER[a.type] ?? 5;
    const ob = BLOCK_SORT_ORDER[b.type] ?? 5;
    if (oa !== ob) return oa - ob;
    return parseTime(a.start) - parseTime(b.start);
  });
}

function BlockEditor({ block, onChange, onRemove, canRemove }) {
  const accent =
    block.type === 'thesis'
      ? 'border-l-blue-500'
      : block.type === 'work'
        ? 'border-l-amber-500'
        : block.type === 'training'
          ? 'border-l-orange-500'
          : 'border-l-gray-500';

  return (
    <div
      className={`flex flex-wrap items-center gap-2 p-2 rounded-lg border border-surface-border border-l-4 bg-surface text-xs ${accent}`}
    >
      <input
        type="checkbox"
        checked={block.enabled}
        onChange={(e) => onChange({ enabled: e.target.checked })}
        className="rounded text-accent-electric"
        title="Activo en el horario"
      />
      <div className="flex-1 min-w-[100px]">
        <input
          type="text"
          value={block.label}
          onChange={(e) => onChange({ label: e.target.value })}
          className="input-field w-full py-1 text-xs"
        />
        {block.weekdaysOnly && (
          <span className="text-[9px] text-amber-400/90 mt-0.5 block">Solo lun–vie</span>
        )}
        {block.onlyTrainingDays && (
          <span className="text-[9px] text-orange-400/90 mt-0.5 block">Solo días de gym</span>
        )}
      </div>
      <TimeSelect
        value={block.start}
        onChange={(start) => onChange({ start })}
        compact
        minuteStep={15}
      />
      <span className="text-gray-600 shrink-0">→</span>
      <TimeSelect
        value={block.end}
        onChange={(end) => onChange({ end })}
        compact
        minuteStep={15}
      />
      {canRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-gray-600 hover:text-red-400 ml-auto"
        >
          ×
        </button>
      )}
    </div>
  );
}

function defaultScheduleView() {
  if (typeof window === 'undefined') return 'week';
  return window.matchMedia('(max-width: 639px)').matches ? 'day' : 'week';
}

export default function DailySchedule() {
  const { state, setSchedule } = useApp();
  const schedule = state.schedule;
  const [view, setView] = useState(defaultScheduleView);
  const [showConfig, setShowConfig] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const plan = useMemo(() => buildDayPlan(schedule), [schedule]);
  const todayRoutine = WEEKLY_ROUTINE[new Date().getDay()];

  const updateBlock = (id, patch, list = 'blocks') => {
    const arr = schedule[list].map((b) => (b.id === id ? { ...b, ...patch } : b));
    setSchedule({ [list]: arr });
  };

  const addCustomBlock = (block) => {
    setSchedule({
      customBlocks: [...schedule.customBlocks, block],
    });
  };

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      const { downloadWeeklySchedulePdf } = await import('../../utils/exportWeeklyPdf');
      downloadWeeklySchedulePdf(schedule);
    } catch (err) {
      console.error(err);
      window.alert('No se pudo generar el PDF. Probá de nuevo.');
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <section className="widget-card schedule-print-root mb-3 sm:mb-6" id="horario-dia">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 mb-2 sm:mb-3 print:hidden">
        <div className="min-w-0">
          <h2 className="widget-title mb-0.5">Horario</h2>
          <p className="text-[10px] sm:text-xs text-gray-500 hidden sm:block">
            Lun–Dom · inmobiliaria y tesis solo lun–vie
          </p>
        </div>
        <div className="flex gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setView('week')}
            className={`text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border shrink-0 ${
              view === 'week'
                ? 'bg-accent-electric/20 border-accent-electric text-accent-electric'
                : 'border-surface-border text-gray-500'
            }`}
          >
            Semana
          </button>
          <button
            type="button"
            onClick={() => setView('day')}
            className={`text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border shrink-0 ${
              view === 'day'
                ? 'bg-accent-electric/20 border-accent-electric text-accent-electric'
                : 'border-surface-border text-gray-500'
            }`}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => setShowConfig((v) => !v)}
            className="btn-secondary text-[10px] sm:text-xs shrink-0"
          >
            {showConfig ? 'Ocultar' : 'Ajustar'}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exportingPdf}
            className="btn-primary text-[10px] sm:text-xs shrink-0 disabled:opacity-50"
          >
            {exportingPdf ? 'PDF…' : 'PDF semana'}
          </button>
        </div>
      </div>

      <div className="flex gap-1 sm:gap-2 mb-2 sm:mb-3 text-[9px] sm:text-[10px] overflow-x-auto scrollbar-none print:hidden shrink-0">
        <span className="px-1.5 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/30 text-indigo-200 shrink-0 whitespace-nowrap">
          Dormir
        </span>
        <span className="px-1.5 py-0.5 rounded bg-blue-950/80 border border-blue-500/30 text-blue-100 shrink-0 whitespace-nowrap">
          Tesis
        </span>
        <span className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-500/30 text-amber-100 shrink-0 whitespace-nowrap">
          Trabajo
        </span>
        <span className="px-1.5 py-0.5 rounded bg-orange-950/80 border border-orange-500/30 text-orange-100 shrink-0 whitespace-nowrap">
          Gym
        </span>
        <span className="px-1.5 py-0.5 rounded border border-dashed time-free-striped text-accent-neon/90 shrink-0 whitespace-nowrap hidden sm:inline">
          Libre · rayas verdes
        </span>
      </div>

      {view === 'week' ? (
        <WeeklyGrid />
      ) : (
        <div>
          <p className="text-xs text-gray-500 capitalize mb-2">{plan.dayLabel}</p>
          <p className="text-sm text-gray-400 mb-2">
            Hoy: {todayRoutine?.title} · tiempo libre{' '}
            <span className="text-accent-neon font-mono">{plan.freeHours} h</span>
          </p>
          <div className="mb-3 print:hidden">
            <SleepEditor
              sleepStart={schedule.sleepStart}
              sleepEnd={schedule.sleepEnd}
              onChange={setSchedule}
            />
          </div>
          <DayTimeline timeline={plan.timeline} />
        </div>
      )}

      {showConfig && (
        <div className="mt-5 pt-5 border-t border-surface-border grid grid-cols-1 lg:grid-cols-2 gap-4 print:hidden">
          <div className="space-y-3">
            <p className="text-[10px] uppercase text-gray-500">Dormir y bloques fijos</p>
            <SleepEditor
              sleepStart={schedule.sleepStart}
              sleepEnd={schedule.sleepEnd}
              onChange={setSchedule}
              showHint={false}
            />
            <div className="space-y-2 pt-1">
              {sortBlocksByMission(schedule.blocks).map((b) => (
                <BlockEditor
                  key={b.id}
                  block={b}
                  onChange={(patch) => updateBlock(b.id, patch, 'blocks')}
                />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] uppercase text-gray-500">Actividades extra</p>
            {schedule.customBlocks.map((b) => (
              <CustomBlockEditor
                key={b.id}
                block={b}
                schedule={schedule}
                onChange={(patch) => updateBlock(b.id, patch, 'customBlocks')}
                onRemove={() =>
                  setSchedule({
                    customBlocks: schedule.customBlocks.filter((x) => x.id !== b.id),
                  })
                }
              />
            ))}
            <AddCustomActivity schedule={schedule} onAdd={addCustomBlock} />
          </div>
        </div>
      )}
    </section>
  );
}
