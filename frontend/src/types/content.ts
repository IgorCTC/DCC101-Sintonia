export type SourceType = 'vod' | 'broadcast';
export type Transition = 'open-app' | 'tune';
export type Mood = 'neutro' | 'animado' | 'relaxar' | 'focado' | 'nostalgico';

export interface BroadcastWindow {
  startHour: number;
  endHour: number;
}

export interface ContentItem {
  id: string;
  title: string;
  sourceType: SourceType;
  genres: string[];
  moodTags: Mood[];
  ageRating: number;
  popularity: number;
  durationMinutes?: number;
  broadcastWindow?: BroadcastWindow;
  deepLink: string;
  mediaUrl: string;
  posterUrl?: string;
}