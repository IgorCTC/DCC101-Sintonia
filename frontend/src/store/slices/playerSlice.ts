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
  buffered: number;
  controlsVisible: boolean;
  setSource: (item: QueueItem) => void;
  setPlayerState: (state: PlayerState) => void;
  setTransitioning: (v: boolean) => void;
  setProgress: (time: number, duration: number, buffered?: number) => void;
  setControlsVisible: (v: boolean) => void;
}

export const createPlayerSlice: StateCreator<PlayerSlice> = (set, get) => ({
  currentItem: null,
  playerState: 'idle',
  isTransitioning: false,
  transitionType: null,
  progress: 0,
  duration: 0,
  buffered: 0,
  controlsVisible: true,
  setSource: (item) =>
    set({
      currentItem: item,
      playerState: 'loading',
      isTransitioning: true,
      transitionType: item.transition,
      progress: 0,
      duration: 0,
      buffered: 0,
      controlsVisible: true,
    }),
  setPlayerState: (state) => set({ playerState: state }),
  setTransitioning: (v) => set({ isTransitioning: v }),
  setProgress: (time, duration, buffered) =>
    set({ progress: time, duration, buffered: buffered ?? get().buffered }),
  setControlsVisible: (v) => set({ controlsVisible: v }),
});