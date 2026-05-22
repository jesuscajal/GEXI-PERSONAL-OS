import { createContext, useContext, useEffect, useReducer } from 'react';
import { loadState, saveState } from '../utils/storage';

const AppContext = createContext(null);

function reducer(state, action) {
  switch (action.type) {
    case 'SET_THESIS':
      return { ...state, thesis: { ...state.thesis, ...action.payload } };
    case 'TICK_WRITING_TIMER':
      return {
        ...state,
        thesis: {
          ...state.thesis,
          writingSecondsLeft: Math.max(0, state.thesis.writingSecondsLeft - 1),
          timerRunning:
            state.thesis.writingSecondsLeft > 1
              ? state.thesis.timerRunning
              : false,
        },
      };
    case 'SET_PHYSICAL':
      return { ...state, physical: { ...state.physical, ...action.payload } };
    case 'SET_PROFESSIONAL':
      return {
        ...state,
        professional: { ...state.professional, ...action.payload },
      };
    case 'SET_SCHEDULE':
      return { ...state, schedule: { ...state.schedule, ...action.payload } };
    case 'SET_NOTES':
      return { ...state, notes: { ...state.notes, ...action.payload } };
    case 'REPLACE':
      return action.payload;
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const value = {
    state,
    setThesis: (payload) => dispatch({ type: 'SET_THESIS', payload }),
    tickWritingTimer: () => dispatch({ type: 'TICK_WRITING_TIMER' }),
    setPhysical: (payload) => dispatch({ type: 'SET_PHYSICAL', payload }),
    setProfessional: (payload) =>
      dispatch({ type: 'SET_PROFESSIONAL', payload }),
    setSchedule: (payload) => dispatch({ type: 'SET_SCHEDULE', payload }),
    setNotes: (payload) => dispatch({ type: 'SET_NOTES', payload }),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
