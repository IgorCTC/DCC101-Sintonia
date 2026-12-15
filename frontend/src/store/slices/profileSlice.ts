import type { StateCreator } from 'zustand';
import type { Profile } from '../../types/profile';
import type { Mood } from '../../types/content';

const SEED_PROFILES: Profile[] = [
  { id: 'p-isadora', name: 'Isadora', favoriteGenres: ['drama', 'romance'], preferredMood: 'relaxar', ageRatingLimit: 14, avatarHue: 1 },
  { id: 'p-igor', name: 'Igor', favoriteGenres: ['ficção científica', 'ação'], preferredMood: 'animado', ageRatingLimit: 16, avatarHue: 0 },
  { id: 'p-filipe', name: 'Filipe', favoriteGenres: ['documentário', 'esporte'], preferredMood: 'focado', ageRatingLimit: 12, avatarHue: 2 },
];

export const GUEST_PROFILE: Profile = {
  id: 'guest', name: 'Visitante', favoriteGenres: [], preferredMood: 'neutro', ageRatingLimit: 12, avatarHue: 4,
};

export interface ProfileSlice {
  profiles: Profile[];
  activeProfile: Profile | null;
  moodOverride: Mood | null;
  setProfiles: (profiles: Profile[]) => void;
  setActiveProfile: (profile: Profile) => void;
  setMoodOverride: (mood: Mood | null) => void;
  addProfile: (profile: Profile) => void;
  updateProfile: (profile: Profile) => void;
  removeProfile: (id: string) => void;
}

export const createProfileSlice: StateCreator<ProfileSlice> = (set) => ({
  profiles: SEED_PROFILES,
  activeProfile: null,
  moodOverride: null,
  setProfiles: (profiles) => set({ profiles }),
  setActiveProfile: (profile) => set({ activeProfile: profile, moodOverride: null }),
  setMoodOverride: (mood) => set({ moodOverride: mood }),
  addProfile: (profile) => set((s) => ({ profiles: [...s.profiles, profile] })),
  updateProfile: (profile) =>
    set((s) => ({
      profiles: s.profiles.map((p) => (p.id === profile.id ? profile : p)),
      activeProfile: s.activeProfile?.id === profile.id ? profile : s.activeProfile,
    })),
  removeProfile: (id) =>
    set((s) => ({
      profiles: s.profiles.filter((p) => p.id !== id),
      activeProfile: s.activeProfile?.id === id ? null : s.activeProfile,
    })),
});