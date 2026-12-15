import type { ContentItem } from './llm/llmClient';
import type { Daypart, ViewingContext } from './contextAnalyzer';

export interface ScoredContent {
  content: ContentItem;
  heuristicScore: number;
  signals: {
    genre: number;
    mood: number;
    daypart: number;
    duration: number;
    popularity: number;
  };
}

const WEIGHTS = { genre: 0.35, mood: 0.25, daypart: 0.15, duration: 0.1, popularity: 0.15 };

const DAYPART_GENRES: Record<Daypart, string[]> = {
  madrugada: ['drama', 'experimental', 'documentario'],
  manha: ['noticias', 'esporte', 'familia'],
  tarde: ['animacao', 'comedia', 'aventura', 'familia'],
  primetime: ['cinema', 'drama', 'ficcao-cientifica', 'acao'],
  late: ['documentario', 'drama', 'noticias'],
};

const DAYPART_MAX_DURATION: Record<Daypart, number> = {
  madrugada: 40,
  manha: 30,
  tarde: 60,
  primetime: 120,
  late: 60,
};

function isAvailable(item: ContentItem, hour: number): boolean {
  if (item.sourceType !== 'broadcast' || !item.broadcastWindow) return true;
  const { startHour, endHour } = item.broadcastWindow;
  return hour >= startHour && hour < endHour;
}

function genreAffinity(item: ContentItem, favorites: string[]): number {
  if (favorites.length === 0) return 0.5;
  const hits = item.genres.filter((genre) => favorites.includes(genre)).length;
  return Math.min(1, hits / Math.min(favorites.length, 3));
}

function durationFit(item: ContentItem, daypart: Daypart): number {
  const max = DAYPART_MAX_DURATION[daypart];
  if (item.durationMinutes <= max) return 1;
  return Math.max(0, 1 - (item.durationMinutes - max) / max);
}

export function scoreAndFilter(
  catalog: ContentItem[],
  context: ViewingContext,
  candidateLimit = 12
): ScoredContent[] {
  const daypartGenres = DAYPART_GENRES[context.daypart];

  return catalog
    .filter((item) => item.ageRating <= context.ageRatingLimit)
    .filter((item) => isAvailable(item, context.hour))
    .map((item) => {
      const signals = {
        genre: genreAffinity(item, context.favoriteGenres),
        mood: item.moodTags.includes(context.mood) ? 1 : 0.25,
        daypart: item.genres.some((genre) => daypartGenres.includes(genre)) ? 1 : 0.3,
        duration: durationFit(item, context.daypart),
        popularity: item.popularity,
      };

      const heuristicScore =
        signals.genre * WEIGHTS.genre +
        signals.mood * WEIGHTS.mood +
        signals.daypart * WEIGHTS.daypart +
        signals.duration * WEIGHTS.duration +
        signals.popularity * WEIGHTS.popularity;

      return { content: item, heuristicScore: Number(heuristicScore.toFixed(4)), signals };
    })
    .sort((a, b) => b.heuristicScore - a.heuristicScore)
    .slice(0, candidateLimit);
}