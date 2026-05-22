/**
 * Estado inicial empaquetado con el deploy (Render / GitHub).
 * Actualizar: npm run export-state (con la app abierta en localhost).
 */
import seed from './preloadedState.json';

/** Incrementar al cambiar preloadedState.json para forzar re-semilla en visitas sin datos locales */
export const PRELOAD_VERSION = 1;

export const PRELOADED_STATE = seed;
