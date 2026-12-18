import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { formatTime } from '../../utils/formatter';

interface SeekBarProps {
  progress: number;
  duration: number;
  buffered: number;
  disabled?: boolean;
  onSeek?: (time: number) => void;
}

function deltaLabel(delta: number): string {
  const sign = delta >= 0 ? '+' : '−';
  return `${sign}${formatTime(Math.abs(delta))}`;
}

export function SeekBar({ progress, duration, buffered, disabled, onSeek }: SeekBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [scrubTime, setScrubTime] = useState(0);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);

  const active = !disabled && duration > 0 && !!onSeek;
  const shown = scrubbing ? scrubTime : progress;
  const pct = duration > 0 ? Math.max(0, Math.min(100, (shown / duration) * 100)) : 0;
  const bufPct = duration > 0 ? Math.max(0, Math.min(100, (buffered / duration) * 100)) : 0;
  const preview = scrubbing ? scrubTime : hoverTime;
  const previewPct =
    preview !== null && duration > 0 ? Math.max(0, Math.min(100, (preview / duration) * 100)) : pct;
  const big = scrubbing || focused || hoverTime !== null;

  const timeAt = useCallback(
    (clientX: number): number => {
      const el = trackRef.current;
      if (!el || duration <= 0) return 0;
      const r = el.getBoundingClientRect();
      const ratio = r.width > 0 ? (clientX - r.left) / r.width : 0;
      return Math.max(0, Math.min(duration, ratio * duration));
    },
    [duration],
  );

  const commit = (t: number) => {
    if (!active) return;
    onSeek?.(Math.max(0, Math.min(duration - 0.25, t)));
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active) return;
    e.preventDefault();
    e.currentTarget.focus();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* captura indisponível: o drag ainda funciona sobre a barra */
    }
    const t = timeAt(e.clientX);
    setScrubbing(true);
    setScrubTime(t);
    setHoverTime(t);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active) return;
    const t = timeAt(e.clientX);
    setHoverTime(t);
    if (scrubbing) setScrubTime(t);
  };

  const finish = (e: ReactPointerEvent<HTMLDivElement>, apply: boolean) => {
    if (!scrubbing) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* já liberada */
    }
    setScrubbing(false);
    if (apply) commit(scrubTime);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!active) return;
    const step = e.shiftKey ? 30 : 10;
    let handled = true;
    switch (e.key) {
      case 'ArrowRight': commit(shown + step); break;
      case 'ArrowLeft': commit(shown - step); break;
      case 'PageUp': commit(shown + 60); break;
      case 'PageDown': commit(shown - 60); break;
      case 'Home': commit(0); break;
      case 'End': commit(duration - 0.5); break;
      default: handled = false;
    }
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div className="relative">
      {(scrubbing || hoverTime !== null || focused) && active && (
        <div
          className="pointer-events-none absolute -top-10 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-signal-400/40 bg-night-950/95 px-2.5 py-1 font-display text-xs font-bold tabular-nums text-signal-300 shadow-lg shadow-signal-500/20"
          style={{ left: `${previewPct}%` }}
        >
          {formatTime(preview ?? shown)}
          {!scrubbing && hoverTime !== null && Math.abs(hoverTime - progress) >= 1 && (
            <span className="ml-1.5 text-mist-500">{deltaLabel(hoverTime - progress)}</span>
          )}
        </div>
      )}

      <div
        ref={trackRef}
        role="slider"
        tabIndex={active ? 0 : -1}
        data-focusable={active ? 'true' : undefined}
        aria-label="Barra de progresso do vídeo"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(shown)}
        aria-valuetext={`${formatTime(shown)} de ${formatTime(duration)}`}
        aria-disabled={!active}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finish(e, true)}
        onPointerCancel={(e) => finish(e, false)}
        onPointerLeave={() => { if (!scrubbing) setHoverTime(null); }}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); setHoverTime(null); }}
        className={`relative flex h-6 touch-none items-center rounded-xl outline-none focus:[transform:none] ${
          active ? 'cursor-pointer' : 'cursor-default opacity-50'
        }`}
      >
        <div
          className={`relative w-full overflow-hidden rounded-full bg-white/15 transition-all duration-200 ${
            big ? 'h-2.5' : 'h-1.5'
          }`}
        >
          <div className="absolute inset-y-0 left-0 bg-white/25" style={{ width: `${bufPct}%` }} />
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #38E8FF, #FF2E9A)' }}
          />
        </div>
        <span
          className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-all duration-200"
          style={{
            left: `${pct}%`,
            width: big ? 18 : 12,
            height: big ? 18 : 12,
            boxShadow: big
              ? '0 0 0 4px rgba(56,232,255,.25), 0 0 18px rgba(255,46,154,.55)'
              : '0 0 10px rgba(56,232,255,.45)',
          }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-3 text-xs font-medium tabular-nums text-mist-500">
        <span className={scrubbing ? 'text-signal-300' : undefined}>{formatTime(shown)}</span>
        {scrubbing ? (
          <span className="text-[11px] font-semibold text-signal-300">
            Solte para ir a {formatTime(scrubTime)}
          </span>
        ) : focused ? (
          <span className="text-[11px] text-mist-700">
            <span className="kbd">←</span> <span className="kbd">→</span> 10s · Shift 30s · Home início
          </span>
        ) : null}
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}