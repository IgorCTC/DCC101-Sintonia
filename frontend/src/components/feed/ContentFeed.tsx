import type { ReactNode } from 'react';
import { ContentCard } from './ContentCard';
import type { QueueItem } from '../../types/recommendation';

interface Props {
  title: string;
  items: QueueItem[];
  currentId?: string | null;
  onPlay: (index: number) => void;
  indicator?: ReactNode;
  className?: string;
}

export function ContentFeed({ title, items, currentId, onPlay, indicator, className = '' }: Props) {
  return (
    <section className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-display text-xl font-bold">
          {title}
          <span className="chip border border-white/10 bg-white/5 text-mist-500">{items.length} itens</span>
        </h2>
        {indicator}
      </div>
      <div className="-my-4 flex snap-x gap-5 overflow-x-auto px-1 py-6">
        {items.map((item, i) => (
          <ContentCard
            key={`${item.id}-${i}`}
            item={item}
            position={i}
            isCurrent={item.id === currentId}
            onPlay={() => onPlay(i)}
          />
        ))}
      </div>
    </section>
  );
}