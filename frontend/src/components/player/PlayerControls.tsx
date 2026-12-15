import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store';
import { useZap } from '../../hooks/useZap';
import { Focusable } from '../navigation/Focusable';
import { IconPlay, IconPause, IconNext, IconPrev, IconBack } from '../ui/icons';
import { formatTime, formatScore } from "../../utils/formatter"

export function PlayerControls() {
  const currentItem = useAppStore((s) => s.currentItem);
  const playerState = useAppStore((s) => s.playerState);
  const progress = useAppStore((s) => s.progress);
  const duration = useAppStore((s) => s.duration);
  const currentIndex = useAppStore((s) => s.currentIndex);
  const setPlayerState = useAppStore((s) => s.setPlayerState);
  const navigate = useAppStore((s) => s.navigate);
  const { next, previous } = useZap();

  const [visible, setVisible] = useState(true);
  const hideTimer = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const playing = playerState === 'playing';

  useEffect(() => {
    const show = () => {
      setVisible(true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      if (useAppStore.getState().playerState === 'playing') {
        hideTimer.current = window.setTimeout(() => {
          setVisible(false);
          const a = document.activeElement as HTMLElement | null;
          if (a && rootRef.current?.contains(a)) a.blur();
        }, 3400);
      }
    };
    show();
    window.addEventListener('keydown', show);
    window.addEventListener('mousemove', show);
    window.addEventListener('focusin', show);
    return () => {
      window.removeEventListener('keydown', show);
      window.removeEventListener('mousemove', show);
      window.removeEventListener('focusin', show);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [playerState]);

  if (!currentItem) return null;

  const live = currentItem.sourceType === 'broadcast' && duration === 0;
  const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <div
      ref={rootRef}
      data-hidden={!visible ? 'true' : undefined}
      className={`absolute inset-x-0 bottom-0 z-20 transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="bg-gradient-to-t from-night-950 via-night-950/85 to-transparent px-[5vw] pb-[4vh] pt-24">
        {live ? (
          <div className="flex items-center gap-3">
            <span className="flex h-4 items-end gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-full w-1 animate-tune rounded-full bg-live-500"
                  style={{ animationDelay: `${i * 0.15}s`, transformOrigin: 'bottom' }} />
              ))}
            </span>
            <span className="chip bg-live-500 text-white">AO VIVO</span>
          </div>
        ) : (
          <div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #38E8FF, #FF2E9A)' }} />
            </div>
            <div className="mt-1.5 flex justify-between text-xs font-medium tabular-nums text-mist-500">
              <span>{formatTime(progress)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border border-white/15 bg-white/5 text-mist-300">
                {currentItem.sourceType === 'broadcast' ? 'TV aberta' : 'Streaming'}
              </span>
              <span className="chip border border-pulse-400/40 bg-pulse-500/15 text-pulse-300">
                {formatScore(currentItem.score)} afinidade
              </span>
            </div>
            <h2 className="mt-2 truncate font-display text-3xl font-bold">{currentItem.title}</h2>
            <p className="mt-1 line-clamp-1 text-mist-300">{currentItem.reason}</p>
          </div>
          <div className="flex items-center gap-3">
            <Focusable ariaLabel="Anterior" onActivate={() => previous()} disabled={currentIndex === 0}
              className="btn-ghost h-14 w-14 rounded-full p-0">
              <IconPrev className="h-6 w-6" />
            </Focusable>
            <Focusable
              ariaLabel={playing ? 'Pausar' : 'Reproduzir'}
              onActivate={() => setPlayerState(playing ? 'paused' : 'playing')}
              className="btn-primary h-16 w-16 rounded-full p-0"
            >
              {playing ? <IconPause className="h-7 w-7" /> : <IconPlay className="h-7 w-7" />}
            </Focusable>
            <Focusable ariaLabel="Próximo" onActivate={() => void next()}
              className="btn-ghost h-14 w-14 rounded-full p-0">
              <IconNext className="h-6 w-6" />
            </Focusable>
            <Focusable onActivate={() => navigate('home')} className="btn-ghost h-14 rounded-full px-5">
              <IconBack className="h-5 w-5" />
              Guia
            </Focusable>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-mist-700">
          <span className="flex items-center gap-1.5"><span className="kbd">←→</span> navegar</span>
          <span className="flex items-center gap-1.5"><span className="kbd">OK</span> selecionar</span>
          <span className="flex items-center gap-1.5"><span className="kbd">Espaço</span> play/pause</span>
          <span className="flex items-center gap-1.5"><span className="kbd">Esc</span> voltar</span>
        </div>
      </div>
    </div>
  );
}