import { useAppStore } from '../../store';
//import { formatDaypart } from '../../utils/formatters';

export function TopBar() {
  const { activeProfile, moodOverride } = useAppStore();

  return (
    <header className="flex justify-between items-center px-8 py-4 bg-gray-900/80">
      <h1 className="text-white text-2xl font-bold">Sintonia</h1>
      <div className="flex items-center gap-4 text-sm text-gray-300">
        {activeProfile && <span>👤 {activeProfile.name}</span>}
        {moodOverride && <span>🎭 {moodOverride}</span>}
      </div>
    </header>
  );
}