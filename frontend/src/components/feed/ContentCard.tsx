import type  { QueueItem } from '../../types/recommendation';
import { formatScore } from '../../utils/formatter';

interface Props {
  item: QueueItem;
  position: number;
}

export function ContentCard({ item/*, position*/ }: Props) {
  return (
    <div className="w-48 bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform">
      <div className="h-64 bg-gray-700 flex items-center justify-center">
        {item.posterUrl ? (
          <img src={item.posterUrl} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl">{item.sourceType === 'broadcast' ? '📡' : '🎬'}</span>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm truncate">{item.title}</h3>
        <p className="text-gray-400 text-xs mt-1 line-clamp-2">{item.reason}</p>
        <div className="flex justify-between mt-2 text-xs">
          <span className="text-blue-400">{formatScore(item.score)}</span>
          <span className="text-gray-500">{item.sourceType === 'broadcast' ? 'TV' : 'Streaming'}</span>
        </div>
      </div>
    </div>
  );
}