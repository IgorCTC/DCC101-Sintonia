// Navegação D-pad estilo TV (D16)
type Direction = 'up' | 'down' | 'left' | 'right';

const FOCUSABLE_SELECTOR = '[data-focusable="true"]';

export function handleDpadNavigation(event: KeyboardEvent): void {
  const direction = mapKeyToDirection(event.key);
  if (!direction) return;

  const focused = document.activeElement as HTMLElement;
  if (!focused?.hasAttribute('data-focusable')) return;

  event.preventDefault();
  const next = findNextFocusable(focused, direction);
  next?.focus();
}

function mapKeyToDirection(key: string): Direction | null {
  switch (key) {
    case 'ArrowUp': return 'up';
    case 'ArrowDown': return 'down';
    case 'ArrowLeft': return 'left';
    case 'ArrowRight': return 'right';
    default: return null;
  }
}

function findNextFocusable(current: HTMLElement, direction: Direction): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  const currentRect = current.getBoundingClientRect();

  let best: HTMLElement | null = null;
  let bestDistance = Infinity;

  for (const el of all) {
    if (el === current) continue;
    const rect = el.getBoundingClientRect();
    const distance = getDistanceInDirection(currentRect, rect, direction);
    if (distance !== null && distance < bestDistance) {
      best = el;
      bestDistance = distance;
    }
  }
  return best;
}

function getDistanceInDirection(from: DOMRect, to: DOMRect, dir: Direction): number | null {
  switch (dir) {
    case 'right': return to.left >= from.right ? to.left - from.right : null;
    case 'left': return from.left >= to.right ? from.left - to.right : null;
    case 'down': return to.top >= from.bottom ? to.top - from.bottom : null;
    case 'up': return from.top >= to.bottom ? from.top - to.bottom : null;
  }
}