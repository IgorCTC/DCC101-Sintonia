import { create } from 'zustand';
import { createProfileSlice, type ProfileSlice } from './slices/profileSlice';
import { createPlayerSlice, type PlayerSlice } from './slices/playerSlice';
import { createFeedSlice, type FeedSlice } from './slices/feedSlice';
import { createUiSlice, type UiSlice } from './slices/uiSlice';

export type AppStore = ProfileSlice & PlayerSlice & FeedSlice & UiSlice;

export const useAppStore = create<AppStore>()((...a) => ({
  ...createProfileSlice(...a),
  ...createPlayerSlice(...a),
  ...createFeedSlice(...a),
  ...createUiSlice(...a),
}));