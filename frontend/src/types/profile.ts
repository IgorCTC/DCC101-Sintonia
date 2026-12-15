import type { Mood } from "./content";

export interface Profile {
  id: string;
  name: string;
  favoriteGenres: string[];
  preferredMood: Mood;
  ageRatingLimit: number;
  avatarUrl?: string;
  avatarHue?: number;
}