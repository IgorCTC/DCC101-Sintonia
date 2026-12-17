import type {
  ContentItem,
  LLMClient,
  LLMRankedItem,
  LLMRankingResult,
} from './llmClient';
import type { ViewingContext } from '../contextAnalyzer';
import { SYSTEM_PROMPT, buildRankingPrompt } from './prompts';

function getConfig() {
  return {
    apiKey: process.env.OPENAI_API_KEY ?? '',
    baseUrl: process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
    model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
    timeoutMs: Number(process.env.LLM_TIMEOUT_MS ?? 12000),
  };
}
function extractJson(raw: string): string {
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first !== -1 && last !== -1 && last > first) {
    text = text.slice(first, last + 1);
  }
  return text;
}

function heuristicFallback(
  candidates: ContentItem[],
  limit: number,
  model: string
): LLMRankingResult {
  return {
    used: false,
    model,
    items: candidates.slice(0, limit).map((item, index) => ({
      id: item.id,
      score: Math.max(0.1, 1 - index * 0.05),
      reason: 'Selecionado por afinidade de gênero, humor e faixa horária (motor híbrido).',
    })),
  };
}

export class OpenAIClient implements LLMClient {
  async rank(
    candidates: ContentItem[],
    context: ViewingContext,
    limit: number
  ): Promise<LLMRankingResult> {
    const { apiKey, baseUrl, model, timeoutMs } = getConfig();

    if (!apiKey || candidates.length === 0) {
      return heuristicFallback(candidates, limit, model);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const body: Record<string, unknown> = {
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildRankingPrompt(candidates, context, limit) },
      ],
    };
    
    if (process.env.LLM_RESPONSE_FORMAT === 'json_object') {
      body.response_format = { type: 'json_object' };
    }
    
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        
        signal: controller.signal,
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`LLM respondeu ${response.status}`);
      }

      const payload = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };

      const raw = payload.choices?.[0]?.message?.content ?? '{}';
      const parsed = JSON.parse(extractJson(raw)) as { items?: LLMRankedItem[] };
      const validIds = new Set(candidates.map((item) => item.id));

      const items = (parsed.items ?? [])
        .filter((item) => validIds.has(item.id))
        .map((item) => ({
          id: item.id,
          score: Math.min(1, Math.max(0, Number(item.score) || 0)),
          reason: String(item.reason ?? '').trim() || 'Recomendado pelo agente Sintonia.',
        }));

      if (items.length === 0) {
        throw new Error('LLM não retornou itens válidos');
      }

      return { items, model, used: true };
    } catch (error) {
      console.warn('[openaiClient] Falha no LLM, usando motor híbrido:', error);
      return heuristicFallback(candidates, limit, model);
    } finally {
      clearTimeout(timeout);
    }
  }
}