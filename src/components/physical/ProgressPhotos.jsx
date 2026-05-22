import { useApp } from '../../context/AppContext';

function PhotoSlot({ label, period, image, onFile }) {
  return (
    <div
      className="flex-1 min-h-[140px] border-2 border-dashed border-surface-border rounded-lg p-3 flex flex-col items-center justify-center relative overflow-hidden hover:border-accent-electric/40 transition"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file?.type.startsWith('image/')) onFile(file);
      }}
    >
      {image ? (
        <img src={image} alt={label} className="absolute inset-0 w-full h-full object-cover opacity-90" />
      ) : (
        <>
          <span className="text-2xl text-gray-600 mb-1">📷</span>
          <span className="text-xs font-medium text-gray-400">{label}</span>
          <span className="text-[10px] text-gray-600">{period}</span>
        </>
      )}
      <input
        type="file"
        accept="image/*"
        className="absolute inset-0 opacity-0 cursor-pointer"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
      />
    </div>
  );
}

/** Widget G — Fotos antes / después (localStorage como base64) */
export default function ProgressPhotos() {
  const { state, setPhysical } = useApp();

  const readFile = (slot, file) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPhysical({
        photos: { ...state.physical.photos, [slot]: reader.result },
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <section className="widget-card">
      <h2 className="widget-title">Fotos de progreso</h2>
      <div className="flex gap-3">
        <PhotoSlot
          label="Antes"
          period="Mayo 2026"
          image={state.physical.photos.before}
          onFile={(f) => readFile('before', f)}
        />
        <PhotoSlot
          label="Después"
          period="Jun–Jul 2026"
          image={state.physical.photos.after}
          onFile={(f) => readFile('after', f)}
        />
      </div>
      <p className="text-[10px] text-gray-600 mt-2 text-center">
        Arrastrá o hacé clic para cargar · persistido localmente
      </p>
    </section>
  );
}
