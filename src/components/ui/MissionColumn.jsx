/** Encabezado de columna por eje de misión (orden del día) */
export default function MissionColumn({ id, step, title, schedule, children }) {
  return (
    <div id={id} className="flex flex-col gap-2.5 sm:gap-5 md:gap-6 min-w-0 scroll-mt-sticky">
      <div className="pb-2 sm:pb-3 border-b border-surface-border">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-accent-electric/20 text-accent-electric text-[10px] sm:text-xs font-bold shrink-0">
            {step}
          </span>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-semibold text-gray-100 uppercase tracking-wide truncate">
              {title}
            </h2>
            {schedule && (
              <p className="text-[10px] sm:text-[11px] text-gray-500 font-mono truncate">
                {schedule}
              </p>
            )}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
