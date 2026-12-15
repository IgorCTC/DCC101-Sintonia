import { IconTv, IconFilm } from '../ui/icons';
import type { QueueItem } from '../../types/recommendation';

export function TransitionOverlay({ item }: { item: QueueItem }) {
  const tune = item.transition === 'tune';
  return (
    <div className="absolute inset-0 z-10 flex animate-pop flex-col items-center justify-center gap-5 bg-night-950/85 backdrop-blur-sm">
      <div className="flex h-12 items-end gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="h-full w-2 animate-tune rounded-full"
            style={{
              background: 'linear-gradient(180deg, #38E8FF, #FF2E9A)',
              animationDelay: `${i * 0.12}s`,
              transformOrigin: 'bottom',
            }}
          />
        ))}
      </div>
      {tune
        ? <IconTv className="h-10 w-10 text-onair-400" />
        : <IconFilm className="h-10 w-10 text-signal-400" />}
      <p className="font-display text-2xl font-bold">
        {tune ? 'Sintonizando canal' : 'Abrindo conteúdo'}
      </p>
      <p className="text-mist-300">{item.title}</p>
      <span className="chip border border-signal-400/40 text-signal-300">
        {tune ? 'tune · broadcast' : 'open-app · streaming'}
      </span>
    </div>
  );
}