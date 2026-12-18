import { useAppStore } from '../../store';
import { useZap } from '../../hooks/useZap';
import { Focusable } from '../navigation/Focusable';
import { SeekBar } from './SeekBar';
import {
  IconPlay, IconPause, IconNext, IconPrev, IconBack, IconRewind, IconForward,
} from '../ui/icons';
import { formatScore } from '../../utils/formatter';

interface PlayerControlsProps {
  onSeek?: (time: number) => void;
  onSeekBy?: (delta: number) => void;
}

export function PlayerControls({ onSeek, onSeekBy }: PlayerControlsProps) {
  const currentItem = useAppStore((s) => s.currentItem);
  const playerState = useAppStore((s) => s.playerState);
  const progress = useAppStore((s) => s.progress);
  const duration = useAppStore((s) => s.duration);
  const buffered = useAppStore((s) => s.buffered);
  const currentIndex = useAppStore((s) => s.currentIndex);
  const visible = useAppStore((s) => s.controlsVisible);
  const setPlayerState = useAppStore((s) => s.setPlayerState);
  const navigate = useAppStore((s) => s.navigate);
  const { next, previous } = useZap();

  if (!currentItem) return null;

  const playing = playerState === 'playing';
  const live = currentItem.sourceType === 'broadcast' && duration === 0;
  const canSeek = duration > 0 && !!onSeekBy;

  return (
    <div
      data-player-chrome="true"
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
            <span className="text-xs text-mist-500">Transmissão contínua — sem linha do tempo</span>
          </div>
        ) : (
          <SeekBar
            progress={progress}
            duration={duration}
            buffered={buffered}
            disabled={!canSeek}
            onSeek={onSeek}
          />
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

          <div className="flex flex-wrap items-center gap-3">
            <Focusable ariaLabel="Item anterior da fila" onActivate={() => previous()}
              disabled={currentIndex === 0} className="btn-ghost h-14 w-14 rounded-full p-0">
              <IconPrev className="h-6 w-6" />
            </Focusable>

            <Focusable ariaLabel="Voltar 10 segundos" onActivate={() => onSeekBy?.(-10)}
              disabled={!canSeek}
              className="btn-ghost flex h-14 w-14 flex-col items-center justify-center gap-0.5 rounded-full p-0">
              <IconRewind className="h-5 w-5" />
              <span className="text-[9px] font-bold leading-none">10s</span>
            </Focusable>

            <Focusable
              ariaLabel={playing ? 'Pausar' : 'Reproduzir'}
              onActivate={() => setPlayerState(playing ? 'paused' : 'playing')}
              className="btn-primary h-16 w-16 rounded-full p-0"
            >
              {playing ? <IconPause className="h-7 w-7" /> : <IconPlay className="h-7 w-7" />}
            </Focusable>

            <Focusable ariaLabel="Avançar 10 segundos" onActivate={() => onSeekBy?.(10)}
              disabled={!canSeek}
              className="btn-ghost flex h-14 w-14 flex-col items-center justify-center gap-0.5 rounded-full p-0">
              <IconForward className="h-5 w-5" />
              <span className="text-[9px] font-bold leading-none">10s</span>
            </Focusable>

            <Focusable ariaLabel="Próximo item da fila" onActivate={() => void next()}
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
          <span className="flex items-center gap-1.5"><span className="kbd">←→</span> na barra: ±10s</span>
          <span className="flex items-center gap-1.5"><span className="kbd">Espaço</span> play/pause</span>
          <span className="flex items-center gap-1.5"><span className="kbd">Esc</span> voltar</span>
        </div>
      </div>
    </div>
  );
}