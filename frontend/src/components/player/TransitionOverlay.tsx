import type { Transition } from '../../types/content';

interface Props {
  type?: Transition;
}

export function TransitionOverlay({ type }: Props) {
  return (
    <div className="absolute inset-0 bg-black/80 flex items-center justify-center animate-pulse">
      <div className="text-white text-xl font-semibold">
        {type === 'tune' ? '📡 Sintonizando canal...' : '🎬 Abrindo conteúdo...'}
      </div>
    </div>
  );
}