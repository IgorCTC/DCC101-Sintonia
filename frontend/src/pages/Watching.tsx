import { useAppStore } from '../store';
//import { PlayerControls } from '../components/player/PlayerControls';

export function Watching() {
  const { currentItem } = useAppStore();

  return (
    <div className="relative z-10">
      {/* O player já está renderizado no App.tsx (persistente) */}
      {/* Esta página apenas mostra metadados do item atual */}
      {currentItem && (
        <div className="absolute bottom-8 left-8 bg-black/70 p-4 rounded-lg">
          <h2 className="text-white text-xl">{currentItem.title}</h2>
          <p className="text-gray-300 text-sm">{currentItem.reason}</p>
        </div>
      )}
    </div>
  );
}