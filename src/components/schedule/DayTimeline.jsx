import { useEffect, useMemo, useState } from 'react';
import {
  BLOCK_COLORS,
  formatDuration,
  formatMinutes,
  mergeSleepForAgenda,
} from '../../utils/schedule';

const PX_PER_HOUR = 56;
const DAY_HEIGHT = 24 * PX_PER_HOUR;
const LEFT_GUTTER = 52;

function toPx(minutes) {
  return (minutes / 60) * PX_PER_HOUR;
}

const TYPE_STRIPE = {
  sleep: 'border-l-indigo-400',
  thesis: 'border-l-blue-500',
  work: 'border-l-amber-400',
  training: 'border-l-orange-400',
  personal: 'border-l-gray-400',
  custom: 'border-l-teal-400',
  free: 'border-l-emerald-500/50',
};

function TimelineBlock({ seg, toPx: toPxFn = toPx, leftGutter = LEFT_GUTTER }) {
  const duration = seg.end - seg.start;
  const top = toPxFn(seg.start);
  const height = Math.max(toPxFn(duration), seg.type === 'free' ? 20 : 32);
  const isFree = seg.type === 'free';
  const compact = height < 44;
  const tiny = height < 28;

  if (isFree) {
    return (
      <div
        className="absolute right-2 rounded-md border border-dashed time-free-striped pointer-events-none"
        style={{ top, height, left: leftGutter }}
        aria-hidden
      />
    );
  }

  const stripe = TYPE_STRIPE[seg.type] ?? TYPE_STRIPE.custom;
  const bg = BLOCK_COLORS[seg.type] ?? BLOCK_COLORS.custom;

  return (
    <div
      className={`absolute right-2 rounded-lg border border-l-4 shadow-md overflow-hidden
        transition-all duration-300 ease-out ${stripe} ${bg}
        hover:brightness-110 hover:z-20 z-10`}
      style={{ top, height, left: leftGutter, minHeight: 32 }}
      title={`${seg.label} · ${formatMinutes(seg.start)} – ${formatMinutes(seg.end)}`}
    >
      <div className={`h-full flex ${compact ? 'items-center px-2' : 'flex-col justify-center px-2.5 py-1'}`}>
        {tiny ? (
          <span className="text-[10px] font-semibold truncate">{seg.label}</span>
        ) : (
          <>
            <span className={`font-semibold truncate ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {seg.label}
            </span>
            {!compact && (
              <span className="text-[10px] font-mono opacity-75 mt-0.5">
                {formatMinutes(seg.start)} – {formatMinutes(seg.end)} ·{' '}
                {formatDuration(duration)}
              </span>
            )}
            {compact && !tiny && (
              <span className="text-[9px] font-mono opacity-70 ml-2 shrink-0">
                {formatDuration(duration)}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AgendaList({ activities }) {
  if (!activities.length) {
    return (
      <p className="text-xs text-gray-500 p-3">Sin actividades para hoy.</p>
    );
  }

  return (
    <ol className="space-y-1.5">
      {activities.map((seg) => {
        const isSleep = seg.type === 'sleep';
        const duration =
          seg.durationMinutes ?? Math.max(0, seg.end - seg.start);
        const isTraining = seg.type === 'training';
        const timeLabel =
          isSleep && seg.timeRange
            ? seg.timeRange
            : `${formatMinutes(seg.start)} – ${formatMinutes(seg.end)}`;

        return (
          <li
            key={`${seg.id}-${seg.start}`}
            className={`flex gap-2 p-2 rounded-lg border text-xs transition-colors duration-300 ${
              isSleep
                ? 'border-indigo-500/40 bg-indigo-950/30'
                : isTraining
                  ? 'border-orange-500/40 bg-orange-500/10'
                  : 'border-surface-border bg-surface'
            }`}
          >
            <span
              className={`font-mono shrink-0 text-[10px] sm:text-xs ${
                isSleep ? 'text-indigo-300/90 w-[5.5rem] sm:w-[6.5rem]' : 'text-gray-500 w-[72px] sm:w-[90px]'
              }`}
            >
              {timeLabel}
            </span>
            <span
              className={`flex-1 font-medium ${
                isSleep
                  ? 'text-indigo-100'
                  : isTraining
                    ? 'text-orange-300'
                    : 'text-gray-200'
              }`}
            >
              {seg.label}
              {isSleep && seg.sleepParts > 1 && (
                <span className="block text-[9px] font-normal text-indigo-300/70 mt-0.5">
                  Noche + madrugada
                </span>
              )}
            </span>
            <span className="font-mono text-gray-500 shrink-0">
              {formatDuration(duration)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function useMobileCompact() {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setCompact(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return compact;
}

export default function DayTimeline({ timeline }) {
  const mobileCompact = useMobileCompact();
  const pxPerHour = mobileCompact ? 42 : PX_PER_HOUR;
  const dayHeight = 24 * pxPerHour;
  const leftGutter = mobileCompact ? 40 : LEFT_GUTTER;

  const { activities, freeSlots } = useMemo(() => {
    const acts = mergeSleepForAgenda(timeline.filter((s) => s.type !== 'free'));
    const free = timeline.filter((s) => s.type === 'free');
    return { activities: acts, freeSlots: free };
  }, [timeline]);

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const toPxLocal = (minutes) => (minutes / 60) * pxPerHour;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-2 sm:gap-4">
      {!mobileCompact && (
        <div
          className="schedule-timeline-visual relative rounded-lg sm:rounded-xl border border-surface-border bg-[#0a0e14] overflow-hidden hidden sm:block"
          style={{ height: dayHeight }}
        >
          {hours.map((h) => (
            <div
              key={h}
              className="absolute left-0 right-0 border-t border-surface-border/40"
              style={{ top: h * pxPerHour }}
            >
              <span className="absolute left-0 w-[50px] text-[11px] font-mono text-gray-500 -translate-y-1/2 pl-2 bg-[#0a0e14]">
                {String(h).padStart(2, '0')}:00
              </span>
            </div>
          ))}

          {freeSlots.map((seg) => (
            <TimelineBlock key={seg.id} seg={seg} toPx={toPxLocal} leftGutter={leftGutter} />
          ))}

          {activities.map((seg) => (
            <TimelineBlock
              key={`${seg.id}-${seg.start}-${seg.end}`}
              seg={seg}
              toPx={toPxLocal}
              leftGutter={leftGutter}
            />
          ))}
        </div>
      )}

      <div
        className={`rounded-lg sm:rounded-xl border border-surface-border bg-surface-raised p-2 sm:p-3 overflow-y-auto ${
          mobileCompact ? 'max-h-none' : 'max-h-[600px]'
        }`}
      >
        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-1.5 sm:mb-2 sticky top-0 bg-surface-raised pb-1 sm:pb-2">
          Agenda del día
        </p>
        <AgendaList activities={activities} />
        {!mobileCompact && (
          <p className="text-[10px] text-gray-600 mt-3 pt-2 border-t border-surface-border hidden sm:block">
            Al cambiar un horario, la barra y esta lista se actualizan al instante.
          </p>
        )}
      </div>
    </div>
  );
}
