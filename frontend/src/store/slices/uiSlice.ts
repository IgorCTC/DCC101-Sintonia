import type { StateCreator } from 'zustand';
import type { Profile } from '../../types/profile';
import { setSoundEnabled } from '../../utils/sound';

export type Page = 'profiles' | 'home' | 'watching';
export type EditingTarget = Profile | 'new' | null;

export interface UiSlice {
  page: Page;
  editing: EditingTarget;
  soundOn: boolean;
  navigate: (page: Page) => void;
  setEditing: (target: EditingTarget) => void;
  toggleSound: () => void;
}

export const createUiSlice: StateCreator<UiSlice> = (set, get) => ({
  page: 'profiles',
  editing: null,
  soundOn: true,
  navigate: (page) => set({ page }),
  setEditing: (editing) => set({ editing }),
  toggleSound: () => {
    const v = !get().soundOn;
    setSoundEnabled(v);
    set({ soundOn: v });
  },
});