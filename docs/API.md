# API Sintonia — Contrato da Prova de Conceito

API HTTP/JSON do backend Node.js do Sintonia. Alimenta o feed contínuo de recomendação
exibido pelo frontend React que simula o ambiente da TV 3.0.

| Campo | Valor |
|---|---|
| Versão | PoC v0.1 (sem prefixo de versão na URL) |
| Base URL (dev) | `http://localhost:3001` |
| Base URL (pelo frontend) | `/api` (proxy do Vite) |
| Formato | `application/json; charset=utf-8` |
| Autenticação | Nenhuma (limitação declarada da PoC) |
| Última atualização | 2026-12-15 |

Decisões de arquitetura e limitações: [`docs/decisoes.md`](docs/decisoes.md)

---

## 1. Convenções

- Todas as rotas ficam sob o prefixo `/api`.
- Campos em `camelCase`; enums em `kebab-case` ou minúsculas, conforme tabelas abaixo.
- Datas em ISO 8601 UTC (`2026-12-15T23:00:00.000Z`).
- A hora local (`context.hour`) usa o fuso do **servidor**, pois a faixa horária é contextual.
- Métodos: apenas `GET` nesta PoC. Não há efeitos colaterais nem persistência.
- CORS liberado (`cors()`), como rede de segurança além do proxy do Vite.
- Erros seguem sempre o formato:

```json
{ "error": "mensagem legível" }
```

Alguns erros de validação incluem campos extras de apoio (ex.: `allowed`).

---

## 2. Sumário de endpoints

| Método | Rota | Descrição | Implementado |
|---|---|---|---|
| GET | `/api/health` | Status do serviço e se o LLM está configurado | Sim |
| GET | `/api/profiles` | Lista os perfis disponíveis | Sim |
| GET | `/api/catalog` | Catálogo unificado (VOD + canais) | Sim |
| GET | `/api/recommendations` | Gera a fila contínua recomendada | Sim |

---

## 3. `GET /api/health`

Verificação rápida antes da demonstração.

**Parâmetros:** nenhum.

**200 OK**

