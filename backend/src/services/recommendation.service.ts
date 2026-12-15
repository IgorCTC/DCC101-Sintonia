import catalogData from '../data/catalog.json';
import { analyzeContext, MOODS, type Mood, type Profile } from '../ai/contextAnalyzer';
import { scoreAndFilter } from '../ai/hybridRecommender';
import { buildQueue } from '../ai/queueBuilder';
import { OpenAIClient } from '../ai/llm/openaiClient';
import type { ContentItem, LLMClient } from '../ai/llm/llmClient';

export { MOODS };
export type { Mood };

const catalog = catalogData as ContentItem[];

// Hard coding assumido da PoC: perfis fixos em memória (documentado em docs/decisoes.md).
export const PROFILES: Profile[] = [
  {
    id: 'profile-1',
    name: 'Perfil Demo',
    favoriteGenres: ['ficcao-cientifica', 'aventura', 'documentario'],
    preferredMood: 'focado',
    ageRatingLimit: 18,
  },
  {
    id: 'profile-2',
    name: 'Perfil Infantil',
    favoriteGenres: ['animacao', 'familia', 'comedia'],
    preferredMood: 'animado',
    ageRatingLimit: 10,
  },
  {
    id: 'profile-3',
    name: 'Perfil Noite',
    favoriteGenres: ['drama', 'cinema', 'noticias'],
    preferredMood: 'relaxar',
    ageRatingLimit: 16,
  },
];

const llmClient: LLMClient = new OpenAIClient();

export class ProfileNotFoundError extends Error {
  constructor(profileId: string) {
    super(`Perfil não encontrado: ${profileId}`);
    this.name = 'ProfileNotFoundError';
  }
}

export interface RecommendationInput {
  profileId: string;
  mood?: Mood;
  limit?: number;
}

export function listProfiles(): Profile[] {
  return PROFILES;
}

export function listCatalog(): ContentItem[] {
  return catalog;
}

export async function generateRecommendationQueue(input: RecommendationInput) {
  const limit = input.limit ?? 8;

  const profile = PROFILES.find((item) => item.id === input.profileId);
  if (!profile) throw new ProfileNotFoundError(input.profileId);

  // 1. Contexto: quem está assistindo, que horas são, qual o humor.
  const context = analyzeContext(profile, input.mood);

  // 2. Recomendação híbrida: filtra grade/catálogo e pontua candidatos.
  const candidates = scoreAndFilter(catalog, context, 12);

  // 3. LLM: reordena e gera a justificativa em linguagem natural.
  const ranking = await llmClient.rank(
    candidates.map((entry) => entry.content),
    context,
    limit
  );

  // 4. Fila contínua, pronta para o Persistent Media Player.
  const queue = buildQueue(candidates, ranking, context, limit);

  return {
    queueId: `queue-${context.profileId}-${Date.now()}`,
    generatedAt: context.isoTimestamp,
    context,
    engine: {
      hybrid: true,
      candidates: candidates.length,
      llm: { used: ranking.used, model: ranking.model },
    },
    queue,
  };
}