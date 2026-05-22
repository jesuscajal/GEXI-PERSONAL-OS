export default function ProgressBar({ percent, label, sublabel }) {
  return (
    <div>
      {(label || sublabel) && (
        <div className="flex justify-between text-xs mb-1.5">
          {label && <span className="text-gray-300">{label}</span>}
          {sublabel && <span className="text-accent-neon font-mono">{sublabel}</span>}
        </div>
      )}
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
    </div>
  );
}
