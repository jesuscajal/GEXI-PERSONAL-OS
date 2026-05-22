import {
  formatDuration,
  formatSleepRange,
  sleepCrossesMidnight,
  sleepDurationMinutes,
} from '../../utils/schedule';
import TimeSelect from '../ui/TimeSelect';

/** Me acuesto / me levanto — controla el bloque Dormir (no es actividad extra) */
export default function SleepEditor({ sleepStart, sleepEnd, onChange, showHint = true }) {
  const duration = sleepDurationMinutes(sleepStart, sleepEnd);
  const crosses = sleepCrossesMidnight(sleepStart, sleepEnd);

  return (
    <div className="p-2 sm:p-2.5 rounded-lg border border-surface-border border-l-4 border-l-indigo-500 bg-indigo-950/25 text-xs">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2">
        <span className="font-semibold text-indigo-100">Dormir</span>
        <span className="font-mono text-indigo-200/90 text-[11px]">
          {formatSleepRange(sleepStart, sleepEnd)}
        </span>
        {duration > 0 && (
          <span className="text-gray-500 font-mono text-[10px]">
            · {formatDuration(duration)}
          </span>
        )}
      </div>

      {showHint && crosses && (
        <p className="text-[9px] sm:text-[10px] text-indigo-300/80 mb-2 leading-snug">
          Si te acostás después de medianoche, verás dos franjas en el día (madrugada + noche).
          Cambiá solo <strong className="font-medium">acostarte</strong> y{' '}
          <strong className="font-medium">levantarte</strong> acá.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-gray-500 block mb-1">Me acuesto</label>
          <TimeSelect
            value={sleepStart}
            onChange={(start) => onChange({ sleepStart: start })}
            compact
            minuteStep={15}
          />
        </div>
        <div>
          <label className="text-[10px] text-gray-500 block mb-1">Me levanto</label>
          <TimeSelect
            value={sleepEnd}
            onChange={(end) => onChange({ sleepEnd: end })}
            compact
            minuteStep={15}
          />
        </div>
      </div>
    </div>
  );
}
