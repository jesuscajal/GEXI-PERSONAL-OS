import { useApp } from '../../context/AppContext';
import {
  BASE_HEIGHT_M,
  BASE_WEIGHT_KG,
  PHYSICAL_EQUIPMENT,
} from '../../data/constants';
import WeightChart from '../ui/WeightChart';

function MetricCard({ label, value, unit, onChange, step = '0.1', hint }) {
  return (
    <div className="metric-card">
      <p className="metric-card-label">{label}</p>
      {hint && <p className="text-[10px] text-gray-600 mb-1.5 leading-snug">{hint}</p>}
      <div className="flex items-center gap-2 min-w-0">
        <input
          type="number"
          value={value ?? ''}
          placeholder="—"
          step={step}
          onChange={(e) =>
            onChange(e.target.value === '' ? null : Number(e.target.value))
          }
          className="metric-card-input"
          aria-label={label}
        />
        {unit && (
          <span className="text-sm text-gray-500 shrink-0 font-medium">{unit}</span>
        )}
      </div>
    </div>
  );
}

/** Widget E — Peso, estatura, dominadas + gráfico */
export default function BodyMetrics() {
  const { state, setPhysical } = useApp();
  const { weightKg, heightM, muscleMassKg, maxPullups, weightHistory } =
    state.physical;

  const logWeightToday = () => {
    const today = new Date().toLocaleDateString('en-CA');
    const filtered = weightHistory.filter((e) => e.date !== today);
    setPhysical({
      weightHistory: [...filtered, { date: today, value: weightKg }],
    });
  };

  return (
    <section className="widget-card overflow-visible">
      <h2 className="widget-title">Métricas — Recomposición</h2>

      <p className="text-xs text-gray-500 mb-3">
        Base: {BASE_WEIGHT_KG} kg · {BASE_HEIGHT_M} m
      </p>

      <div className="metrics-grid mb-4">
        <MetricCard
          label="Peso actual"
          value={weightKg}
          unit="kg"
          onChange={(v) => setPhysical({ weightKg: v ?? BASE_WEIGHT_KG })}
        />
        <MetricCard
          label="Estatura"
          value={heightM}
          unit="m"
          step="0.01"
          onChange={(v) => setPhysical({ heightM: v ?? BASE_HEIGHT_M })}
        />
        <MetricCard
          label="Masa muscular"
          value={muscleMassKg}
          unit="kg"
          hint="Opcional"
          onChange={(v) => setPhysical({ muscleMassKg: v })}
        />
        <MetricCard
          label="Dominadas (máx.)"
          value={maxPullups}
          unit="reps"
          step="1"
          hint="Opcional"
          onChange={(v) => setPhysical({ maxPullups: v })}
        />
      </div>

      <div className="mb-4 p-3 rounded-lg bg-surface border border-surface-border">
        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">
          Equipamiento
        </p>
        <ul className="text-sm text-gray-300 space-y-1">
          {PHYSICAL_EQUIPMENT.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="text-accent-neon shrink-0">·</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg bg-surface border border-surface-border p-3">
        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">
          Evolución de peso
        </p>
        <WeightChart history={weightHistory} />
      </div>

      <button
        type="button"
        className="btn-secondary w-full mt-3 text-sm"
        onClick={logWeightToday}
      >
        Registrar peso de hoy en gráfico
      </button>
    </section>
  );
}