```json
{
  "status": "ok",
  "service": "sintonia-backend",
  "llmConfigured": true,
  "timestamp": "2026-12-15T23:00:00.000Z"
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `status` | string | Sempre `"ok"` quando o processo responde |
| `service` | string | Identificação do serviço |
| `llmConfigured` | boolean | `true` se `OPENAI_API_KEY` está definida |
| `timestamp` | string | ISO 8601 do momento da resposta |

> `llmConfigured: false` não é erro: a API funciona em modo híbrido,
> mas as recomendações virão sem reordenação do LLM.

```bash
curl http://localhost:3001/api/health
```

---

## 4. `GET /api/profiles`

Perfis disponíveis (hard coded em memória nesta PoC).

**Parâmetros:** nenhum.

**200 OK**

```json
[
  {
    "id": "profile-1",
    "name": "Perfil Demo",
    "favoriteGenres": ["ficcao-cientifica", "aventura", "documentario"],
    "preferredMood": "focado",
    "ageRatingLimit": 18
  },
  {
    "id": "profile-2",
    "name": "Perfil Infantil",
    "favoriteGenres": ["animacao", "familia", "comedia"],
    "preferredMood": "animado",
    "ageRatingLimit": 10
  },
  {
    "id": "profile-3",
    "name": "Perfil Noite",
    "favoriteGenres": ["drama", "cinema", "noticias"],
    "preferredMood": "relaxar",
    "ageRatingLimit": 16
  }
]
```

```bash
curl http://localhost:3001/api/profiles
```

---

## 5. `GET /api/catalog`

Catálogo unificado: conteúdo sob demanda (`vod`) e canais de TV aberta (`broadcast`),
com a janela de exibição que representa a grade.

**Parâmetros:** nenhum. Sem paginação nesta PoC.

**200 OK** (array de `ContentItem`; exemplo com um item de cada fonte)

```json
[
  {
    "id": "vod-003",
    "title": "Tears of Steel",
    "synopsis": "Ficção científica sobre um grupo que tenta salvar o mundo de máquinas hostis.",
    "sourceType": "vod",
    "provider": "Sintonia Play",
    "genres": ["ficcao-cientifica", "acao", "drama"],
    "moodTags": ["focado", "animado"],
    "durationMinutes": 12,
    "ageRating": 14,
    "popularity": 0.61,
    "releaseYear": 2012,
    "deepLink": "sintonia://play?provider=sintonia-play&id=vod-003",
    "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    "poster": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg"
  },
  {
    "id": "ch-005",
    "title": "Canal 5 — Sessão da Noite",
    "synopsis": "Faixa de cinema do canal aberto 5, com filmes e especiais.",
    "sourceType": "broadcast",
    "provider": "TV Aberta",
    "channel": 5,
    "genres": ["drama", "cinema", "familia"],
    "moodTags": ["relaxar", "nostalgico"],
    "durationMinutes": 90,
    "ageRating": 12,
    "popularity": 0.8,
    "releaseYear": 2026,
    "deepLink": "sintonia://tune?channel=5",
    "mediaUrl": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    "broadcastWindow": { "startHour": 18, "endHour": 24 }
  }
]
```

> O catálogo completo tem 8 itens: `vod-001` … `vod-005`, `ch-005`, `ch-007`, `ch-009`.
> Campos opcionais ausentes são omitidos do JSON (`channel`, `poster`, `broadcastWindow`).

```bash
curl http://localhost:3001/api/catalog
```

---

## 6. `GET /api/recommendations`

Endpoint principal. Executa o pipeline completo:
**contexto → recomendação híbrida → LLM → fila contínua**.

### 6.1 Parâmetros de query

| Parâmetro | Tipo | Obrigatório | Padrão | Validação |
|---|---|---|---|---|
| `profileId` | string | Não | `profile-1` | Deve existir em `/api/profiles`; senão **404** |
| `mood` | enum `Mood` | Não | humor do perfil | Fora do enum → **400** |
| `limit` | integer | Não | `8` | Clamp silencioso em `[1, 20]`; não numérico → `8` |

Notas de comportamento:

- `mood` ausente usa `preferredMood` do perfil; é o mecanismo de override do usuário (D13).
- `limit` fora da faixa **não** gera erro: é ajustado (ex.: `limit=99` → 20).
- Parâmetros desconhecidos são ignorados.
- A resposta **não é determinística**: `queueId` usa timestamp e o LLM pode reordenar diferente
  a cada chamada. Não há cache.

### 6.2 Exemplo de requisição

```bash
curl "http://localhost:3001/api/recommendations?profileId=profile-1&mood=relaxar&limit=5"
```

### 6.3 200 OK — resposta completa

Exemplo gerado às 20 h locais (faixa `primetime`), dia útil, com LLM ativo.

```json
{
  "queueId": "queue-profile-1-1797375600000",
  "generatedAt": "2026-12-15T23:00:00.000Z",
  "context": {
    "profileId": "profile-1",
    "profileName": "Perfil Demo",
    "favoriteGenres": ["ficcao-cientifica", "aventura", "documentario"],
    "ageRatingLimit": 18,
    "mood": "relaxar",
    "daypart": "primetime",
    "dayType": "weekday",
    "hour": 20,
    "isoTimestamp": "2026-12-15T23:00:00.000Z"
  },
  "engine": {
    "hybrid": true,
    "candidates": 7,
    "llm": { "used": true, "model": "gpt-4o-mini" }
  },
  "queue": [
    {
      "position": 1,
      "id": "ch-005",
      "title": "Canal 5 — Sessão da Noite",
      "synopsis": "Faixa de cinema do canal aberto 5, com filmes e especiais.",
      "sourceType": "broadcast",
      "provider": "TV Aberta",
      "channel": 5,
      "genres": ["drama", "cinema", "familia"],
      "durationMinutes": 90,
      "deepLink": "sintonia://tune?channel=5",
      "mediaUrl": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
      "transition": "tune",
      "score": 0.8,
      "reason": "Cinema ao vivo no horário nobre combina com o humor de relaxar."
    },
    {
      "position": 2,
      "id": "vod-003",
      "title": "Tears of Steel",
      "synopsis": "Ficção científica sobre um grupo que tenta salvar o mundo de máquinas hostis.",
      "sourceType": "vod",
      "provider": "Sintonia Play",
      "genres": ["ficcao-cientifica", "acao", "drama"],
      "durationMinutes": 12,
      "poster": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg",
      "deepLink": "sintonia://play?provider=sintonia-play&id=vod-003",
      "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
      "transition": "open-app",
      "score": 0.7183,
      "reason": "Ficção científica é gênero favorito e a duração cabe na sessão."
    },
    {
      "position": 3,
      "id": "vod-002",
      "title": "Sintel",
      "synopsis": "Uma jovem solitária atravessa paisagens hostis em busca de um dragão que criou.",
      "sourceType": "vod",
      "provider": "Sintonia Play",
      "genres": ["animacao", "aventura", "drama"],
      "durationMinutes": 15,
      "poster": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg",
      "deepLink": "sintonia://play?provider=sintonia-play&id=vod-002",
      "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
      "transition": "open-app",
      "score": 0.6805,
      "reason": "Aventura curta que mantém o ritmo depois do cinema ao vivo."
    },
    {
      "position": 4,
      "id": "ch-007",
      "title": "Canal 7 — Notícias 24h",
      "synopsis": "Jornalismo contínuo com boletins ao vivo a cada 30 minutos.",
      "sourceType": "broadcast",
      "provider": "TV Aberta",
      "channel": 7,
      "genres": ["noticias", "documentario"],
      "durationMinutes": 30,
      "deepLink": "sintonia://tune?channel=7",
      "mediaUrl": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
      "transition": "tune",
      "score": 0.4327,
      "reason": "Alternância para TV aberta e afinidade com documentário."
    },
    {
      "position": 5,
      "id": "vod-005",
      "title": "For Bigger Escapes",
      "synopsis": "Curta de ação com perseguições e humor rápido.",
      "sourceType": "vod",
      "provider": "Sintonia Play",
      "genres": ["acao", "comedia"],
      "durationMinutes": 1,
      "deepLink": "sintonia://play?provider=sintonia-play&id=vod-005",
      "mediaUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      "transition": "open-app",
      "score": 0.326,
      "reason": "Curta de ação para variar o ritmo sem exigir compromisso de tempo."
    }
  ]
}
```

> **Atenção ao ordenamento:** a fila **não é estritamente decrescente por `score`**.
> A regra de diversidade admite no máximo 2 itens consecutivos da mesma fonte,
> então um item bem pontuado pode ser adiado (foi o caso de `vod-001` e `vod-004` neste exemplo).
> Ver decisão D09 em `docs/decisoes.md`.

### 6.4 Campos da resposta

| Campo | Tipo | Descrição |
|---|---|---|
| `queueId` | string | Identificador efêmero: `queue-<profileId>-<epochMs>` |
| `generatedAt` | string | ISO 8601, igual a `context.isoTimestamp` |
| `context` | `ViewingContext` | Contexto usado na decisão (auditável na demo) |
| `engine.hybrid` | boolean | Sempre `true`: o motor híbrido sempre roda |
| `engine.candidates` | integer | Quantos itens passaram nos filtros (máx. 12) |
| `engine.llm.used` | boolean | `true` se o LLM respondeu de verdade |
| `engine.llm.model` | string | Modelo configurado, mesmo em fallback |
| `queue` | `QueueItem[]` | Fila ordenada, com `position` iniciando em 1 |

### 6.5 200 OK — modo degradado (LLM indisponível)

Mesma estrutura, com `engine.llm.used = false` e justificativas do motor híbrido:

```json
{
  "engine": {
    "hybrid": true,
    "candidates": 7,
    "llm": { "used": false, "model": "gpt-4o-mini" }
  },
  "queue": [
    {
      "position": 1,
      "id": "ch-005",
      "score": 0.648,
      "reason": "Selecionado por afinidade de gênero, humor e faixa horária (motor híbrido)."
    }
  ]
}
```

*(item abreviado para ilustrar; os demais campos são idênticos ao caso normal)*

Causas de fallback: ausência de `OPENAI_API_KEY`, erro HTTP do provedor,
JSON inválido, nenhum ID válido retornado, ou timeout de `LLM_TIMEOUT_MS`.

### 6.6 Erros

**400 Bad Request** — humor fora do enum:

```json
{
  "error": "Humor inválido",
  "allowed": ["neutro", "animado", "relaxar", "focado", "nostalgico"]
}
```

**404 Not Found** — perfil inexistente:

```json
{ "error": "Perfil não encontrado: profile-99" }
```

**500 Internal Server Error** — falha inesperada no pipeline:

```json
{ "error": "Erro ao gerar a fila de recomendação" }
```

| Status | Quando ocorre |
|---|---|
| 200 | Fila gerada (inclusive em modo degradado) |
| 400 | `mood` informado e fora do enum |
| 404 | `profileId` inexistente |
| 500 | Exceção não prevista no service ou na engine |

> Rotas inexistentes retornam o 404 padrão do Express (HTML), pois não há handler global.
> Limitação registrada em D17.

---

## 7. Modelos de dados

### 7.1 Enums

| Enum | Valores |
|---|---|
| `Mood` | `neutro`, `animado`, `relaxar`, `focado`, `nostalgico` |
| `Daypart` | `madrugada`, `manha`, `tarde`, `primetime`, `late` |
| `SourceType` | `vod`, `broadcast` |
| `transition` | `open-app` (vod), `tune` (broadcast) |
| `dayType` | `weekday`, `weekend` |

Faixas horárias (`contextAnalyzer`): `madrugada` 0–5 · `manha` 6–11 · `tarde` 12–17 ·
`primetime` 18–22 · `late` 23.

### 7.2 `Profile`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Identificador usado em `?profileId=` |
| `name` | string | Nome exibido na UI |
| `favoriteGenres` | string[] | Gêneros preferidos |
| `preferredMood` | `Mood` | Humor padrão quando `?mood=` é omitido |
| `ageRatingLimit` | number | Classificação etária máxima permitida |

### 7.3 `ViewingContext`

| Campo | Tipo | Descrição |
|---|---|---|
| `profileId` / `profileName` | string | Perfil ativo |
| `favoriteGenres` | string[] | Herdado do perfil |
| `ageRatingLimit` | number | Herdado do perfil |
| `mood` | `Mood` | Override do usuário ou padrão do perfil |
| `daypart` | `Daypart` | Faixa horária derivada do relógio |
| `dayType` | enum | Dia útil ou fim de semana |
| `hour` | number | Hora local (0–23) |
| `isoTimestamp` | string | Momento da geração em UTC |

### 7.4 `ContentItem` (catálogo)

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | string | Sim | Identificador estável |
| `title` / `synopsis` | string | Sim | Metadados editoriais |
| `sourceType` | `SourceType` | Sim | Origem: VOD ou broadcast |
| `provider` | string | Sim | App ou operadora |
| `channel` | number | Não | Número do canal (broadcast) |
| `genres` / `moodTags` | string[] | Sim | Sinais da recomendação |
| `durationMinutes` | number | Sim | Duração ou duração do bloco ao vivo |
| `ageRating` | number | Sim | Classificação etária |
| `popularity` | number | Sim | 0–1 |
| `releaseYear` | number | Sim | Ano de lançamento |
| `deepLink` | string | Sim | URI `sintonia://` |
| `mediaUrl` | string | Sim | Mídia real (MP4 ou HLS) |
| `poster` | string | Não | Imagem de capa |
| `broadcastWindow` | objeto | Não | `{ startHour, endHour }`, intervalo `[início, fim)` |

