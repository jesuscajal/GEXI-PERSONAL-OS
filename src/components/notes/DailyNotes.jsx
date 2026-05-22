import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getMonthCalendarCells } from '../../utils/training';
import {
  daysWithNotes,
  EMPTY_DAY_NOTES,
  formatDateKeyLong,
  formatDateKeyShort,
  hasNoteContent,
  shiftDateKey,
  todayKey,
} from '../../utils/notes';

function NoteField({ label, hint, value, onChange, variant = 'default', readOnly }) {
  const boxClass =
    variant === 'alert'
      ? 'border-amber-500/40 bg-amber-950/20 focus:border-amber-400/60'
      : 'border-surface-border bg-surface focus:border-accent-electric/60';

  return (
    <div>
      <label className="text-[11px] sm:text-xs font-medium text-gray-300 block mb-0.5 sm:mb-1">{label}</label>
      {hint && <p className="text-[9px] sm:text-[10px] text-gray-600 mb-1 hidden sm:block">{hint}</p>}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        rows={variant === 'alert' ? 3 : 4}
        placeholder="Escribí acá…"
        className={`input-field w-full resize-y text-xs sm:text-sm leading-relaxed ${boxClass} ${
          readOnly ? 'opacity-80 cursor-default' : ''
        }`}
      />
    </div>
  );
}

/** Agenda de notas — navegar por día y ver entradas anteriores */
export default function DailyNotes() {
  const { state, setNotes } = useApp();
  const byDate = state.notes?.byDate ?? {};
  const today = todayKey();

  const [selectedKey, setSelectedKey] = useState(today);
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(new Date().getMonth() + 1);

  const dayNotes = useMemo(
    () => ({ ...EMPTY_DAY_NOTES, ...byDate[selectedKey] }),
    [byDate, selectedKey]
  );

  const history = useMemo(() => daysWithNotes(byDate), [byDate]);
  const isToday = selectedKey === today;
  const isFuture = selectedKey > today;

  const calendarCells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const patch = (field, text) => {
    if (isFuture) return;
    setNotes({
      byDate: {
        ...byDate,
        [selectedKey]: { ...dayNotes, [field]: text },
      },
    });
  };

  const goDay = (delta) => setSelectedKey(shiftDateKey(selectedKey, delta));

  const shiftMonth = (delta) => {
    const d = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth() + 1);
  };

  const monthLabel = new Date(viewYear, viewMonth - 1, 1).toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className="widget-card">
      <h2 className="widget-title mb-1">Agenda de notas</h2>
      <p className="text-[10px] sm:text-xs text-gray-500 mb-2 sm:mb-4 hidden sm:block">
        Una página por día. Navegá el calendario o la lista para ver días anteriores.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-3 sm:gap-5">
        {/* Panel agenda — calendario + historial */}
        <div className="space-y-2 sm:space-y-4">
          <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl border border-surface-border bg-surface">
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="btn-secondary text-xs px-2 py-1"
                aria-label="Mes anterior"
              >
                ‹
              </button>
              <span className="text-xs font-medium text-gray-300 capitalize">
                {monthLabel}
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

            <div className="grid grid-cols-7 gap-0.5 mb-1">
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
                <span key={d} className="text-[9px] text-center text-gray-600">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5">
              {calendarCells.map((date, i) => {
                if (!date) {
                  return <div key={`e-${i}`} className="aspect-square" />;
                }
                const key = date.toLocaleDateString('en-CA');
                const selected = key === selectedKey;
                const isTodayCell = key === today;
                const hasNotes = hasNoteContent(byDate[key]);
                const future = key > today;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={future}
                    onClick={() => setSelectedKey(key)}
                    className={`aspect-square rounded-md text-[11px] font-mono flex flex-col items-center justify-center transition relative ${
                      selected
                        ? 'bg-accent-electric text-white font-bold'
                        : isTodayCell
                          ? 'bg-accent-electric/20 text-accent-electric border border-accent-electric/50'
                          : future
                            ? 'text-gray-700 cursor-not-allowed'
                            : 'text-gray-400 hover:bg-surface-raised'
                    }`}
                  >
                    {date.getDate()}
                    {hasNotes && !selected && (
                      <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-violet-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl border border-surface-border bg-surface max-h-36 sm:max-h-48 overflow-y-auto">
            <p className="text-[10px] uppercase text-gray-500 mb-2 sticky top-0 bg-surface">
              Días con notas ({history.length})
            </p>
            {history.length === 0 ? (
              <p className="text-xs text-gray-600">Aún no hay entradas guardadas.</p>
            ) : (
              <ul className="space-y-1">
                {history.map((key) => (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedKey(key);
                        const d = key.split('-').map(Number);
                        setViewYear(d[0]);
                        setViewMonth(d[1]);
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg text-xs transition ${
                        key === selectedKey
                          ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                          : 'hover:bg-surface-raised text-gray-400'
                      }`}
                    >
                      <span className="font-medium text-gray-200 block">
                        {formatDateKeyShort(key)}
                        {key === today && (
                          <span className="text-accent-electric ml-1">· hoy</span>
                        )}
                      </span>
                      <span className="text-[10px] text-gray-600 line-clamp-1">
                        {[byDate[key]?.alerts, byDate[key]?.work, byDate[key]?.ideas]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Página del día seleccionado */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4 p-2 sm:p-3 rounded-lg sm:rounded-xl border border-violet-500/30 bg-violet-950/20">
            <button
              type="button"
              onClick={() => goDay(-1)}
              className="btn-secondary text-xs sm:text-sm px-2 sm:px-3"
              aria-label="Día anterior"
            >
              ‹
            </button>

            <div className="flex-1 text-center min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-gray-100 capitalize leading-tight">
                {formatDateKeyLong(selectedKey)}
              </p>
              {isToday && (
                <span className="text-[10px] text-accent-electric">Hoy</span>
              )}
              {!isToday && !isFuture && (
                <span className="text-[10px] text-gray-500">Entrada pasada</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => goDay(1)}
              disabled={isFuture || shiftDateKey(selectedKey, 1) > today}
              className="btn-secondary text-xs sm:text-sm px-2 sm:px-3 disabled:opacity-40"
              aria-label="Día siguiente"
            >
              ›
            </button>

            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedKey(today)}
                className="btn-primary text-xs ml-auto sm:ml-0"
              >
                Ir a hoy
              </button>
            )}
          </div>

          {isFuture && (
            <p className="text-xs text-amber-400/90 mb-3 p-2 rounded border border-amber-500/30 bg-amber-950/30">
              No podés escribir en fechas futuras. Elegí hoy u otro día pasado.
            </p>
          )}

          <div className="space-y-2.5 sm:space-y-4">
            <NoteField
              label="Trabajo / consultoría"
              hint="Reuniones, entregas, leads, pendientes del día."
              value={dayNotes.work}
              onChange={(v) => patch('work', v)}
              readOnly={isFuture}
            />
            <NoteField
              label="Ideas"
              hint="Tesis, Gexi, proyectos, mejoras que se te ocurran."
              value={dayNotes.ideas}
              onChange={(v) => patch('ideas', v)}
              readOnly={isFuture}
            />
            <NoteField
              label="Avisos importantes"
              hint="Urgente, no olvidar, fechas límite."
              value={dayNotes.alerts}
              onChange={(v) => patch('alerts', v)}
              variant="alert"
              readOnly={isFuture}
            />
          </div>

          {hasNoteContent(dayNotes) && !isFuture && (
            <p className="text-[10px] text-gray-600 mt-3 text-right">
              Guardado automáticamente · {selectedKey}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
