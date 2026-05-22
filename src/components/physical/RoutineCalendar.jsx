import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WEEKLY_ROUTINE } from '../../data/constants';
import {
  countAllTraining,
  countMissionTraining,
  countMonthTraining,
  dateKeyFromDate,
  formatMonthYear,
  getMonthCalendarCells,
  WEEKDAY_HEADERS,
} from '../../utils/training';

function getTodayRoutine() {
  const dayIndex = new Date().getDay();
  return (
    WEEKLY_ROUTINE[dayIndex] ?? {
      type: 'rest',
      dayLabel: 'Hoy',
      title: 'Sin rutina',
      muscles: [],
      exercises: [],
      note: '',
    }
  );
}

function StatPill({ label, value, highlight }) {
  return (
    <div
      className={`flex-1 min-w-[90px] px-2 py-2 rounded-lg border text-center ${
        highlight
          ? 'border-accent-neon/40 bg-accent-neon/10'
          : 'border-surface-border bg-surface'
      }`}
    >
      <p className="text-[10px] text-gray-500 uppercase">{label}</p>
      <p className="font-mono text-lg font-bold text-accent-electric">{value}</p>
      <p className="text-[10px] text-gray-600">días</p>
    </div>
  );
}

/** Entrenamiento de hoy + calendario mensual + conteo por mes */
export default function RoutineCalendar() {
  const { state, setPhysical } = useApp();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);

  const today = now;
  const todayKey = dateKeyFromDate(today);
  const routine = getTodayRoutine();
  const completed = state.physical.trainingCompleted ?? {};
  const doneToday = !!completed[todayKey];
  const isTraining = routine.type === 'training';

  const cells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthCount = countMonthTraining(completed, viewYear, viewMonth);
  const missionCount = countMissionTraining(completed);
  const totalCount = countAllTraining(completed);

  const toggleDay = (key) => {
    setPhysical({
      trainingCompleted: {
        ...completed,
        [key]: !completed[key],
      },
    });
  };

  const shiftMonth = (delta) => {
    const d = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth() + 1);
  };

  const dateLabel = today.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <section className="widget-card">
      <h2 className="widget-title">Entrenamiento</h2>

      <div className="flex flex-wrap gap-2 mb-4">
        <StatPill
          label={formatMonthYear(viewYear, viewMonth)}
          value={monthCount}
          highlight
        />
        <StatPill label="Misión 60d" value={missionCount} />
        <StatPill label="Total" value={totalCount} />
      </div>

      <div className="mb-4 p-3 rounded-xl border border-surface-border bg-surface">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="btn-secondary text-xs px-2 py-1"
            aria-label="Mes anterior"
          >
            ‹
          </button>
          <span className="text-sm font-medium text-gray-200 capitalize">
            {formatMonthYear(viewYear, viewMonth)}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="btn-secondary text-xs px-2 py-1"
            aria-label="Mes siguiente"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAY_HEADERS.map((h) => (
            <span
              key={h}
              className="text-[10px] text-center text-gray-600 font-medium"
            >
              {h}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) {
              return <div key={`empty-${i}`} className="aspect-square" />;
            }

            const key = dateKeyFromDate(date);
            const isToday = key === todayKey;
            const trained = !!completed[key];
            const dayRoutine = WEEKLY_ROUTINE[date.getDay()];
            const wasTrainingDay = dayRoutine?.type === 'training';

            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleDay(key)}
                title={`${key}${trained ? ' — entrenaste' : ''}${wasTrainingDay ? ' · día de rutina' : ''}`}
                className={`aspect-square rounded-lg border text-center flex flex-col items-center justify-center transition text-xs ${
                  isToday
                    ? 'border-accent-electric ring-1 ring-accent-electric/50'
                    : 'border-surface-border'
                } ${
                  trained
                    ? 'bg-accent-neon/25 border-accent-neon/50 text-accent-neon'
                    : 'hover:border-gray-500 bg-surface-raised/50 text-gray-400'
                }`}
              >
                <span className={`font-mono font-semibold ${isToday ? 'text-accent-electric' : ''}`}>
                  {date.getDate()}
                </span>
                {trained && <span className="text-[8px] leading-none">✓</span>}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] text-gray-600 mt-2 text-center">
          Tocá un día para marcar / desmarcar entrenamiento
        </p>
      </div>

      <p className="text-xs text-gray-500 capitalize mb-2">Hoy — {dateLabel}</p>

      <div
        className={`p-4 rounded-xl border mb-3 ${
          isTraining
            ? 'border-accent-electric/40 bg-accent-electric/5'
            : 'border-surface-border bg-surface'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-sm font-semibold text-accent-electric">
            {routine.dayLabel}
          </span>
          <span className="text-[10px] uppercase text-gray-500">
            {isTraining ? 'Rutina' : 'Descanso'}
          </span>
        </div>

        <h3 className="text-base font-bold text-gray-100 mb-2">{routine.title}</h3>

        {routine.muscles.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {routine.muscles.map((m) => (
              <span
                key={m}
                className="px-1.5 py-0.5 rounded text-[10px] bg-accent-neon/15 text-accent-neon border border-accent-neon/30"
              >
                {m}
              </span>
            ))}
          </div>
        )}

        {routine.exercises.length > 0 && (
          <ul className="space-y-1">
            {routine.exercises.map((ex) => (
              <li key={ex} className="text-xs text-gray-400 flex gap-1.5">
                <span className="text-accent-electric">▸</span>
                {ex}
              </li>
            ))}
          </ul>
        )}

        {routine.note && (
          <p className="text-[10px] text-gray-600 mt-2">{routine.note}</p>
        )}
      </div>

      <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-surface-border hover:border-accent-neon/40 transition">
        <input
          type="checkbox"
          checked={doneToday}
          onChange={() => toggleDay(todayKey)}
          className="w-5 h-5 rounded text-accent-neon"
        />
        <span className="text-sm text-gray-200">
          {doneToday
            ? 'Hoy entrené ✓ (calendario mensual)'
            : 'Marcar que entrené hoy'}
        </span>
      </label>
      <p className="text-[10px] text-gray-600 mt-2 px-1">
        <span className="text-orange-400">Naranja</span> en el horario = bloque de gym (fijo).{' '}
        <span className="text-accent-neon">Verde ✓</span> en el calendario = día que marcaste
        entrenamiento.
      </p>
    </section>
  );
}
