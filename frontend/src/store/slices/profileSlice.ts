import type { StateCreator } from 'zustand';
import type { Profile } from '../../types/profile';
import type { Mood } from '../../types/content';

export interface ProfileSlice {
  profiles: Profile[];
  activeProfile: Profile | null;
  moodOverride: Mood | null;
  setProfiles: (profiles: Profile[]) => void;
  setActiveProfile: (profile: Profile) => void;
  setMoodOverride: (mood: Mood | null) => void;
}

export const createProfileSlice: StateCreator<ProfileSlice> = (set) => ({
  profiles: [],
  activeProfile: null,
  moodOverride: null,
  setProfiles: (profiles) => set({ profiles }),
  setActiveProfile: (profile) => set({ activeProfile: profile, moodOverride: null }),
  setMoodOverride: (mood) => set({ moodOverride: mood }),
});