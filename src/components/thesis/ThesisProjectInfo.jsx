import { useApp } from '../../context/AppContext';
import { THESIS_DEFAULT_TOTAL_PAGES, THESIS_PROJECT } from '../../data/constants';
import { clampTotalPages } from '../../utils/thesis';

/** Resumen del proyecto de graduación */
export default function ThesisProjectInfo() {
  const { state } = useApp();
  const total = clampTotalPages(
    state.thesis.totalPages ?? THESIS_DEFAULT_TOTAL_PAGES
  );

  return (
    <section className="widget-card border-accent-electric/20">
      <h2 className="widget-title">Proyecto — {THESIS_PROJECT.name}</h2>
      <p className="text-sm text-gray-300 leading-relaxed">{THESIS_PROJECT.stack}</p>
      <p className="text-[10px] text-gray-600 mt-2">
        Meta del documento: <span className="text-gray-400">{total} páginas</span>{' '}
        (configurable) · Bloque diario 09:00–12:00
      </p>
    </section>
  );
}
