import type { ContentItem } from './llmClient';
import type { ViewingContext } from '../contextAnalyzer';

export const SYSTEM_PROMPT = [
  'Você é o motor de recomendação do Sintonia, um agente de TV 3.0.',
  'Seu objetivo é reduzir a fadiga de escolha montando uma fila contínua de conteúdo.',
  'A fila mistura TV aberta (broadcast) e streaming (vod) sem menus.',
  'Considere horário, humor e preferências do perfil.',
  'Responda APENAS com JSON válido, sem markdown e sem texto extra.',
].join(' ');

export function buildRankingPrompt(
  candidates: ContentItem[],
  context: ViewingContext,
  limit: number
): string {
  const compactCandidates = candidates.map((item) => ({
    id: item.id,
    title: item.title,
    synopsis: item.synopsis.slice(0, 140),
    sourceType: item.sourceType,
    genres: item.genres,
    moodTags: item.moodTags,
    durationMinutes: item.durationMinutes,
    popularity: item.popularity,
  }));

  return JSON.stringify(
    {
      instrucao: `Ordene os candidatos do mais ao menos adequado e escolha até ${limit}. Justifique cada escolha em português, em uma frase curta.`,
      formato_saida: {
        items: [{ id: 'string', score: 'number entre 0 e 1', reason: 'string' }],
      },
      contexto: {
        perfil: context.profileName,
        generos_favoritos: context.favoriteGenres,
        humor: context.mood,
        faixa_horaria: context.daypart,
        hora: context.hour,
        tipo_dia: context.dayType,
      },
      candidatos: compactCandidates,
    },
    null,
    2
  );
}