import { useAppStore } from '../../store';
import { Focusable } from '../navigation/Focusable';
//import { formatDuration } from '../../utils/formatter';
/**
 * Controles do player que aparecem apenas quando playerState === 'playing'.
 * Todos os elementos interativos usam Focusable para suporte a D-pad (D16).
 */
export function PlayerControls() {
  const { currentItem, playerState, setPlayerState, skipToNext } = useAppStore();

  const togglePlayPause = () => {
    if (playerState === 'playing') {
      setPlayerState('paused');
    } else {
      setPlayerState('playing');
    }
  };

  if (!currentItem) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6 pb-8">
      {/* Barra de progresso simulada (PoC sem tracking real de tempo) */}
      <div className="w-full h-1 bg-white/30 rounded-full mb-4">
        <div className="h-full w-1/3 bg-blue-500 rounded-full" />
      </div>

      <div className="flex items-end justify-between">
        {/* Informações do conteúdo */}
        <div className="max-w-md">
          <h2 className="text-white text-xl font-bold">{currentItem.title}</h2>
          <p className="text-gray-300 text-sm mt-1 line-clamp-2">{currentItem.reason}</p>
          {currentItem.sourceType === 'broadcast' && (
            <span className="inline-block mt-2 px-2 py-0.5 bg-red-600 text-white text-xs rounded">
              AO VIVO
            </span>
          )}
        </div>

        {/* Botões de controle */}
        <div className="flex items-center gap-4">
          <Focusable
            onActivate={togglePlayPause}
            className="w-12 h-12 flex items-center justify-center bg-white/20 hover:bg-white/40 rounded-full transition-colors"
          >
            <span className="text-white text-lg">
              {playerState === 'playing' ? '⏸' : '▶'}
            </span>
          </Focusable>

          <Focusable
            onActivate={skipToNext}
            className="w-12 h-12 flex items-center justify-center bg-white/20 hover:bg-white/40 rounded-full transition-colors"
          >
            <span className="text-white text-lg">⏭</span>
          </Focusable>
        </div>
      </div>
    </div>
  );
}