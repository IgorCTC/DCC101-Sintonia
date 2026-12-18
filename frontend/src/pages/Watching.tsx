import { useEffect } from 'react';
import { useAppStore } from '../store';
import { useZap } from '../hooks/useZap';
import { useControlsAutoHide } from '../hooks/useControlsAutoHide';
import { Focusable } from '../components/navigation/Focusable';
import { PosterArt } from '../components/ui/PosterArt';
import { IconBack, IconNext, IconAlert, IconRefresh } from '../components/ui/icons';

export function Watching() {
  const currentItem = useAppStore((s) => s.currentItem);
  const playerState = useAppStore((s) => s.playerState);
  const queue = useAppStore((s) => s.queue);
  const chromeVisible = useAppStore((s) => s.controlsVisible);
  const setSource = useAppStore((s) => s.setSource);
  const navigate = useAppStore((s) => s.navigate);
  const { next } = useZap();

  useControlsAutoHide();

  useEffect(() => {
    if (!currentItem) navigate('home');
  }, [currentItem, navigate]);

  if (!currentItem) return null;

  const idx = queue.findIndex((q) => q.id === currentItem.id);
  const upNext = idx >= 0 ? queue[idx + 1] : queue[0];

  const chromeCls = chromeVisible
    ? 'pointer-events-auto translate-y-0 opacity-100'
    : 'pointer-events-none -translate-y-3 opacity-0';
  const hiddenAttr = !chromeVisible ? 'true' : undefined;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div
        data-player-chrome="true"
        data-hidden={hiddenAttr}
        className={`absolute left-[4vw] top-[4vh] transition-all duration-300 ${chromeCls}`}
      >
        <Focusable className="btn-ghost rounded-full backdrop-blur-md" onActivate={() => navigate('home')}>
          <IconBack className="h-5 w-5" />
          Guia
        </Focusable>
      </div>

      {upNext && playerState !== 'error' && (
        <aside
          data-player-chrome="true"
          data-hidden={hiddenAttr}
          className={`absolute right-[4vw] top-[13vh] w-72 transition-all duration-300 ${chromeCls}`}
        >
          <div className="panel animate-fade-up p-4" style={{ animationDelay: '250ms' }}>
            <p className="text-[11px] font-bold tracking-[0.2em] text-mist-500">A SEGUIR NA FILA</p>
            <PosterArt id={upNext.id} title={upNext.title} sourceType={upNext.sourceType}
              posterUrl={upNext.posterUrl} className="mt-3 aspect-video rounded-xl" />
            <p className="mt-2.5 truncate font-display font-semibold">{upNext.title}</p>
            <Focusable className="btn-ghost mt-3 w-full rounded-xl py-2.5 text-sm" onActivate={() => void next()}>
              Pular para ele
              <IconNext className="h-4 w-4" />
            </Focusable>
          </div>
        </aside>
      )}

      {playerState === 'error' && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-night-950/70">
          <div className="panel max-w-md animate-pop border-live-500/30 p-8 text-center">
            <IconAlert className="mx-auto h-12 w-12 text-live-400" />
            <h2 className="mt-4 font-display text-2xl font-bold">Não foi possível reproduzir</h2>
            <p className="mt-2 text-mist-300">A mídia falhou ou está indisponível no momento.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Focusable className="btn-primary" onActivate={() => setSource(currentItem)}>
                <IconRefresh className="h-5 w-5" />
                Tentar novamente
              </Focusable>
              <Focusable className="btn-ghost" onActivate={() => navigate('home')}>
                Voltar ao guia
              </Focusable>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}