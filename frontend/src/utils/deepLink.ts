export interface ParsedDeepLink {
  kind: 'tune' | 'play';
  channel?: string;
  provider?: string;
  contentId?: string;
}

// Formato: sintonia://tune?channel=ch-001 ou sintonia://play?provider=netflix&id=tt123
export function parseDeepLink(uri: string): ParsedDeepLink {
  try {
    const url = new URL(uri);
    const host = url.hostname; // 'tune' ou 'play'

    if (host === 'tune') {
      return { kind: 'tune', channel: url.searchParams.get('channel') ?? undefined };
    }
    if (host === 'play') {
      return {
        kind: 'play',
        provider: url.searchParams.get('provider') ?? undefined,
        contentId: url.searchParams.get('id') ?? undefined,
      };
    }
    throw new Error(`Deep link desconhecido: ${host}`);
  } catch {
    return { kind: 'play' }; // fallback seguro
  }
}

export function buildDeepLink(kind: 'tune' | 'play', params: Record<string, string>): string {
  const query = new URLSearchParams(params).toString();
  return `sintonia://${kind}?${query}`;
}