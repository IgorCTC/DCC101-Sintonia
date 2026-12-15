import type  { StateCreator } from 'zustand';
import type { QueueItem } from '../../types/recommendation';
import type { Transition } from '../../types/content';


export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface PlayerSlice {
  currentItem: QueueItem | null;
  playerState: PlayerState;
  isTransitioning: boolean;
  transitionType: Transition | null;
  setSource: (item: QueueItem) => void;
  setPlayerState: (state: PlayerState) => void;
  setTransitioning: (transitioning: boolean, type?: Transition | null) => void;
  skipToNext: () => void;
}

export const createPlayerSlice: StateCreator<PlayerSlice> = (set) => ({
  currentItem: null,
  playerState: 'idle',
  isTransitioning: false,
  transitionType: null,
  setSource: (item) => set({ currentItem: item, playerState: 'loading', isTransitioning: true, transitionType: item.transition }),
  setPlayerState: (state) => set({ playerState: state }),
  setTransitioning: (transitioning, type) => set({ isTransitioning: transitioning, transitionType: type ?? null }),
  skipToNext: () => set({ playerState: 'loading' }), // feedSlice avança a posição
});