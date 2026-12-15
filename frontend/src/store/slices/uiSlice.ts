import type { StateCreator } from 'zustand';

export type Page = 'profiles' | 'home' | 'watching';

export interface UiSlice {
  page: Page;
  navigate: (page: Page) => void;
}

export const createUiSlice: StateCreator<UiSlice> = (set) => ({
  page: 'profiles', // demo começa em "Quem está assistindo?"
  navigate: (page) => set({ page }),
});