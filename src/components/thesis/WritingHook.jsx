import { useApp } from '../../context/AppContext';

/** Widget C — Gancho de escritura para la sesión siguiente */
export default function WritingHook() {
  const { state, setThesis } = useApp();

  return (
    <section className="widget-card">
      <h2 className="widget-title">Gancho de Escritura</h2>
      <p className="text-xs text-gray-500 mb-2">
        Dejá la oración incompleta o la idea clave para retomar mañana.
      </p>
      <textarea
        className="input-field min-h-[120px] resize-y font-serif text-gray-200 leading-relaxed"
        placeholder="Ej.: El marco teórico del Capítulo III requiere que..."
        value={state.thesis.writingHook}
        onChange={(e) => setThesis({ writingHook: e.target.value })}
      />
      <p className="text-[10px] text-gray-600 mt-2 text-right">
        {state.thesis.writingHook.length} caracteres · guardado automático
      </p>
    </section>
  );
}
