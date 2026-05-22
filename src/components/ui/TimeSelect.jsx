/**
 * Selector de hora sin tipear — evita el bug del input type="time" (ej. 22 → 02).
 * Valor: "HH:MM"
 */
export default function TimeSelect({
  value = '09:00',
  onChange,
  minuteStep = 15,
  compact = false,
  className = '',
  /** Set o array de "HH:MM" permitidos; si vacío, deshabilita el selector */
  allowedTimes = null,
}) {
  const match = String(value || '00:00').match(/^(\d{1,2}):(\d{2})$/);
  let hour = match ? Number(match[1]) : 9;
  let minute = match ? Number(match[2]) : 0;
  hour = Math.min(23, Math.max(0, hour));

  const allowedSet =
    allowedTimes == null
      ? null
      : new Set(Array.isArray(allowedTimes) ? allowedTimes : [...allowedTimes]);

  const allMinutes = [];
  for (let m = 0; m < 60; m += minuteStep) allMinutes.push(m);

  const hourHasAllowed = (h) => {
    if (!allowedSet) return true;
    return allMinutes.some((m) =>
      allowedSet.has(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    );
  };

  const minutesForHour = (h) => {
    if (!allowedSet) return allMinutes;
    return allMinutes.filter((m) =>
      allowedSet.has(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    );
  };

  let minutes = minutesForHour(hour);
  if (!minutes.length && allowedSet) {
    const firstHour = Array.from({ length: 24 }, (_, i) => i).find(hourHasAllowed);
    if (firstHour != null) {
      hour = firstHour;
      minutes = minutesForHour(hour);
      minute = minutes[0] ?? 0;
    }
  }

  if (!minutes.includes(minute)) {
    minute = minutes.length
      ? minutes.reduce((best, m) =>
          Math.abs(m - minute) < Math.abs(best - minute) ? m : best
        )
      : 0;
  }

  const emit = (h, m) => {
    onChange(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  };

  const selectCls = compact
    ? 'time-select-field time-select-field--compact'
    : 'time-select-field';

  const disabled = allowedSet && allowedSet.size === 0;

  return (
    <div
      className={`time-select inline-flex items-stretch rounded-lg border border-surface-border bg-[#161b22] font-mono shrink-0 shadow-sm ${disabled ? 'opacity-40' : ''} ${className}`}
      title={`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`}
    >
      <select
        value={hour}
        disabled={disabled}
        onChange={(e) => {
          const h = Number(e.target.value);
          const mins = minutesForHour(h);
          emit(h, mins.includes(minute) ? minute : mins[0] ?? 0);
        }}
        className={`${selectCls} text-accent-electric`}
        aria-label="Hora"
      >
        {Array.from({ length: 24 }, (_, i) =>
          hourHasAllowed(i) ? (
            <option key={i} value={i}>
              {String(i).padStart(2, '0')}
            </option>
          ) : null
        )}
      </select>
      <span className="flex items-center text-gray-400 text-sm font-bold px-0.5 select-none border-x border-surface-border">
        :
      </span>
      <select
        value={minute}
        disabled={disabled || !minutes.length}
        onChange={(e) => emit(hour, Number(e.target.value))}
        className={`${selectCls} text-gray-100`}
        aria-label="Minutos"
      >
        {minutes.map((m) => (
          <option key={m} value={m}>
            {String(m).padStart(2, '0')}
          </option>
        ))}
      </select>
    </div>
  );
}
