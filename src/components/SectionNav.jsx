import { useEffect, useState } from 'react';

const SECTIONS = [
  { id: 'sec-horario', label: 'Horario', icon: '⏱', stripe: 'bg-gray-500', ring: 'ring-gray-400' },
  { id: 'sec-tesis', label: 'Tesis', icon: '1', stripe: 'bg-blue-500', ring: 'ring-blue-400' },
  { id: 'sec-inmobiliaria', label: 'Trabajo', icon: '2', stripe: 'bg-amber-500', ring: 'ring-amber-400' },
  { id: 'sec-entrenamiento', label: 'Entreno', icon: '3', stripe: 'bg-orange-500', ring: 'ring-orange-400' },
  { id: 'sec-financiera', label: 'Finanzas', icon: '4', stripe: 'bg-emerald-500', ring: 'ring-emerald-400' },
  { id: 'sec-notas', label: 'Notas', icon: '5', stripe: 'bg-violet-500', ring: 'ring-violet-400' },
];

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function SectionNav() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: [0, 0.1, 0.3] }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      className="border-t border-surface-border bg-[#0d1117]/98 backdrop-blur print:hidden"
      aria-label="Ir a sección"
    >
      <div className="max-w-[1800px] mx-auto px-2 sm:px-4 py-1">
        <div className="overflow-x-auto scrollbar-none -mx-0.5 px-0.5">
          <div className="flex flex-nowrap gap-0.5 sm:gap-1 min-w-max sm:min-w-0 sm:flex-wrap">
            {SECTIONS.map(({ id, label, icon, stripe, ring }) => {
              const isActive = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className={`inline-flex items-center gap-1 pl-0.5 pr-2 sm:pl-1 sm:pr-2.5 py-0.5 sm:py-1 rounded-md border text-[10px] sm:text-xs font-medium transition-colors shrink-0 ${
                    isActive
                      ? `bg-surface-raised ${ring} ring-1 text-gray-100`
                      : 'bg-transparent border-transparent text-gray-500 hover:bg-surface hover:text-gray-300'
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded text-[9px] sm:text-[10px] font-bold shrink-0 ${
                      isActive ? `${stripe} text-white` : 'bg-surface-raised text-gray-500'
                    }`}
                  >
                    {icon}
                  </span>
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
