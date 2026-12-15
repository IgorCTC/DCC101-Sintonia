import { useCallback } from 'react';
import { useAppStore } from '../store';
import { useRecommendation } from './useRecommendation';
import { sfx } from '../utils/sound';

export function useZap() {
  const { loadQueue } = useRecommendation();

  const playAt = useCallback((index: number): boolean => {
    const s = useAppStore.getState();
    const item = s.queue[index];
    if (!item) return false;
    s.setCurrentIndex(index);
    s.setSource(item);
    s.navigate('watching');
    sfx.zap();
    return true;
  }, []);

  const next = useCallback(async (): Promise<boolean> => {
    const s = useAppStore.getState();
    const ci = s.currentItem;
    const idx = ci ? s.queue.findIndex((q) => q.id === ci.id) : -1;
    const base = idx >= 0 ? idx : s.currentIndex;
    if (base < s.queue.length - 1) return playAt(base + 1);
    const ok = await loadQueue();
    if (!ok) return false;
    return playAt(0);
  }, [loadQueue, playAt]);

  const previous = useCallback((): boolean => {
    const s = useAppStore.getState();
    const ci = s.currentItem;
    const idx = ci ? s.queue.findIndex((q) => q.id === ci.id) : -1;
    const base = idx >= 0 ? idx : s.currentIndex;
    return base > 0 ? playAt(base - 1) : false;
  }, [playAt]);

  return { next, previous, playAt };
}