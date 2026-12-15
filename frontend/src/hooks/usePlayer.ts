import { useCallback, useRef } from 'react';
import { useAppStore } from '../store';

export function usePlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { currentItem, playerState, setPlayerState } = useAppStore();

  const play = useCallback(() => {
    videoRef.current?.play();
    setPlayerState('playing');
  }, [setPlayerState]);

  const pause = useCallback(() => {
    videoRef.current?.pause();
    setPlayerState('paused');
  }, [setPlayerState]);

  const handleError = useCallback(() => {
    // Diagrama 7: ErroMidia → TrocandoFonte (pula para próximo)
    setPlayerState('error');
    // feedSlice avança e o próximo item é carregado
  }, [setPlayerState]);

  const handleEnded = useCallback(() => {
    // Fim do item → próximo da fila
    setPlayerState('loading');
  }, [setPlayerState]);

  return { videoRef, play, pause, handleError, handleEnded, currentItem, playerState };
}