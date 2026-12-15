import type { StateCreator } from 'zustand';
import type { QueueItem, RecommendationResponse, EngineInfo } from '../../types/recommendation';

export interface FeedSlice {
  queue: QueueItem[];
  currentIndex: number;
  queueKey: string | null;
  isLoading: boolean;
  error: string | null;
  engineInfo: EngineInfo | null;
  isOfflineMode: boolean;
  setQueue: (response: RecommendationResponse, key: string) => void;
  setFallbackQueue: (queue: QueueItem[], key: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentIndex: (index: number) => void;
}

export const createFeedSlice: StateCreator<FeedSlice> = (set) => ({
  queue: [],
  currentIndex: 0,
  queueKey: null,
  isLoading: false,
  error: null,
  engineInfo: null,
  isOfflineMode: false,
  setQueue: (response, key) =>
    set({
      queue: response.queue,
      currentIndex: 0,
      queueKey: key,
      engineInfo: response.engine,
      isOfflineMode: false,
    }),
  setFallbackQueue: (queue, key) =>
    set({ queue, currentIndex: 0, queueKey: key, isOfflineMode: true, engineInfo: null }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setCurrentIndex: (index) => set({ currentIndex: index }),
});