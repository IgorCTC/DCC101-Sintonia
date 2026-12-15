type Direction = 'up' | 'down' | 'left' | 'right';

const SELECTOR = '[data-focusable="true"]:not([disabled])';

function mapKey(key: string): Direction | null {
  switch (key) {
    case 'ArrowUp': return 'up';
    case 'ArrowDown': return 'down';
    case 'ArrowLeft': return 'left';
    case 'ArrowRight': return 'right';
    default: return null;
  }
}

function isTyping(el: Element | null): boolean {
  const tag = el?.tagName;
  return (
    tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
    (el as HTMLElement | null)?.isContentEditable === true
  );
}

function center(r: DOMRect) {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function findNext(current: HTMLElement, all: HTMLElement[], dir: Direction): HTMLElement | null {
  const a = center(current.getBoundingClientRect());
  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of all) {
    if (el === current) continue;
    const b = center(el.getBoundingClientRect());
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    let primary: number;
    let cross: number;
    switch (dir) {
      case 'right': primary = dx; cross = Math.abs(dy); break;
      case 'left': primary = -dx; cross = Math.abs(dy); break;
      case 'down': primary = dy; cross = Math.abs(dx); break;
      case 'up': primary = -dy; cross = Math.abs(dx); break;
    }
    if (primary < 8) continue;
    const score = primary + cross * 2.2;
    if (score < bestScore) {
      best = el;
      bestScore = score;
    }
  }
  return best;
}

export function handleDpadNavigation(event: KeyboardEvent): void {
  const dir = mapKey(event.key);
  if (!dir) return;
  if (isTyping(document.activeElement)) return;

  const all = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
    (el) => !el.closest('[data-hidden="true"]') && el.getBoundingClientRect().width > 0,
  );
  if (all.length === 0) return;

  const current = document.activeElement as HTMLElement | null;
  if (!current || !current.matches(SELECTOR)) {
    event.preventDefault();
    all[0].focus();
    return;
  }
  const next = findNext(current, all, dir);
  if (next) {
    event.preventDefault();
    next.focus();
  }
}