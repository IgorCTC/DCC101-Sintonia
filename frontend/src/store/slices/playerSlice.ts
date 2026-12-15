import type { StateCreator } from 'zustand';
import type { QueueItem } from '../../types/recommendation';
import type { Transition } from '../../types/content';

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface PlayerSlice {
  currentItem: QueueItem | null;
  playerState: PlayerState;
  isTransitioning: boolean;
  transitionType: Transition | null;
  progress: number;
  duration: number;
  setSource: (item: QueueItem) => void;
  setPlayerState: (state: PlayerState) => void;
  setTransitioning: (v: boolean) => void;
  setProgress: (time: number, duration: number) => void;
}

export const createPlayerSlice: StateCreator<PlayerSlice> = (set) => ({
  currentItem: null,
  playerState: 'idle',
  isTransitioning: false,
  transitionType: null,
  progress: 0,
  duration: 0,
  setSource: (item) =>
    set({
      currentItem: item,
      playerState: 'loading',
      isTransitioning: true,
      transitionType: item.transition,
      progress: 0,
      duration: 0,
    }),
  setPlayerState: (state) => set({ playerState: state }),
  setTransitioning: (v) => set({ isTransitioning: v }),
  setProgress: (time, duration) => set({ progress: time, duration }),
});