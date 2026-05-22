import { useApp } from '../../context/AppContext';
import { NUTRITION_PROTEIN_TARGET_G } from '../../data/constants';
import Toggle from '../ui/Toggle';

/** Widget F — Proteína y déficit calórico */
export default function HabitToggles() {
  const { state, setPhysical } = useApp();

  return (
    <section className="widget-card">
      <h2 className="widget-title">Hábitos del día</h2>
      <div className="space-y-4">
        <Toggle
          label={`Proteína > ${NUTRITION_PROTEIN_TARGET_G} g`}
          description="Meta nutricional diaria de recomposición"
          checked={state.physical.proteinGoal}
          onChange={(v) => setPhysical({ proteinGoal: v })}
        />
        <Toggle
          label="Déficit calórico"
          description="Déficit controlado activo hoy"
          checked={state.physical.caloricDeficit}
          onChange={(v) => setPhysical({ caloricDeficit: v })}
        />
      </div>
    </section>
  );
}
