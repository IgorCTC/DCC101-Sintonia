import { useCallback } from 'react';
import { useAppStore } from '../store';
import { parseDeepLink } from '../utils/deepLink';
import { sfx } from '../utils/sound';
import type { QueueItem } from '../types/recommendation';

export function useDeepLink() {
  const navigateToItem = useCallback((item: QueueItem) => {
    const parsed = parseDeepLink(item.deepLink);
    const s = useAppStore.getState();
    s.setSource(item);
    s.navigate('watching');
    if (parsed.kind === 'tune') sfx.zap();
    else sfx.select();
  }, []);

  return { navigateToItem };
}