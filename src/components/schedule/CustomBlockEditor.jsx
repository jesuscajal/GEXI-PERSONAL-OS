import { useMemo } from 'react';
import {
  applyDayScopeToBlock,
  buildAllowedTimeSet,
  dayScopeFromBlock,
  DAY_SCOPES,
  formatMinutes,
  getFreeSlotsForScope,
  getValidEndTimes,
  isRangeInFreeSlots,
} from '../../utils/schedule';
import TimeSelect from '../ui/TimeSelect';

export default function CustomBlockEditor({ block, schedule, onChange, onRemove }) {
  const scope = dayScopeFromBlock(block);

  const freeSlots = useMemo(
    () => getFreeSlotsForScope(schedule, scope, block.id),
    [schedule, scope, block.id]
  );

  const allowedStarts = useMemo(
    () => [...buildAllowedTimeSet(freeSlots, 15)],
    [freeSlots]
  );

  const allowedEnds = useMemo(
    () => getValidEndTimes(block.start, freeSlots, 15),
    [block.start, freeSlots]
  );

  const valid = isRangeInFreeSlots(block.start, block.end, freeSlots);

  const setScope = (nextScope) => {
    onChange(applyDayScopeToBlock(block, nextScope));
  };

  return (
    <div className="p-2 rounded-lg border border-surface-border border-l-4 border-l-teal-500 bg-surface text-xs space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="checkbox"
          checked={block.enabled}
          onChange={(e) => onChange({ enabled: e.target.checked })}
          className="rounded text-accent-electric"
        />
        <input
          type="text"
          value={block.label}
          onChange={(e) => onChange({ label: e.target.value })}
          className="input-field flex-1 min-w-[100px] py-1 text-xs"
        />
        <button
          type="button"
          onClick={onRemove}
          className="text-gray-600 hover:text-red-400 ml-auto"
        >
          ×
        </button>
      </div>

      <div className="flex flex-wrap gap-1">
        {DAY_SCOPES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setScope(s.id)}
            className={`text-[9px] px-1.5 py-0.5 rounded border ${
              scope === s.id
                ? 'bg-teal-500/20 border-teal-400/40 text-teal-100'
                : 'border-surface-border text-gray-500'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {!valid && freeSlots.length > 0 && (
        <p className="text-[9px] text-amber-400/90">
          Ese horario choca con otra actividad. Elegí inicio/fin dentro de un hueco verde.
        </p>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        <TimeSelect
          value={block.start}
          onChange={(start) => onChange({ start })}
          compact
          minuteStep={15}
          allowedTimes={allowedStarts}
        />
        <span className="text-gray-600">→</span>
        <TimeSelect
          value={block.end}
          onChange={(end) => onChange({ end })}
          compact
          minuteStep={15}
          allowedTimes={allowedEnds}
        />
      </div>

      {freeSlots.length > 0 && (
        <p className="text-[9px] text-gray-600">
          Libre:{' '}
          {freeSlots
            .slice(0, 4)
            .map((s) => `${formatMinutes(s.start)}–${formatMinutes(s.end)}`)
            .join(' · ')}
          {freeSlots.length > 4 ? '…' : ''}
        </p>
      )}
    </div>
  );
}
