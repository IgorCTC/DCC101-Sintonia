import { Focusable } from '../navigation/Focusable';
import { PosterArt } from '../ui/PosterArt';
import { IconPlay } from '../ui/icons';
import { formatScore } from '../../utils/formatter';
import type { QueueItem } from '../../types/recommendation';

interface Props {
  item: QueueItem;
  position: number;
  isCurrent: boolean;
  onPlay: () => void;
}

export function ContentCard({ item, position, isCurrent, onPlay }: Props) {
  return (
    <Focusable onActivate={onPlay} className="group w-64 shrink-0 snap-start rounded-2xl">
      <div
        className={`relative overflow-hidden rounded-2xl border bg-night-800/70 transition group-hover:border-white/25 ${
          isCurrent ? 'border-signal-400/70' : 'border-white/10'
        }`}
      >
        <PosterArt id={item.id} title={item.title} sourceType={item.sourceType}
          posterUrl={item.posterUrl} className="aspect-video" />
        <span className="absolute left-3 top-2 font-display text-3xl font-extrabold text-white/25">
          {String(position + 1).padStart(2, '0')}
        </span>
        <span className="absolute inset-0 flex items-center justify-center bg-night-950/40 opacity-0 transition group-focus:opacity-100 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full text-night-950"
            style={{ background: 'linear-gradient(92deg, #38E8FF, #FF5FB0)' }}>
            <IconPlay className="h-6 w-6" />
          </span>
        </span>
        {isCurrent && (
          <span className="chip absolute bottom-2 left-2 bg-signal-500 text-night-950">Na tela</span>
        )}
      </div>
      <div className="mt-3 px-1">
        <h3 className="truncate font-display font-semibold text-mist-100">{item.title}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-mist-500">{item.reason}</p>
        <div className="mt-1.5 flex items-center gap-2 text-[11px]">
          <span className="font-bold text-signal-300">{formatScore(item.score)}</span>
          <span className="text-mist-700">
            {item.transition === 'tune' ? 'Sintonizar canal' : 'Abrir no app'}
          </span>
        </div>
      </div>
    </Focusable>
  );
}