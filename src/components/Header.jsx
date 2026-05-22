import {
  BLOCKED_SCHEDULE,
  DEADLINES,
  MISSION_DAYS,
  MISSION_START,
} from '../data/constants';
import { daysSince, daysUntil } from '../utils/thesis';

function StatChip({ label, value, highlight }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded border text-[10px] sm:text-xs whitespace-nowrap ${
        highlight
          ? 'border-accent-neon/40 bg-accent-neon/10'
          : 'border-surface-border bg-surface'
      }`}
    >
      <span className="text-[10px] uppercase text-gray-500">{label}</span>
      <span
        className={`font-mono font-semibold tabular-nums ${
          highlight ? 'text-accent-neon' : 'text-accent-electric'
        }`}
      >
        {value}
      </span>
    </span>
  );
}

export default function Header() {
  const todayShort = new Date().toLocaleDateString('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const missionDay = daysSince(MISSION_START);
  const toMeta = daysUntil(DEADLINES.mission);

  return (
    <header className="bg-surface-raised/80">
      <div className="max-w-[1800px] mx-auto px-2 sm:px-4 py-1.5 sm:py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-x-1.5 gap-y-0 min-w-0">
              <h1 className="text-sm sm:text-lg font-bold tracking-tight truncate">
                <span className="text-accent-electric">GEXI</span>
                <span className="text-gray-500 font-normal text-xs sm:text-sm ml-1 hidden sm:inline">
                  OS
                </span>
              </h1>
              <span className="text-[10px] sm:text-[11px] text-gray-600 capitalize shrink-0">
                {todayShort}
              </span>
            </div>
            <p className="text-[9px] text-gray-600 mt-0.5 hidden md:block">
              22 may – 22 jul 2026 · misión {MISSION_DAYS} días
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <StatChip
              label="Día"
              value={`${Math.min(missionDay, MISSION_DAYS)}/${MISSION_DAYS}`}
              highlight
            />
            <StatChip label="Tesis" value={`${toMeta}d`} />
            <StatChip label="Renov." value={`${toMeta}d`} />
          </div>
        </div>

        <div className="hidden sm:flex flex-wrap gap-1 mt-1.5 text-[10px]">
          <span className="px-1.5 py-0.5 rounded bg-accent-electric/10 text-accent-electric border border-accent-electric/25">
            {BLOCKED_SCHEDULE.thesis.hours} Tesis
          </span>
          <span className="px-1.5 py-0.5 rounded bg-surface border border-surface-border text-gray-400">
            {BLOCKED_SCHEDULE.consultancy.hours} Trabajo
          </span>
        </div>
      </div>
    </header>
  );
}