### 7.5 `QueueItem` (fila)

Subconjunto de `ContentItem` mais os campos de decisão:

| Campo | Tipo | Descrição |
|---|---|---|
| `position` | number | Posição na fila, a partir de 1 |
| `score` | number | Score final (4 casas), fusão LLM + heurística |
| `reason` | string | Justificativa em português |
| `transition` | enum | Ação esperada do player |
| `deepLink`, `mediaUrl` | string | Alvo do deep link e mídia a tocar |
| demais | — | `id`, `title`, `synopsis`, `sourceType`, `provider`, `channel?`, `genres`, `durationMinutes`, `poster?` |

flowchart TD
    req["GET /api/recommendations"] --> mood{"mood informado<br/>e fora do enum?"}
    mood -->|sim| e400["400<br/>error + allowed"]
    mood -->|não| clamp["clamp de limit em 1..20<br/>não numérico vira 8"]
    clamp --> prof{"profileId existe em PROFILES?"}
    prof -->|não| e404["404<br/>Perfil não encontrado"]
    prof -->|sim| pipe["pipeline de IA"]
    pipe --> llm{"LLM utilizável?"}
    llm -->|sim| ok1["200 · engine.llm.used = true"]
    llm -->|não| ok2["200 · engine.llm.used = false<br/>fallback heurístico"]
    pipe -->|exceção não prevista| e500["500<br/>Erro ao gerar a fila"]
    unknown["rota inexistente"] --> html["404 HTML padrão do Express<br/>sem handler global — D17"]

    style ok2 fill:#fff3cd
    style html stroke-dasharray: 5 5
