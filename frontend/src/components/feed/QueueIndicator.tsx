import { useAppStore } from '../../store';
import { IconSparkles } from '../ui/icons';

export function QueueIndicator() {
  const queue = useAppStore((s) => s.queue);
  const currentIndex = useAppStore((s) => s.currentIndex);
  const engineInfo = useAppStore((s) => s.engineInfo);
  const isOfflineMode = useAppStore((s) => s.isOfflineMode);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-1">
        {queue.map((q, i) => (
          <span
            key={`${q.id}-${i}`}
            className={`h-1.5 rounded-full transition-all ${i === currentIndex ? 'w-6' : 'w-1.5'}`}
            style={{
              background:
                i === currentIndex
                  ? 'linear-gradient(90deg, #38E8FF, #FF2E9A)'
                  : i < currentIndex
                    ? 'rgba(198,206,230,.45)'
                    : 'rgba(255,255,255,.15)',
            }}
          />
        ))}
      </div>
      <span className="text-xs font-semibold tabular-nums text-mist-500">
        {queue.length > 0 ? `${currentIndex + 1}/${queue.length}` : '0/0'}
      </span>
      {isOfflineMode ? (
        <span className="chip border border-live-500/40 bg-live-500/15 text-live-400">Demonstração</span>
      ) : engineInfo?.llm.used ? (
        <span className="chip border border-ok-400/40 bg-ok-500/10 text-ok-300">
          <IconSparkles className="h-3.5 w-3.5" />
          IA · {engineInfo.llm.model}
        </span>
      ) : engineInfo ? (
        <span className="chip border border-onair-400/40 bg-onair-500/10 text-onair-300">Heurístico</span>
      ) : null}
    </div>
  );
}