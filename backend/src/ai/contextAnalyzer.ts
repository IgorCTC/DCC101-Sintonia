export const MOODS = ['neutro', 'animado', 'relaxar', 'focado', 'nostalgico'] as const;
export type Mood = (typeof MOODS)[number];

export type Daypart = 'madrugada' | 'manha' | 'tarde' | 'primetime' | 'late';

export interface Profile {
  id: string;
  name: string;
  favoriteGenres: string[];
  preferredMood: Mood;
  ageRatingLimit: number;
}

export interface ViewingContext {
  profileId: string;
  profileName: string;
  favoriteGenres: string[];
  ageRatingLimit: number;
  mood: Mood;
  daypart: Daypart;
  dayType: 'weekday' | 'weekend';
  hour: number;
  isoTimestamp: string;
}

const DEFAULT_MOOD_BY_DAYPART: Record<Daypart, Mood> = {
  madrugada: 'relaxar',
  manha: 'focado',
  tarde: 'animado',
  primetime: 'relaxar',
  late: 'nostalgico',
};

function resolveDaypart(hour: number): Daypart {
  if (hour < 6) return 'madrugada';
  if (hour < 12) return 'manha';
  if (hour < 18) return 'tarde';
  if (hour < 23) return 'primetime';
  return 'late';
}

export function analyzeContext(
  profile: Profile,
  moodOverride?: Mood,
  now: Date = new Date()
): ViewingContext {
  const hour = now.getHours();
  const daypart = resolveDaypart(hour);
  const weekday = now.getDay();

  return {
    profileId: profile.id,
    profileName: profile.name,
    favoriteGenres: profile.favoriteGenres,
    ageRatingLimit: profile.ageRatingLimit,
    mood: moodOverride ?? profile.preferredMood ?? DEFAULT_MOOD_BY_DAYPART[daypart],
    daypart,
    dayType: weekday === 0 || weekday === 6 ? 'weekend' : 'weekday',
    hour,
    isoTimestamp: now.toISOString(),
  };
}