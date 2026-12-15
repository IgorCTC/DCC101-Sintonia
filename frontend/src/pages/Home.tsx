import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { useRecommendation } from '../hooks/useRecommendation';
import { useZap } from '../hooks/useZap';
import { useDeepLink } from '../hooks/useDeepLink';
import { listCatalog } from '../services/catalogApi';
import { TopBar } from '../components/navigation/TopBar';
import { ContentFeed } from '../components/feed/ContentFeed';
import { QueueIndicator } from '../components/feed/QueueIndicator';
import { Focusable } from '../components/navigation/Focusable';
import { PosterArt } from '../components/ui/PosterArt';
import { MOOD_META, MOOD_LIST, type MoodIcon } from '../components/ui/moods';
import {
  IconPlay, IconNext, IconRefresh, IconSparkles, IconTv, IconFilm, IconAlert,
} from '../components/ui/icons';
import { formatScore } from '../utils/formatter';
import type { QueueItem } from '../types/recommendation';

function MoodChip({ active, label, Icon, onClick }: {
  active: boolean; label: string; Icon: MoodIcon; onClick: () => void;
}) {
  return (
    <Focusable
      onActivate={onClick}
      className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
        active ? 'border-transparent text-night-950' : 'border-white/10 bg-night-800/60 text-mist-300 hover:border-signal-400/50'
      }`}
      style={active ? { background: 'linear-gradient(92deg, #38E8FF, #FF5FB0)' } : undefined}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Focusable>
  );
}

function Hero({ item, onPlay, onSkip }: { item: QueueItem; onPlay: () => void; onSkip: () => void }) {
  return (
    <section className="mt-8 grid animate-fade-up items-center gap-7 lg:grid-cols-[1.15fr_1fr]" style={{ animationDelay: '120ms' }}>
      <PosterArt id={item.id} title={item.title} sourceType={item.sourceType} posterUrl={item.posterUrl}
        className="aspect-video rounded-3xl border border-white/10 shadow-2xl shadow-pulse-500/10" />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip border border-signal-400/40 bg-signal-500/15 text-signal-300">#{item.position} na fila</span>
          <span className="chip border border-white/15 bg-white/5 text-mist-300">
            {item.sourceType === 'broadcast'
              ? <><IconTv className="h-3.5 w-3.5 text-onair-400" />TV aberta</>
              : <><IconFilm className="h-3.5 w-3.5 text-signal-400" />Streaming</>}
          </span>
          {item.sourceType === 'broadcast' && (
            <span className="chip border border-live-500/40 bg-live-500/15 text-live-400">
              <span className="h-1.5 w-1.5 animate-live-dot rounded-full bg-live-500" />
              AO VIVO
            </span>
          )}
          <span className="chip border border-pulse-400/40 bg-pulse-500/15 text-pulse-300">
            {formatScore(item.score)} afinidade
          </span>
        </div>
        <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight xl:text-5xl">{item.title}</h1>
        <p className="mt-3 flex items-start gap-2 text-mist-300">
          <IconSparkles className="mt-0.5 h-5 w-5 shrink-0 text-pulse-400" />
          <span className="line-clamp-2">{item.reason}</span>
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Focusable className="btn-primary px-8 text-lg" onActivate={onPlay} autoFocus>
            <IconPlay className="h-6 w-6" />
            Assistir agora
          </Focusable>
          <Focusable className="btn-ghost" onActivate={onSkip}>
            Pular
            <IconNext className="h-5 w-5" />
          </Focusable>
        </div>
      </div>
    </section>
  );
}

function HeroSkeleton() {
  return (
    <section className="mt-8 grid items-center gap-7 lg:grid-cols-[1.15fr_1fr]">
      <div className="aspect-video animate-pulse rounded-3xl bg-night-700/60" />
      <div className="space-y-4">
        <div className="h-5 w-2/3 animate-pulse rounded-full bg-night-700/60" />
        <div className="h-12 w-full animate-pulse rounded-2xl bg-night-700/60" />
        <div className="h-5 w-5/6 animate-pulse rounded-full bg-night-700/60" />
        <div className="h-14 w-56 animate-pulse rounded-2xl bg-night-700/60" />
      </div>
    </section>
  );
}

export function Home() {
  const activeProfile = useAppStore((s) => s.activeProfile);
  const moodOverride = useAppStore((s) => s.moodOverride);
  const setMoodOverride = useAppStore((s) => s.setMoodOverride);
  const queue = useAppStore((s) => s.queue);
  const currentIndex = useAppStore((s) => s.currentIndex);
  const queueKey = useAppStore((s) => s.queueKey);
  const isLoading = useAppStore((s) => s.isLoading);
  const error = useAppStore((s) => s.error);
  const isOfflineMode = useAppStore((s) => s.isOfflineMode);
  const currentItem = useAppStore((s) => s.currentItem);

  const { loadQueue } = useRecommendation();
  const { playAt, next } = useZap();
  const { navigateToItem } = useDeepLink();

  const [manualOpen, setManualOpen] = useState(false);
  const [manualItems, setManualItems] = useState<QueueItem[] | null>(null);
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeProfile) {
      useAppStore.getState().navigate('profiles');
      return;
    }
    const key = `${activeProfile.id}|${moodOverride ?? 'auto'}`;
    if (queueKey !== key) void loadQueue();
  }, [activeProfile, moodOverride, queueKey, loadQueue]);

  const hero = queue[currentIndex] ?? queue[0];

  const toggleCatalog = async () => {
    if (manualOpen) {
      setManualOpen(false);
      return;
    }
    setManualOpen(true);
    if (manualItems) return;
    setManualLoading(true);
    setManualError(null);
    try {
      const cat = await listCatalog();
      setManualItems(
        cat.map((c, i) => ({
          position: i + 1,
          id: c.id,
          title: c.title,
          sourceType: c.sourceType,
          transition: c.sourceType === 'broadcast' ? 'tune' : 'open-app',
          score: c.popularity,
          reason: 'Escolha manual do catálogo',
          deepLink: c.deepLink,
          mediaUrl: c.mediaUrl,
          posterUrl: c.posterUrl,
        })),
      );
    } catch {
      setManualError('Não foi possível carregar o catálogo.');
    } finally {
      setManualLoading(false);
    }
  };

  return (
    <div className="tv-safe relative h-full overflow-y-auto">
      <TopBar />

      {isOfflineMode && error && (
        <div className="mt-5 flex animate-fade-up items-center gap-3 rounded-2xl border border-onair-500/40 bg-onair-500/10 px-4 py-3 text-onair-300">
          <IconAlert className="h-5 w-5 shrink-0" />
          <p className="flex-1 text-sm font-medium">{error}</p>
          <Focusable className="btn-ghost rounded-xl px-4 py-2 text-sm" onActivate={() => void loadQueue()}>
            Reconectar
            <IconRefresh className="h-4 w-4" />
          </Focusable>
        </div>
      )}

      <section className="mt-7 animate-fade-up" style={{ animationDelay: '60ms' }}>
        <p className="text-[11px] font-bold tracking-[0.22em] text-mist-500">SINTONIZE SEU HUMOR</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <MoodChip active={moodOverride === null} label="Auto" Icon={IconSparkles} onClick={() => setMoodOverride(null)} />
          {MOOD_LIST.map((m) => (
            <MoodChip key={m} active={moodOverride === m} label={MOOD_META[m].label}
              Icon={MOOD_META[m].Icon} onClick={() => setMoodOverride(m)} />
          ))}
        </div>
      </section>

      {isLoading && queue.length === 0 ? (
        <HeroSkeleton />
      ) : hero ? (
        <Hero item={hero} onPlay={() => playAt(queue[currentIndex] ? currentIndex : 0)} onSkip={() => void next()} />
      ) : (
        <div className="panel mt-8 animate-fade-up p-10 text-center">
          <IconAlert className="mx-auto h-10 w-10 text-onair-400" />
          <p className="mt-3 font-display text-xl font-bold">Sua fila está vazia</p>
          <p className="mt-1 text-mist-500">{error ?? 'Gere uma nova fila para começar.'}</p>
          <Focusable className="btn-primary mx-auto mt-5" onActivate={() => void loadQueue()}>
            <IconRefresh className="h-5 w-5" />
            Gerar fila
          </Focusable>
        </div>
      )}

      {queue.length > 0 && (
        <ContentFeed
          title="Sua fila contínua"
          items={queue}
          currentId={currentItem?.id}
          onPlay={(i) => playAt(i)}
          indicator={<QueueIndicator />}
          className="mt-9 animate-fade-up"
        />
      )}

      <div className="mt-8 flex animate-fade-up flex-wrap gap-3 pb-6" style={{ animationDelay: '160ms' }}>
        <Focusable className="btn-ghost" onActivate={() => void loadQueue()} disabled={isLoading}>
          <IconRefresh className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar fila
        </Focusable>
        <Focusable
          className={`btn-ghost ${manualOpen ? 'border-signal-400/60 text-signal-300' : ''}`}
          onActivate={() => void toggleCatalog()}
        >
          <IconFilm className="h-5 w-5" />
          {manualOpen ? 'Ocultar catálogo' : 'Explorar catálogo'}
        </Focusable>
      </div>

      {manualOpen && (
        <section className="animate-fade-up pb-10">
          {manualLoading ? (
            <div className="flex items-center gap-3 py-6 text-mist-500">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-signal-400 border-t-transparent" />
              Carregando catálogo…
            </div>
          ) : manualError ? (
            <p className="py-4 text-live-400">{manualError}</p>
          ) : (
            manualItems && (
              <ContentFeed
                title="Catálogo completo"
                items={manualItems}
                currentId={currentItem?.id}
                onPlay={(i) => {
                  const it = manualItems[i];
                  if (it) navigateToItem(it);
                }}
              />
            )
          )}
        </section>
      )}
    </div>
  );
}