---

## 8. Pipeline de recomendação (referência rápida)

```
contextAnalyzer  → ViewingContext (perfil + relógio + humor)
hybridRecommender→ filtra etário e grade; pontua; máx. 12 candidatos
openaiClient     → reordena e justifica (LLM real, timeout 12 s)
queueBuilder     → fusão 0,6 LLM + 0,4 heurística; máx. 2 itens seguidos por fonte
```

Diagramas correspondentes em `docs/arquitetura.md`:
**Diagrama 3** (sequência da requisição), **Diagrama 4** (validação e status) e
**Diagrama 5** (transformação dos dados).
Pesos do score heurístico: gênero 0,35 · humor 0,25 · faixa horária 0,15 ·
duração 0,10 · popularidade 0,15. Detalhes e justificativas em `docs/decisoes.md` (D07–D09).

---

## 9. Contrato de deep linking

| Fonte | Formato | Exemplo | `transition` |
|---|---|---|---|
| VOD | `sintonia://play?provider=<app>&id=<conteudo>` | `sintonia://play?provider=sintonia-play&id=vod-003` | `open-app` |
| Broadcast | `sintonia://tune?channel=<n>` | `sintonia://tune?channel=5` | `tune` |

O frontend interpreta a URI, mas reproduz usando `mediaUrl`, mantendo o player montado.
Nesta PoC os links não abrem apps de terceiros (limitação 9 de `docs/decisoes.md`).

