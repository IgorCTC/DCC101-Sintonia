import { useEffect, useRef } from 'react';
import { useAppStore } from '../../store';
import { useVideoEngine } from '../../hooks/usePlayer';
import { useZap } from '../../hooks/useZap';
import { TransitionOverlay } from './TransitionOverlay';
import { PlayerControls } from './PlayerControls';
import { Logo } from '../ui/icons';
import { sfx } from '../../utils/sound';

/**
 * D12: este componente NUNCA desmonta. Vive acima das páginas no App.tsx.
 * A fonte é anexada pelo useVideoEngine (HLS ou MP4) — nunca atribuir video.src aqui.
 */
export function PersistentPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const currentItem = useAppStore((s) => s.currentItem);
  const isTransitioning = useAppStore((s) => s.isTransitioning);
  const playerState = useAppStore((s) => s.playerState);
  const page = useAppStore((s) => s.page);
  const setPlayerState = useAppStore((s) => s.setPlayerState);
  const setTransitioning = useAppStore((s) => s.setTransitioning);
  const { next } = useZap();
  const errorCount = useRef(0);

  useEffect(() => {
    if (playerState === 'playing') errorCount.current = 0;
  }, [playerState]);

  const handleError = () => {
    errorCount.current += 1;
    const len = useAppStore.getState().queue.length;
    if (errorCount.current >= Math.max(len, 1)) {
      setPlayerState('error');
      setTransitioning(false);
      sfx.error();
    } else {
      void next();
    }
  };

  const { seek, seekBy } = useVideoEngine(videoRef, {
    onEnded: () => void next(),
    onError: handleError,
  });

  useEffect(() => {
    if (!isTransitioning) return;
    const t = window.setTimeout(() => setTransitioning(false), 4000);
    return () => window.clearTimeout(t);
  }, [isTransitioning, setTransitioning]);

  const onWatching = page === 'watching';
  const showControls =
    onWatching &&
    !!currentItem &&
    (playerState === 'loading' || playerState === 'playing' || playerState === 'paused');

  return (
    <div className="fixed inset-0 z-0 bg-night-950">
      <video ref={videoRef} className="h-full w-full object-contain" playsInline preload="auto" />

      {!currentItem && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <Logo className="h-24 w-24 animate-pulse-soft" />
          <span className="text-gradient font-display text-3xl font-bold">Sintonia</span>
        </div>
      )}

      {onWatching && isTransitioning && currentItem && <TransitionOverlay item={currentItem} />}

      {onWatching && playerState === 'loading' && !isTransitioning && currentItem && (
        <div className="chip pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 border border-white/10 bg-night-950/70 text-mist-300">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-signal-400 border-t-transparent" />
          Carregando…
        </div>
      )}

      {showControls && <PlayerControls onSeek={seek} onSeekBy={seekBy} />}
    </div>
  );
}