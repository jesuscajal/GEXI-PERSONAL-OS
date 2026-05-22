import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CAR_GOAL_TOTAL } from '../../data/constants';
import {
  calcCarProgress,
  formatCurrency,
  formatMonthLabel,
  monthKey,
  projectMonthlySavings,
  savingsYearOptions,
  sortedMonthKeys,
} from '../../utils/finance';

const MONTHS = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
];

/** Objetivo auto + registro de ahorro por mes y año */
export default function CarGoal() {
  const { state, setProfessional } = useApp();
  const now = new Date();
  const [selYear, setSelYear] = useState(now.getFullYear());
  const [selMonth, setSelMonth] = useState(now.getMonth() + 1);

  const {
    initialCapital = 3_000_000,
    savingsByMonth = {},
    monthlySavingsProjection,
    salaryBoostJuly,
  } = state.professional;

  const { saved, remaining, percent, monthlyAdded } = calcCarProgress(
    initialCapital,
    savingsByMonth
  );

  const selectedKey = monthKey(selYear, selMonth);
  const selectedAmount = savingsByMonth[selectedKey] ?? '';

  const projection = useMemo(
    () =>
      projectMonthlySavings(
        monthlySavingsProjection,
        saved,
        CAR_GOAL_TOTAL,
        salaryBoostJuly
      ),
    [monthlySavingsProjection, salaryBoostJuly, saved]
  );

  const history = sortedMonthKeys(savingsByMonth);

  const setMonthAmount = (amount) => {
    const value = Math.max(0, Number(amount) || 0);
    const next = { ...savingsByMonth };
    if (value === 0) {
      delete next[selectedKey];
    } else {
      next[selectedKey] = value;
    }
    setProfessional({ savingsByMonth: next });
  };

  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <section className="widget-card">
      <h2 className="widget-title">Financiera — Objetivo Auto</h2>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-36 h-36 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              strokeWidth="10"
              style={{ stroke: '#30363d' }}
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ stroke: 'rgb(59, 130, 246)' }}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-xl font-bold text-accent-neon">
              {percent}%
            </span>
            <span className="text-[10px] text-gray-500">completado</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Costo estimado</span>
            <span className="font-mono">{formatCurrency(CAR_GOAL_TOTAL)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Capital base</span>
            <span className="font-mono text-gray-300">
              {formatCurrency(initialCapital)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">+ Ahorro registrado</span>
            <span className="font-mono text-accent-electric">
              {formatCurrency(monthlyAdded)}
            </span>
          </div>
          <div className="flex justify-between font-medium">
            <span className="text-gray-300">Total acumulado</span>
            <span className="font-mono text-accent-neon">
              {formatCurrency(saved)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Falta</span>
            <span className="font-mono text-amber-400/90">
              {formatCurrency(remaining)}
            </span>
          </div>
          <div className="progress-track mt-2">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-surface-border">
        <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-3">
          Ahorro del mes
        </p>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Año</label>
            <select
              value={selYear}
              onChange={(e) => setSelYear(Number(e.target.value))}
              className="input-field text-sm w-full"
            >
              {savingsYearOptions().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Mes</label>
            <select
              value={selMonth}
              onChange={(e) => setSelMonth(Number(e.target.value))}
              className="input-field text-sm w-full"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="text-xs text-gray-500 block mb-1">
          ¿Cuánto ahorraste en {formatMonthLabel(selectedKey)}?
        </label>
        <input
          type="number"
          min={0}
          step={1000}
          value={selectedAmount === '' ? '' : selectedAmount}
          onChange={(e) =>
            setMonthAmount(e.target.value === '' ? 0 : e.target.value)
          }
          className="input-field font-mono text-lg mb-1"
          placeholder="Ej. 150000"
        />
        <p className="text-[10px] text-gray-600 mb-4">
          Elegí mes y año, cargá el monto y queda guardado. En junio elegís Junio 2026, etc.
        </p>

        {history.length > 0 && (
          <div className="rounded-lg border border-surface-border bg-surface overflow-hidden mb-4">
            <p className="text-[10px] uppercase text-gray-500 px-3 py-2 border-b border-surface-border">
              Historial de ahorro
            </p>
            <ul className="max-h-36 overflow-y-auto divide-y divide-surface-border">
              {history.map((key) => (
                <li
                  key={key}
                  className="flex justify-between items-center px-3 py-2 text-sm hover:bg-surface-raised/50"
                >
                  <button
                    type="button"
                    onClick={() => {
                      const { year, month } = key.split('-').map(Number);
                      setSelYear(year);
                      setSelMonth(month);
                    }}
                    className="text-gray-300 hover:text-accent-electric text-left"
                  >
                    {formatMonthLabel(key)}
                  </button>
                  <span className="font-mono text-accent-neon shrink-0 ml-2">
                    {formatCurrency(savingsByMonth[key])}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-surface-border">
        <label className="text-xs text-gray-500 block mb-1">
          Proyección — ahorro mensual futuro (referencia)
        </label>
        <input
          type="number"
          min={0}
          step={10000}
          value={monthlySavingsProjection || ''}
          onChange={(e) =>
            setProfessional({
              monthlySavingsProjection: Number(e.target.value) || 0,
            })
          }
          className="input-field font-mono"
          placeholder="Ej. 500000"
        />

        <label className="flex items-center gap-2 mt-3 cursor-pointer">
          <input
            type="checkbox"
            checked={salaryBoostJuly}
            onChange={(e) =>
              setProfessional({ salaryBoostJuly: e.target.checked })
            }
            className="w-4 h-4 rounded text-accent-electric"
          />
          <span className="text-xs text-gray-400">
            Simular aumento salarial julio (+15%) en proyección
          </span>
        </label>

        <p className="text-sm text-accent-electric mt-2 font-mono">
          {projection.message}
        </p>
      </div>
    </section>
  );
}
