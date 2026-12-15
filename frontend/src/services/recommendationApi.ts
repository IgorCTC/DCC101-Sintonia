import { apiFetch } from './apiClient';
import type { RecommendationResponse } from '../types/recommendation';
import type { Mood } from '../types/content';

interface RecommendationParams {
  profileId: string;
  mood?: Mood;
  limit?: number;
}

export async function fetchRecommendations(params: RecommendationParams): Promise<RecommendationResponse> {
  const searchParams = new URLSearchParams({ profileId: params.profileId });
  if (params.mood) searchParams.set('mood', params.mood);
  if (params.limit) searchParams.set('limit', String(params.limit));

  return apiFetch<RecommendationResponse>(`/recommendations?${searchParams.toString()}`);
}