Fluxo de resolução no frontend: **Diagrama 8** em `docs/arquitetura.md`.

---

## 10. Consumo pelo frontend

Com o proxy do Vite configurado (`/api` → `http://localhost:3001`):

```ts
const params = new URLSearchParams({ profileId: 'profile-1', mood: 'relaxar', limit: '8' });
const response = await fetch(`/api/recommendations?${params.toString()}`);

if (!response.ok) {
  const { error } = await response.json();
  throw new Error(error);
}

const { queue, engine, context } = await response.json();
// queue[i].mediaUrl → fonte do Persistent Media Player
// queue[i].reason   → texto exibido no card do feed
// engine.llm.used   → badge "IA generativa" vs "motor híbrido"
```

**Fallback do cliente.** Se a API estiver inacessível (rede caída, backend não iniciado), o
frontend pode exibir `mocks/fallbackQueue.ts`. Essa é a **única situação em que a recomendação
é simulada** — limitação 17 de `docs/decisoes.md` — e deve ser sinalizada na UI como modo offline.

Não confundir com o modo degradado da seção 6.5: ali a API respondeu 200 e o motor híbrido
processou a fila de verdade, apenas sem a reordenação do LLM.

---

## 11. Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3001` | Porta HTTP do backend |
| `OPENAI_API_KEY` | vazio | Sem chave, opera em modo híbrido |
| `OPENAI_MODEL` | `gpt-4o-mini` | Modelo de chat |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | Aceita qualquer endpoint compatível (ex.: Ollama) |
| `LLM_TIMEOUT_MS` | `12000` | Timeout da chamada ao LLM |

---

## 12. Roteiro de verificação

```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/profiles
curl http://localhost:3001/api/catalog
curl "http://localhost:3001/api/recommendations?profileId=profile-1&mood=relaxar&limit=5"
curl "http://localhost:3001/api/recommendations?profileId=profile-2&limit=5"
curl "http://localhost:3001/api/recommendations?profileId=profile-99"   # 404
curl "http://localhost:3001/api/recommendations?mood=banana"            # 400
```

Resultados esperados: `llmConfigured: true`; 3 perfis; 8 itens no catálogo;
fila alternando broadcast e VOD; perfil infantil sem conteúdo acima de 10 anos;
404 e 400 nos dois últimos casos.

---

## 13. Não implementado nesta versão

Declarado para evitar expectativa errada sobre o contrato:

- `GET /api/profiles/:id`, criação/edição de perfis.
- `POST /api/feedback` (like/skip realimentando o perfil).
- Paginação, `?genre=`, `?sourceType=` e refresh incremental da fila.
- Autenticação, rate limiting, cache e versionamento (`/api/v1`).
- WebSocket/SSE para atualização da fila em tempo real.

- `GET /api/profiles/:id`, criação e edição de perfis.
- Editor de perfis na UI (`ProfileEditor.tsx`): previsto na árvore, sem endpoint correspondente — limitação 18 de `docs/decisoes.md`.

---

## 14. Changelog

| Versão | Data | Mudanças |
|---|---|---|
| v0.1 | 2026-12-15 | Contrato inicial: health, profiles, catalog, recommendations; pipeline híbrido + LLM |