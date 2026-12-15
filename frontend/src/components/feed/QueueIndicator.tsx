import { useAppStore } from '../../store';

export function QueueIndicator() {
  const { queue, currentIndex, engineInfo } = useAppStore();

  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-white text-sm">
        Fila: {currentIndex + 1}/{queue.length}
      </span>
      {engineInfo && (
        <span className={`text-xs px-2 py-0.5 rounded ${engineInfo.llm.used ? 'bg-green-600' : 'bg-orange-600'} text-white`}>
          {engineInfo.llm.used ? `IA: ${engineInfo.llm.model}` : 'Fallback heurístico'}
        </span>
      )}
    </div>
  );
}