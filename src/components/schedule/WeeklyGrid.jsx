import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { WEEKLY_ROUTINE } from '../../data/constants';
import {
  buildWeekGrid,
  CELL_STYLES,
  WEEK_DAYS,
} from '../../utils/weeklySchedule';

export default function WeeklyGrid() {
  const { state, setSchedule } = useApp();
  const schedule = state.schedule;
  const gridNotes = schedule.gridNotes ?? {};

  const week = useMemo(() => buildWeekGrid(schedule), [schedule]);

  const setCellNote = (noteKey, text) => {
    const next = { ...gridNotes };
    if (!text.trim()) delete next[noteKey];
    else next[noteKey] = text;
    setSchedule({ gridNotes: next });
  };

  return (
    <div className="weekly-grid-wrap overflow-x-auto scrollbar-none rounded-lg sm:rounded-xl border border-surface-border bg-surface -mx-0.5 sm:mx-0">
      <table className="w-full min-w-[520px] sm:min-w-[640px] md:min-w-[720px] border-collapse text-[10px] sm:text-xs">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-surface-raised border-b border-r border-surface-border px-1 sm:px-2 py-1 sm:py-2 text-[9px] uppercase tracking-wider text-gray-500 w-9 sm:w-14">
              <span className="hidden sm:inline">Horas</span>
              <span className="sm:hidden">H</span>
            </th>
            {WEEK_DAYS.map((d) => (
              <th
                key={d.key}
                className={`border-b border-surface-border px-0.5 sm:px-1 py-1 sm:py-2 text-center min-w-[2.5rem] sm:min-w-0 ${
                  d.weekend
                    ? 'bg-violet-950/25 border-violet-500/20'
                    : 'bg-accent-electric/15'
                }`}
              >
                <span className="block text-[9px] sm:text-xs font-bold text-accent-electric uppercase">
                  <span className="sm:hidden">{d.short}</span>
                  <span className="hidden sm:inline">{d.label}</span>
                </span>
                <span className="block text-[8px] text-gray-500 font-normal mt-0.5 hidden md:block truncate max-w-[4.5rem] mx-auto">
                  {WEEKLY_ROUTINE[d.dayIndex]?.title}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {week[0].hours.map((_, rowIdx) => {
            const hour = week[0].hours[rowIdx].hour;
            const timeLabel = week[0].hours[rowIdx].timeLabel;
            return (
              <tr key={hour} className="border-b border-surface-border/60 last:border-0">
                <td className="sticky left-0 z-10 bg-amber-950/30 border-r border-surface-border px-1 sm:px-2 py-0.5 sm:py-1.5 text-center font-mono font-semibold text-amber-200/90 text-[9px] sm:text-[11px]">
                  {timeLabel.replace(':00', '')}
                </td>
                {week.map((day) => {
                  const cell = day.hours[rowIdx];
                  const style = CELL_STYLES[cell.type] ?? CELL_STYLES.free;
                  const note = gridNotes[cell.noteKey] ?? '';
                  const isFree = cell.type === 'free';
                  const showLabel = cell.isStart && cell.label;

                  return (
                    <td key={cell.noteKey} className="p-px sm:p-0.5 align-top h-[34px] sm:h-[44px] md:h-[52px]">
                      <div
                        className={`h-full min-h-[30px] sm:min-h-[40px] md:min-h-[48px] rounded-sm sm:rounded-md border px-0.5 sm:px-1 py-0 flex flex-col ${style.bg} ${style.border}`}
                        title={
                          cell.fullLabel
                            ? `${cell.fullLabel} · ${cell.timeRange}`
                            : 'Tiempo libre — podés anotar'
                        }
                      >
                        {showLabel && (
                          <span
                            className={`text-[8px] sm:text-[10px] font-semibold leading-none sm:leading-tight line-clamp-2 ${style.text}`}
                          >
                            {cell.label}
                          </span>
                        )}
                        {!showLabel && !isFree && (
                          <span className={`text-[8px] opacity-40 ${style.text}`}>···</span>
                        )}
                        {isFree ? (
                          <input
                            type="text"
                            value={note}
                            onChange={(e) => setCellNote(cell.noteKey, e.target.value)}
                            placeholder="·"
                            className="w-full mt-auto bg-transparent text-[9px] sm:text-[10px] text-accent-neon/70 placeholder:text-accent-neon/30 focus:outline-none focus:text-accent-neon"
                          />
                        ) : (
                          note && (
                            <span className="text-[9px] text-gray-400 truncate mt-auto">
                              {note}
                            </span>
                          )
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
