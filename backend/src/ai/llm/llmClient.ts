import type { ViewingContext } from '../contextAnalyzer';

export type SourceType = 'vod' | 'broadcast';

export interface ContentItem {
  id: string;
  title: string;
  synopsis: string;
  sourceType: SourceType;
  provider: string;
  channel?: number;
  genres: string[];
  moodTags: string[];
  durationMinutes: number;
  ageRating: number;
  popularity: number;
  releaseYear: number;
  deepLink: string;
  mediaUrl: string;
  poster?: string;
  broadcastWindow?: { startHour: number; endHour: number };
}

export interface LLMRankedItem {
  id: string;
  score: number;
  reason: string;
}

export interface LLMRankingResult {
  items: LLMRankedItem[];
  model: string;
  used: boolean;
}

export interface LLMClient {
  rank(
    candidates: ContentItem[],
    context: ViewingContext,
    limit: number
  ): Promise<LLMRankingResult>;
}