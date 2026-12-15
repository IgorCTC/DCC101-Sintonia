import type { ContentItem, LLMRankingResult, SourceType } from './llm/llmClient';
import type { ViewingContext } from './contextAnalyzer';
import type { ScoredContent } from './hybridRecommender';

export interface QueueItem {
  position: number;
  id: string;
  title: string;
  synopsis: string;
  sourceType: SourceType;
  provider: string;
  channel?: number;
  genres: string[];
  durationMinutes: number;
  poster?: string;
  deepLink: string;
  mediaUrl: string;
  transition: 'tune' | 'open-app';
  score: number;
  reason: string;
}

const LLM_WEIGHT = 0.6;
const HEURISTIC_WEIGHT = 0.4;
const MAX_SAME_SOURCE_IN_A_ROW = 2;

function fallbackReason(content: ContentItem, context: ViewingContext): string {
  return `Compatível com o humor "${context.mood}" na faixa ${context.daypart}.`;
}

export function buildQueue(
  scored: ScoredContent[],
  ranking: LLMRankingResult,
  context: ViewingContext,
  limit: number
): QueueItem[] {
  const llmById = new Map(ranking.items.map((item) => [item.id, item]));

  const merged = scored
    .map((entry) => {
      const llmItem = llmById.get(entry.content.id);
      const llmScore = llmItem?.score ?? entry.heuristicScore * 0.5;
      const finalScore = llmScore * LLM_WEIGHT + entry.heuristicScore * HEURISTIC_WEIGHT;

      return {
        content: entry.content,
        finalScore,
        reason: llmItem?.reason ?? fallbackReason(entry.content, context),
      };
    })
    .sort((a, b) => b.finalScore - a.finalScore);

  const picked: typeof merged = [];
  const deferred: typeof merged = [];

  for (const candidate of merged) {
    if (picked.length >= limit) break;

    const lastTwo = picked.slice(-MAX_SAME_SOURCE_IN_A_ROW);
    const wouldRepeat =
      lastTwo.length === MAX_SAME_SOURCE_IN_A_ROW &&
      lastTwo.every((p) => p.content.sourceType === candidate.content.sourceType);

    if (wouldRepeat) deferred.push(candidate);
    else picked.push(candidate);
  }

  for (const candidate of deferred) {
    if (picked.length >= limit) break;
    picked.push(candidate);
  }

  return picked.map((entry, index) => ({
    position: index + 1,
    id: entry.content.id,
    title: entry.content.title,
    synopsis: entry.content.synopsis,
    sourceType: entry.content.sourceType,
    provider: entry.content.provider,
    channel: entry.content.channel,
    genres: entry.content.genres,
    durationMinutes: entry.content.durationMinutes,
    poster: entry.content.poster,
    deepLink: entry.content.deepLink,
    mediaUrl: entry.content.mediaUrl,
    transition: entry.content.sourceType === 'broadcast' ? 'tune' : 'open-app',
    score: Number(entry.finalScore.toFixed(4)),
    reason: entry.reason,
  }));
}