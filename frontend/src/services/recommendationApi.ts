export interface RecommendationItem {
  id: string;
  title: string;
  sourceType: 'vod' | 'broadcast';
  app?: string;
  channel?: number;
  deepLink: string;
  reason: string;
}

export interface RecommendationResponse {
  profileId: string;
  mood: string;
  generatedAt: string;
  source: string;
  queue: RecommendationItem[];
}

export async function getRecommendations(
  profileId: string,
  mood?: string
): Promise<RecommendationResponse> {
  const params = new URLSearchParams({
    profileId,
    mood: mood ?? 'neutro',
  });

  const response = await fetch(`/api/recommendations?${params.toString()}`);

  if (!response.ok) {
    throw new Error('Erro ao buscar recomendações');
  }

  return response.json();
}