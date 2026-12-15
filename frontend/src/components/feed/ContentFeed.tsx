import { useAppStore } from '../../store';
import { ContentCard } from './ContentCard';
import { QueueIndicator } from './QueueIndicator';
import { Focusable } from '../navigation/Focusable';
import { useDeepLink } from '../../hooks/useDeepLink';

export function ContentFeed() {
  const { queue, isLoading, isOfflineMode } = useAppStore();
  const { navigateToItem } = useDeepLink();

  if (isLoading) {
    return <div className="text-white text-center py-8">Gerando recomendações...</div>;
  }

  return (
    <div className="px-8 py-4">
      <QueueIndicator />
      {isOfflineMode && (
        <div className="bg-yellow-600 text-white px-3 py-1 rounded text-sm mb-4 inline-block">
          ⚠️ Modo offline — fila de reserva
        </div>
      )}
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
        {queue.map((item, index) => (
          <Focusable
            key={item.id}
            onActivate={() => navigateToItem(item)}
            className="snap-start shrink-0"
          >
            <ContentCard item={item} position={index} />
          </Focusable>
        ))}
      </div>
    </div>
  );
}