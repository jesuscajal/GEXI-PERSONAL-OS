/** Gráfico de líneas SVG — proporción fija, legible en columnas estrechas */
export default function WeightChart({ history = [] }) {
  if (history.length < 1) {
    return (
      <p className="text-sm text-gray-500 py-6 text-center">
        Sin registros aún — usá el botón de abajo
      </p>
    );
  }

  const values = history.map((h) => h.value);
  const min = Math.min(...values) - 1;
  const max = Math.max(...values) + 1;
  const range = max - min || 1;
  const w = 320;
  const h = 120;
  const padX = 12;
  const padY = 14;

  const points = history.map((entry, i) => {
    const x =
      padX + (i / Math.max(1, history.length - 1)) * (w - padX * 2);
    const y = padY + (1 - (entry.value - min) / range) * (h - padY * 2);
    return { x, y, value: entry.value, date: entry.date };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const last = points[points.length - 1];
  const gradId = 'weightGrad';

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-gray-500 mb-2 font-mono">
        <span>{min.toFixed(1)} kg</span>
        <span className="text-accent-neon">{max.toFixed(1)} kg</span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full text-accent-electric"
        style={{ height: '120px', maxHeight: '140px' }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Gráfico de evolución de peso"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((t) => {
          const y = padY + t * (h - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={w - padX}
              y2={y}
              stroke="#30363d"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        {points.length > 1 && (
          <polygon
            fill={`url(#${gradId})`}
            points={`${points[0].x},${h - padY} ${polyline} ${points[points.length - 1].x},${h - padY}`}
          />
        )}

        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />

        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#0d1117" stroke="#22c55e" strokeWidth="2" />
            {history.length <= 5 && (
              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                fill="#9ca3af"
                fontSize="9"
                fontFamily="ui-monospace, monospace"
              >
                {p.value}
              </text>
            )}
          </g>
        ))}
      </svg>

      <p className="text-sm text-gray-400 mt-2 text-center font-mono">
        Último: <span className="text-accent-neon">{last.value} kg</span>
        {' · '}
        {last.date}
      </p>
    </div>
  );
}
