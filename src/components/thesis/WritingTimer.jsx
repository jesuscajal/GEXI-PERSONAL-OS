import { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatTimer } from '../../utils/thesis';

const SESSION_SECONDS = 3 * 60 * 60;

/** Widget B — Bloque de redacción diario (3 h) */
export default function WritingTimer() {
  const { state, setThesis, tickWritingTimer } = useApp();
  const { writingSecondsLeft, timerRunning } = state.thesis;

  useEffect(() => {
    if (!timerRunning || writingSecondsLeft <= 0) return;
    const id = setInterval(tickWritingTimer, 1000);
    return () => clearInterval(id);
  }, [timerRunning, writingSecondsLeft, tickWritingTimer]);

  const toggle = () => {
    if (writingSecondsLeft <= 0) return;
    setThesis({ timerRunning: !timerRunning });
  };

  const reset = () => {
    setThesis({ writingSecondsLeft: SESSION_SECONDS, timerRunning: false });
  };

  const pct = Math.round((writingSecondsLeft / SESSION_SECONDS) * 100);
  const done = writingSecondsLeft === 0;

  return (
    <section className="widget-card">
      <h2 className="widget-title">Bloque de Redacción Diario</h2>

      <div className="flex flex-col items-center py-4">
        <div
          className="relative w-40 h-40 rounded-full flex items-center justify-center border-2 border-accent-electric/30"
          style={{
            background: `conic-gradient(
              rgb(34, 197, 94) ${pct * 3.6}deg,
              rgb(22, 27, 34) ${pct * 3.6}deg
            )`,
          }}
        >
          <div className="absolute inset-2 rounded-full bg-surface-raised flex flex-col items-center justify-center">
            <span
              className={`font-mono text-2xl font-bold ${
                done ? 'text-accent-neon' : 'text-accent-electric'
              }`}
            >
              {formatTimer(writingSecondsLeft)}
            </span>
            <span className="text-[10px] text-gray-500 mt-1">objetivo diario 03:00:00</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 justify-center">
        <button
          type="button"
          className="btn-primary"
          onClick={toggle}
          disabled={done}
        >
          {timerRunning ? 'Pausar' : done ? 'Completado' : 'Iniciar'}
        </button>
        <button type="button" className="btn-secondary" onClick={reset}>
          Reiniciar
        </button>
      </div>
    </section>
  );
}
