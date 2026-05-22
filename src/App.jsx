import Header from './components/Header';
import ThesisProjectInfo from './components/thesis/ThesisProjectInfo';
import ThesisProgress from './components/thesis/ThesisProgress';
import WritingTimer from './components/thesis/WritingTimer';
import WritingHook from './components/thesis/WritingHook';
import RoutineCalendar from './components/physical/RoutineCalendar';
import BodyMetrics from './components/physical/BodyMetrics';
import HabitToggles from './components/physical/HabitToggles';
import ProgressPhotos from './components/physical/ProgressPhotos';
import RealEstateStatus from './components/professional/RealEstateStatus';
import CarGoal from './components/professional/CarGoal';
import DailySchedule from './components/schedule/DailySchedule';
import MissionColumn from './components/ui/MissionColumn';
import SectionNav from './components/SectionNav';
import DailyNotes from './components/notes/DailyNotes';

/**
 * Orden del día: Tesis (mañana) → Inmobiliaria (tarde) → Entrenamiento (noche) → Finanzas
 */
export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="sticky top-0 z-30 border-b border-surface-border bg-surface-raised/90 backdrop-blur-md print:static">
        <Header />
        <SectionNav />
      </div>

      <main className="flex-1 max-w-[1800px] mx-auto w-full px-2 py-3 sm:px-4 sm:py-6 md:py-8">
        <div id="sec-horario" className="scroll-mt-sticky">
          <DailySchedule />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5 md:gap-6 mt-3 sm:mt-6">
          <MissionColumn
            id="sec-tesis"
            step={1}
            title="Tesis — Sistema Gexi"
            schedule="09:00 – 12:00"
          >
            <ThesisProjectInfo />
            <ThesisProgress />
            <WritingTimer />
            <WritingHook />
          </MissionColumn>

          <MissionColumn
            id="sec-inmobiliaria"
            step={2}
            title="Inmobiliaria"
            schedule="14:00 – 17:00"
          >
            <RealEstateStatus />
          </MissionColumn>

          <MissionColumn
            id="sec-entrenamiento"
            step={3}
            title="Entrenamiento"
            schedule="18:00 – 19:30 (días de rutina)"
          >
            <RoutineCalendar />
            <BodyMetrics />
            <HabitToggles />
            <ProgressPhotos />
          </MissionColumn>

          <MissionColumn
            id="sec-financiera"
            step={4}
            title="Financiera"
            schedule="Meta auto · ahorro mensual"
          >
            <CarGoal />
          </MissionColumn>
        </div>

        <div id="sec-notas" className="scroll-mt-sticky mt-3 sm:mt-6">
          <DailyNotes />
        </div>

        <footer className="mt-6 sm:mt-10 text-center text-[10px] text-gray-600 pb-4 sm:pb-6">
          GEXI Personal OS · 22 may – 22 jul 2026 ·{' '}
          <code className="text-gray-500">gexi-personal-os-v2</code>
        </footer>
      </main>
    </div>
  );
}
