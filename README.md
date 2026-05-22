# GEXI Personal OS 2026

Dashboard SPA de rendimiento personal (Mayo–Julio 2026): tesis, recomposición física y metas profesionales/financieras.

## Requisitos

- Node.js 18+

## Instalación y uso

```bash
npm install
npm run dev
```

Abrir la URL que muestra Vite (por defecto `http://localhost:5173`).

```bash
npm run build
npm run preview
```

### Actualizar datos precargados (deploy)

Con la app abierta en el navegador (`npm run dev`), exportá tu `localStorage` al repo:

```bash
npm run export-state
git add src/data/preloadedState.json
git commit -m "Actualizar estado precargado"
git push
```

En Render, al **primer acceso desde el celular** (sin datos guardados aún), se cargan esos datos. Después, los cambios se guardan en el navegador del teléfono.

## Arquitectura

| Ruta | Rol |
|------|-----|
| `src/context/AppContext.jsx` | Estado global + reducer |
| `src/utils/storage.js` | Persistencia `localStorage` (punto de swap a Firebase) |
| `src/data/preloadedState.json` | Estado inicial en Render (primera visita sin datos locales) |
| `src/data/constants.js` | Fechas, metas, rutina, defaults |
| `src/components/thesis/` | Widgets A, B, C |
| `src/components/physical/` | Widgets D–G |
| `src/components/professional/` | Widgets H, I |

## Datos cargados (mayo 2026)

- Misión: **22 may → 22 jul 2026** (60 días)
- Tesis: Sistema Gexi · meta de páginas editable (default 110) · hitos proporcionales
- Horarios: 09:00–12:00 tesis · 14:00–17:00 consultoría
- Físico: 65 kg · 1.62 m · rutina Lun–Vie según plan
- Auto: $3M / $9M (33.3%)

Editar `src/data/constants.js` para ajustar fechas o metas.
