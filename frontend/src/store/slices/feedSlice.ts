import type  { StateCreator } from 'zustand';
import type { QueueItem, RecommendationResponse } from '../../types/recommendation';

export interface FeedSlice {
  queue: QueueItem[];
  currentIndex: number;
  isLoading: boolean;
  error: string | null;
  engineInfo: RecommendationResponse['engine'] | null;
  isOfflineMode: boolean;
  setQueue: (response: RecommendationResponse) => void;
  setFallbackQueue: (queue: QueueItem[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  advanceQueue: () => void;
}

export const createFeedSlice: StateCreator<FeedSlice> = (set) => ({
  queue: [],
  currentIndex: 0,
  isLoading: false,
  error: null,
  engineInfo: null,
  isOfflineMode: false,
  setQueue: (response) => set({
    queue: response.queue,
    currentIndex: 0,
    engineInfo: response.engine,
    isOfflineMode: false,
  }),
  setFallbackQueue: (queue) => set({ queue, isOfflineMode: true }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  advanceQueue: () => set((state) => ({
    currentIndex: Math.min(state.currentIndex + 1, state.queue.length - 1),
  })),
});