import type { Mood, SourceType, Transition } from './content';

export type { Mood, SourceType, Transition } from './content';

export interface ViewingContext {
  profileId: string;
  mood: Mood;
  daypart: string;
  dayType: string;
  hour: number;
  isoTimestamp: string;
}

export interface QueueItem {
  position: number;
  id: string;
  title: string;
  sourceType: SourceType;
  transition: Transition;
  score: number;
  reason: string;
  deepLink: string;
  mediaUrl: string;
  posterUrl?: string;
}

export interface EngineInfo {
  llm: { used: boolean; model: string };
  hybrid: { candidatesCount: number };
}

export interface RecommendationResponse {
  queueId: string;
  generatedAt: string;
  context: ViewingContext;
  engine: EngineInfo;
  queue: QueueItem[];
}