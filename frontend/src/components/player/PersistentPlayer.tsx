import { useEffect } from 'react';
import { useAppStore } from '../../store';
import { usePlayer } from '../../hooks/usePlayer';
import { TransitionOverlay } from './TransitionOverlay';
import { PlayerControls } from './PlayerControls';
/**
 * D12: Este componente NUNCA desmonta.
 * Vive acima do roteador no App.tsx.
 * Trocar de rota ou de item apenas troca a fonte (src), nunca destrói o player.
 */
export function PersistentPlayer() {
  const { currentItem, isTransitioning, playerState } = useAppStore();
  const { videoRef, play, handleError, handleEnded } = usePlayer();

  useEffect(() => {
    if (currentItem?.mediaUrl && videoRef.current) {
      videoRef.current.src = currentItem.mediaUrl;
      videoRef.current.load();
      play();
    }
  }, [currentItem?.mediaUrl]);

  return (
    <div className="fixed inset-0 z-0 bg-black">
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        onError={handleError}
        onEnded={handleEnded}
        playsInline
      />
      {isTransitioning && <TransitionOverlay type={currentItem?.transition} />}
      {playerState === 'playing' && <PlayerControls />}
    </div>
  );
}