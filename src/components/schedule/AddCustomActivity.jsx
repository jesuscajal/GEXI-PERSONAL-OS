import { useEffect, useMemo, useState } from 'react';
import {
  buildAllowedTimeSet,
  createCustomBlock,
  DAY_SCOPES,
  formatDuration,
  formatMinutes,
  getFreeSlotsForScope,
  getValidEndTimes,
  isRangeInFreeSlots,
  pickDefaultRange,
} from '../../utils/schedule';
import TimeSelect from '../ui/TimeSelect';

export default function AddCustomActivity({ schedule, onAdd }) {
  const [label, setLabel] = useState('');
  const [scope, setScope] = useState('all');
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('09:00');

  const freeSlots = useMemo(
    () => getFreeSlotsForScope(schedule, scope),
    [schedule, scope]
  );

  const allowedStarts = useMemo(
    () => [...buildAllowedTimeSet(freeSlots, 15)],
    [freeSlots]
  );

  const allowedEnds = useMemo(
    () => getValidEndTimes(start, freeSlots, 15),
    [start, freeSlots]
  );

  useEffect(() => {
    const defaults = pickDefaultRange(freeSlots, 15);
    if (defaults) {
      setStart(defaults.start);
      setEnd(defaults.end);
    }
  }, [scope]);

  useEffect(() => {
    if (!allowedEnds.includes(end) && allowedEnds.length) {
      setEnd(allowedEnds[0]);
    }
  }, [start, allowedEnds, end]);

  const canAdd =
    label.trim() &&
    freeSlots.length > 0 &&
    isRangeInFreeSlots(start, end, freeSlots);

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd(createCustomBlock(label, start, end, scope));
    setLabel('');
    const defaults = pickDefaultRange(freeSlots, 15);
    if (defaults) {
      setStart(defaults.start);
      setEnd(defaults.end);
    }
  };

  return (
    <div className="p-2 rounded-lg border border-dashed border-teal-500/30 bg-teal-950/15 space-y-2">
      <input
        type="text"
        placeholder="Nueva actividad…"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        className="input-field text-xs w-full"
      />

      <div>
        <p className="text-[10px] text-gray-500 mb-1">¿Cuándo aplica?</p>
        <div className="flex flex-wrap gap-1">
          {DAY_SCOPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScope(s.id)}
              className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                scope === s.id
                  ? 'bg-teal-500/25 border-teal-400/50 text-teal-100'
                  : 'border-surface-border text-gray-500 hover:text-gray-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {freeSlots.length === 0 ? (
        <p className="text-[10px] text-amber-400/90">
          No hay huecos libres para {DAY_SCOPES.find((s) => s.id === scope)?.label}. Cambiá
          el alcance o liberá horario.
        </p>
      ) : (
        <>
          <p className="text-[10px] text-gray-500">Huecos disponibles (solo estos horarios):</p>
          <ul className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
            {freeSlots.map((slot) => (
              <li key={`${slot.start}-${slot.end}`}>
                <button
                  type="button"
                  onClick={() => {
                    const def = pickDefaultRange([slot], 15);
                    if (def) {
                      setStart(def.start);
                      setEnd(def.end);
                    }
                  }}
                  className="text-[9px] px-1.5 py-0.5 rounded border border-accent-neon/30 time-free-striped text-accent-neon/90 hover:border-accent-neon/60"
                >
                  {formatMinutes(slot.start)} – {formatMinutes(slot.end)} (
                  {formatDuration(slot.end - slot.start)})
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 items-center">
            <TimeSelect
              value={start}
              onChange={setStart}
              compact
              minuteStep={15}
              allowedTimes={allowedStarts}
            />
            <span className="text-gray-600">→</span>
            <TimeSelect
              value={end}
              onChange={setEnd}
              compact
              minuteStep={15}
              allowedTimes={allowedEnds}
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!canAdd}
              className="btn-primary text-xs px-2 disabled:opacity-40"
            >
              +
            </button>
          </div>
        </>
      )}
    </div>
  );
}
