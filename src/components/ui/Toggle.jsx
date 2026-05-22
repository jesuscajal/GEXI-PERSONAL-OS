export default function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer group">
      <div>
        <span className="text-sm text-gray-200 block">{label}</span>
        {description && (
          <span className="text-xs text-gray-500">{description}</span>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-accent-neon/40' : 'bg-surface border border-surface-border'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform shadow ${
            checked
              ? 'translate-x-6 bg-accent-neon shadow-glow-green'
              : 'bg-gray-500'
          }`}
        />
      </button>
    </label>
  );
}
