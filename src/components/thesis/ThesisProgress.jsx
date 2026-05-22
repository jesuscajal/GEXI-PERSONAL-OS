import { useApp } from '../../context/AppContext';
import {
  THESIS_DEFAULT_TOTAL_PAGES,
  THESIS_MAX_TOTAL_PAGES,
  THESIS_MIN_TOTAL_PAGES,
} from '../../data/constants';
import { calcThesisProgress, clampTotalPages } from '../../utils/thesis';
import ProgressBar from '../ui/ProgressBar';

/** Widget A — Progreso por página + meta total editable */
export default function ThesisProgress() {
  const { state, setThesis } = useApp();
  const totalPages = clampTotalPages(
    state.thesis.totalPages ?? THESIS_DEFAULT_TOTAL_PAGES
  );

  const { currentPage, totalPercent, milestones } = calcThesisProgress(
    state.thesis.currentPage,
    totalPages
  );

  const setTotalPages = (raw) => {
    const next = clampTotalPages(raw);
    setThesis({
      totalPages: next,
      currentPage: Math.min(state.thesis.currentPage ?? 0, next),
    });
  };

  const setCurrentPage = (raw) => {
    setThesis({
      currentPage: Math.min(totalPages, Math.max(0, Number(raw) || 0)),
    });
  };

  return (
    <section className="widget-card">
      <h2 className="widget-title">Tesis — Estado General</h2>

      <p className="text-xs text-gray-500 mb-3">
        La meta de páginas es flexible (110, 131 u otra). Los hitos se ajustan solos.
      </p>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Meta total (págs.)</label>
          <input
            type="number"
            min={THESIS_MIN_TOTAL_PAGES}
            max={THESIS_MAX_TOTAL_PAGES}
            value={totalPages}
            onChange={(e) => setTotalPages(e.target.value)}
            className="input-field font-mono"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Página actual</label>
          <input
            type="number"
            min={0}
            max={totalPages}
            value={currentPage}
            onChange={(e) => setCurrentPage(e.target.value)}
            className="input-field font-mono text-lg"
          />
        </div>
      </div>

      <div className="flex justify-end mb-2">
        <span className="font-mono text-2xl font-bold text-accent-neon">{totalPercent}%</span>
      </div>

      <ProgressBar
        percent={totalPercent}
        label="Documento base"
        sublabel={`${currentPage} / ${totalPages} págs.`}
      />

      <div className="mt-4 space-y-3">
        <p className="text-[10px] uppercase text-gray-500">Hitos de progreso</p>
        {milestones.map((m) => (
          <div key={m.id}>
            <div className="flex justify-between items-start gap-2 mb-1">
              <span className="text-xs text-gray-400 leading-snug">
                {m.label}{' '}
                <span className="text-gray-600 block sm:inline">({m.pagesLabel})</span>
              </span>
              <span
                className={`text-[10px] font-mono uppercase shrink-0 ${
                  m.status === 'completo'
                    ? 'text-accent-neon'
                    : m.status === 'en curso'
                      ? 'text-accent-electric'
                      : 'text-gray-600'
                }`}
              >
                {m.status}
              </span>
            </div>
            <ProgressBar percent={m.percent} />
          </div>
        ))}
      </div>
    </section>
  );
}
