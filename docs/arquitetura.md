# Arquitetura — Sintonia (PoC v0.1)

| Campo | Valor |
|---|---|
| Projeto | Sintonia — Guia Universal e Zapping Inteligente na TV 3.0 |
| Disciplina | Seminários em Computação 3 (DCC101) |
| Integrantes | Filipe Moreira Vidal, Igor Correa Trifilio Campos, Isadora Alexandre de Freitas |
| Última atualização | 2026-12-16 |

Documentos relacionados: [README.md](../README.md) · [API.md](../API.md) · [decisoes.md](decisoes.md)

> Todos os diagramas usam Mermaid e renderizam nativamente no GitHub.
> Cada diagrama referencia a decisão (`Dxx`) ou a seção do `API.md` que ele ilustra.

## Índice

1. [Visão geral do sistema](#1-visão-geral-do-sistema) — Diagrama 1
2. [Hierarquia do projeto](#2-hierarquia-do-projeto)
3. [Camadas do backend](#3-camadas-do-backend) — Diagrama 2
4. [Fluxo do backend](#4-fluxo-do-backend) — Diagramas 3, 4 e 5
5. [Modelo de dados](#5-modelo-de-dados) — Diagrama 6
6. [Frontend: experiência TV 3.0](#6-frontend-experiência-tv-30) — Diagramas 7, 8 e 9
7. [Ambiente de execução](#7-ambiente-de-execução) — Diagrama 10
8. [Rastreabilidade pilar → implementação](#8-rastreabilidade-pilar--implementação) — Diagrama 11
9. [Convenções e notas de manutenção](#9-convenções-e-notas-de-manutenção)

---

## 1. Visão geral do sistema

Quatro fronteiras: usuário, frontend TV, backend Node e as duas dependências externas
(provedor de LLM e CDN de mídia). O ponto central é que **o backend nunca transporta vídeo** —
ele decide e entrega `mediaUrl`; a mídia chega direto do CDN ao navegador.

### Diagrama 1 — Contexto do sistema

```mermaid
flowchart LR
    user["Usuário<br/>controle remoto / D-pad"]

    subgraph fe["Frontend TV 3.0 — React + TS + Vite + Tailwind · :5173"]
        ui["Feed infinito · Seletor de perfil<br/>Persistent Media Player"]
    end

    subgraph be["Backend Node — Express 4 + TS · :3001"]
        engine["Camadas + Motor de IA<br/>contexto → híbrido → LLM → fila"]
        catalog[("data/catalog.json<br/>8 itens: 5 VOD + 3 canais")]
    end

    llm["Provedor LLM compatível OpenAI<br/>gpt-4o-mini ou Ollama local"]
    media["Mídias públicas reais<br/>MP4 Google · HLS mux.dev"]

    user -->|"setas / OK / voltar"| ui
    ui -->|"GET /api/* via proxy do Vite"| engine
    engine --> catalog
    engine -->|"POST /chat/completions"| llm
    llm -->|"items: id, score, reason"| engine
    engine -->|"JSON: context, engine, queue"| ui
    ui -->|"mediaUrl"| media
    media -->|"vídeo e áudio"| ui
```

As duas dependências externas são os riscos 1 e 7 de `decisoes.md` §6, com mitigações já previstas
(timeout + fallback híbrido, e MP4 local de reserva).

---

## 2. Hierarquia do projeto

```text
DCC101-Sintonia/
│
├── README.md
├── API.md                           # Contrato da API (raiz, ao lado do README)
├── LICENSE
├── .gitignore
├── package.json                     # Orquestrador do monorepo (scripts dev)
│
├── .github/
│   └── workflows/
│       └── ci.yml                   # Lint + build
│
├── docs/
│   ├── arquitetura.md               # Este documento + diagramas
│   ├── decisoes.md                  # ADRs, limitações e conformidade
│   └── apresentacao/                # Slides da PoC
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts               # proxy /api → :3001 (D14)
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── index.html
│   ├── public/
│   │   ├── favicon.svg
│   │   └── posters/                 # Imagens locais de reserva
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                  # Layout raiz: Player persistente + rotas (D12)
│       ├── index.css                # Tailwind directives
│       │
│       ├── components/
│       │   ├── player/
│       │   │   ├── PersistentPlayer.tsx    # NUNCA desmonta (zapping)
│       │   │   ├── PlayerControls.tsx
│       │   │   └── TransitionOverlay.tsx   # Transição broadcast ↔ streaming
│       │   ├── feed/
│       │   │   ├── ContentFeed.tsx         # Feed infinito
│       │   │   ├── ContentCard.tsx
│       │   │   └── QueueIndicator.tsx      # Fila contínua visível
│       │   ├── profile/
│       │   │   └── ProfileSelector.tsx
│       │   ├── navigation/
│       │   │   ├── TopBar.tsx
│       │   │   └── Focusable.tsx           # Navegação por setas (D16)
│       │   └── ui/                         # Botões, Modal, Spinner, etc.
│       │
│       ├── pages/
│       │   ├── Home.tsx                    # Feed principal
│       │   ├── Profiles.tsx
│       │   └── Watching.tsx                # Tela de reprodução
│       │
│       ├── hooks/
│       │   ├── useRecommendation.ts        # Busca fila no backend
│       │   ├── usePlayer.ts
│       │   ├── useProfile.ts
│       │   └── useDeepLink.ts              # Interpreta deep links (D11)
│       │
│       ├── services/
│       │   ├── apiClient.ts                # Fetch configurado
│       │   ├── recommendationApi.ts
│       │   └── profileApi.ts
│       │
│       ├── store/
│       │   ├── index.ts                    # Zustand — decidido em D15
│       │   └── slices/
│       │       ├── profileSlice.ts
│       │       ├── playerSlice.ts
│       │       └── feedSlice.ts
│       │
│       ├── types/                          # Tipos do cliente (D04 vale só p/ backend)
│       │   ├── content.ts                  # ContentItem, SourceType
│       │   ├── profile.ts
│       │   └── recommendation.ts
│       │
│       ├── utils/
│       │   ├── deepLink.ts                 # Monta/parseia URIs sintonia://
│       │   ├── focusManager.ts             # Navegação tipo TV (D-pad)
│       │   └── formatters.ts
│       │
│       └── mocks/
│           └── fallbackQueue.ts            # Fallback se a API cair — limitação 17
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example                        # PORT, OPENAI_*, LLM_TIMEOUT_MS
│   └── src/
│       ├── server.ts                       # Express + cors + dotenv + /api/health
│       ├── controllers/
│       │   └── recommendation.controller.ts
│       ├── services/
│       │   └── recommendation.service.ts
│       ├── ai/
│       │   ├── contextAnalyzer.ts
│       │   ├── hybridRecommender.ts
│       │   ├── queueBuilder.ts
│       │   └── llm/
│       │       ├── llmClient.ts
│       │       ├── openaiClient.ts
│       │       └── prompts.ts
│       ├── data/
│       │   └── catalog.json                # 8 itens: 5 VOD + 3 canais
│       └── routes/
│           ├── recommendation.routes.ts
│           ├── profile.routes.ts
│           └── catalog.routes.ts
│
└── scripts/
    └── dev.sh                              # Sobe frontend + backend juntos
```

---

## 3. Camadas do backend

Ilustra **D02** e **D04**. Todas as setas apontam para baixo: nenhuma camada importa de quem
está acima. Linhas tracejadas são `import type`, apagadas na compilação — é o que permite
`llmClient.ts` guardar `ContentItem` sem criar ciclo.

### Diagrama 2 — Componentes e direção das dependências

```mermaid
flowchart TD
    server["server.ts<br/>Express · cors · dotenv · GET /api/health"]

    subgraph L1["routes/ — só roteamento"]
        rRec["recommendation.routes.ts"]
        rProf["profile.routes.ts"]
        rCat["catalog.routes.ts"]
    end

    subgraph L2["controllers/ — camada HTTP"]
        cRec["recommendation.controller.ts<br/>valida query · define status"]
    end

    subgraph L3["services/ — orquestração"]
        sRec["recommendation.service.ts<br/>generateRecommendationQueue()<br/>listProfiles() · listCatalog()"]
    end

    subgraph L4["ai/ — domínio de IA"]
        aCtx["contextAnalyzer.ts<br/>Profile · Mood · ViewingContext"]
        aHyb["hybridRecommender.ts"]
        aQue["queueBuilder.ts"]
        subgraph L5["ai/llm/"]
            aInt["llmClient.ts<br/>interface + ContentItem"]
            aOai["openaiClient.ts<br/>fetch nativo"]
            aPrm["prompts.ts"]
        end
    end

    data[("data/catalog.json")]
    ext["API compatível OpenAI"]

    server --> rRec
    server --> rProf
    server --> rCat
    rRec --> cRec
    cRec --> sRec
    rProf --> sRec
    rCat --> sRec
    sRec --> aCtx
    sRec --> aHyb
    sRec --> aQue
    sRec --> aOai
    sRec --> data
    aOai --> aPrm
    aOai --> ext
    aOai -.->|"implements"| aInt
    aHyb -.->|"import type"| aInt
    aQue -.->|"import type"| aInt
    aPrm -.->|"import type"| aInt
    aInt -.->|"import type"| aCtx
```

O service é o único ponto que conhece todos os módulos de IA e o único que fala com
`catalog.json`. `profile.routes.ts` e `catalog.routes.ts` chamam `listProfiles()` e
`listCatalog()` do mesmo service — fonte única de verdade (dívida registrada em D02).

---

## 4. Fluxo do backend

### 4.1 Sequência da requisição

Ilustra **D07**, **D08**, **D09** e **D10**, e o `API.md` §6. O `autonumber` permite referenciar
"passo N" durante a apresentação.

#### Diagrama 3 — Sequência de `GET /api/recommendations`

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuário
    participant FE as Frontend React
    participant RT as recommendation.routes
    participant CT as recommendation.controller
    participant SV as recommendation.service
    participant CX as contextAnalyzer
    participant HY as hybridRecommender
    participant LC as openaiClient
    participant PR as prompts
    participant API as LLM OpenAI ou Ollama
    participant QB as queueBuilder

    U->>FE: troca perfil ou humor
    FE->>RT: GET /api/recommendations?profileId&mood&limit
    RT->>CT: getRecommendations(req, res)
    CT->>CT: valida mood no enum · clamp limit em 1..20
    CT->>SV: generateRecommendationQueue(input)
    SV->>SV: resolve perfil em PROFILES · carrega catalog.json

    SV->>CX: analyzeContext(profile, mood, now)
    CX-->>SV: ViewingContext com hour, daypart, dayType, mood

    SV->>HY: scoreAndFilter(catalog, context, 12)
    HY->>HY: filtro etário + grade por broadcastWindow
    HY->>HY: score 0,35 gênero + 0,25 humor + 0,15 faixa + 0,10 duração + 0,15 popularidade
    HY-->>SV: ScoredContent[] no máx. 12

    SV->>LC: rank(candidates, context, limit)
    LC->>PR: buildRankingPrompt()
    PR-->>LC: prompt JSON compacto
    LC->>API: POST /chat/completions · temp 0.4 · json_object

    alt LLM responde dentro do timeout
        API-->>LC: choices[0].message.content
        LC->>LC: JSON.parse + valida IDs contra o catálogo
        LC-->>SV: items, model, used = true
    else sem chave, erro HTTP, timeout 12s ou JSON inválido
        LC->>LC: heuristicFallback mantém ordem do híbrido
        LC-->>SV: items, model, used = false
    end

    SV->>QB: buildQueue(scored, ranking, context, limit)
    QB->>QB: score final = 0,6 LLM + 0,4 heurística
    QB->>QB: no máx. 2 itens consecutivos da mesma fonte
    QB-->>SV: QueueItem[] com position, score, reason, transition

    SV-->>CT: queueId, generatedAt, context, engine, queue
    CT-->>FE: 200 OK
    FE->>U: feed atualizado · player troca a fonte
```

Três detalhes que o diagrama torna inequívocos:

- O híbrido roda **antes** do LLM e reduz o catálogo a 12 candidatos (D07) — custo e latência.
- A validação de IDs acontece **dentro do `openaiClient`**, após o parse (D08) — impede conteúdo inventado.
- O fallback ocorre **dentro do cliente LLM**, não no service; por isso os dois ramos convergem
  e a resposta é sempre 200 (D10).

### 4.2 Validação e códigos de status

Ilustra o `API.md` §6.1 e §6.6. Note a assimetria: `mood` inválido é **400**, mas `limit` fora
da faixa é **ajuste silencioso**. Fallback **não é erro**.

#### Diagrama 4 — Funil de validação

```mermaid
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
```

### 4.3 Transformação dos dados

Complementa o Diagrama 3: aqui o foco é o **formato** do dado em cada estágio, não a ordem das
chamadas. O rótulo da aresta amarra o diagrama ao exemplo real do `API.md` §6.3.

#### Diagrama 5 — Pipeline de dados

```mermaid
flowchart LR
    p["Profile<br/>favoriteGenres · preferredMood · ageRatingLimit"]
    clock["Relógio do servidor<br/>new Date()"]
    ov["Override do usuário<br/>?mood="]
    ctx["ViewingContext<br/>hour · daypart · dayType · mood"]
    cat[("catalog.json<br/>ContentItem[] — 8 itens")]
    filt["Filtros + score ponderado"]
    scored["ScoredContent[]<br/>content + heuristicScore + signals<br/>máx. 12"]
    rank["LLMRankingResult<br/>items: id, score, reason<br/>used · model"]
    queue["QueueItem[]<br/>position · score · reason<br/>deepLink · mediaUrl · transition"]

    p --> ctx
    clock --> ctx
    ov -.->|opcional| ctx
    cat --> filt
    ctx --> filt
    filt -->|"ex.: às 20h ch-009 janela 6–12 é descartado → 7 candidatos"| scored
    scored -->|"candidatos compactos"| rank
    scored --> queue
    rank --> queue
    ctx --> queue
```

O `queueBuilder` recebe três entradas: score heurístico, score do LLM e o contexto — este
último apenas para gerar a justificativa quando há fallback.

---

## 5. Modelo de dados

Ilustra o `API.md` §7. Campos resumidos de propósito: o diagrama é um mapa de relações,
a tabela completa continua no contrato.

### Diagrama 6 — Classes e enums

```mermaid
classDiagram
    direction LR

    class Mood {
        <<enumeration>>
        neutro
        animado
        relaxar
        focado
        nostalgico
    }
    class Daypart {
        <<enumeration>>
        madrugada
        manha
        tarde
        primetime
        late
    }
    class SourceType {
        <<enumeration>>
        vod
        broadcast
    }
    class Transition {
        <<enumeration>>
        open-app
        tune
    }

    class Profile {
        +string id
        +string name
        +List~string~ favoriteGenres
        +Mood preferredMood
        +number ageRatingLimit
    }
    class ViewingContext {
        +string profileId
        +Mood mood
        +Daypart daypart
        +string dayType
        +number hour
        +string isoTimestamp
    }
    class ContentItem {
        +string id
        +SourceType sourceType
        +List~string~ genres
        +List~string~ moodTags
        +number ageRating
        +number popularity
        +string deepLink
        +string mediaUrl
    }
    class BroadcastWindow {
        +number startHour
        +number endHour
    }
    class ScoredContent {
        +ContentItem content
        +number heuristicScore
        +object signals
    }
    class LLMRankedItem {
        +string id
        +number score
        +string reason
    }
    class LLMRankingResult {
        +List~LLMRankedItem~ items
        +string model
        +boolean used
    }
    class QueueItem {
        +number position
        +string id
        +SourceType sourceType
        +Transition transition
        +number score
        +string reason
        +string mediaUrl
    }
    class RecommendationResponse {
        +string queueId
        +string generatedAt
        +ViewingContext context
        +object engine
        +List~QueueItem~ queue
    }

    Profile --> Mood
    Profile ..> ViewingContext : analyzeContext
    ViewingContext --> Daypart
    ContentItem --> SourceType
    ContentItem "1" *-- "0..1" BroadcastWindow
    ScoredContent "1" *-- "1" ContentItem
    LLMRankingResult "1" *-- "0..*" LLMRankedItem
    LLMRankedItem ..> ContentItem : id validado
    QueueItem --> Transition
    QueueItem ..> ContentItem : projeta subconjunto
    RecommendationResponse "1" *-- "1" ViewingContext
    RecommendationResponse "1" *-- "1..20" QueueItem
```

Leituras importantes:

- `BroadcastWindow` é **opcional e exclusiva de broadcast** (`0..1`) — é o que modela a grade.
- `QueueItem` **projeta um subconjunto** de `ContentItem` e acrescenta os campos de decisão; não é herança.
- `LLMRankedItem` referencia `ContentItem` **só pelo id**, e essa referência é validada (D08).
- `"1..20" QueueItem` torna visual o clamp do `limit`.

---

## 6. Frontend: experiência TV 3.0

### 6.1 Player persistente

Ilustra **D12**. A auto-transição `Montado --> Montado` na troca de rota é o coração da decisão:
o estado interno do player sobrevive à navegação.

#### Diagrama 7 — Estados do Persistent Media Player

```mermaid
stateDiagram-v2
    [*] --> Montado : App inicia no layout raiz

    state "Player montado — nunca desmonta" as Montado {
        [*] --> Idle
        Idle --> Carregando : item selecionado na fila
        Carregando --> TocandoBroadcast : transition tune
        Carregando --> TocandoVOD : transition open-app
        Carregando --> ErroMidia : falha de rede ou codec
        TocandoBroadcast --> TrocandoFonte : zap ou fim do item
        TocandoVOD --> TrocandoFonte : zap ou fim do item
        ErroMidia --> TrocandoFonte : pular para o próximo
        TrocandoFonte --> Carregando : nova mediaUrl
        TocandoBroadcast --> Pausado : pause
        TocandoVOD --> Pausado : pause
        Pausado --> Carregando : resume
    }

    Montado --> Montado : troca de rota Home / Profiles / Watching

    note right of Montado
        D12: o componente vive acima do roteador.
        Navegar ou trocar de item troca a fonte,
        nunca desmonta o player.
        Divida: sem pre-buffer ha breve carregamento.
        Pausado retoma via Carregando nesta PoC.
    end note
```

`TrocandoFonte --> Carregando` explicita a dívida declarada: **há intervalo de carregamento**,
o zapping ainda não é gapless (limitação 11). `ErroMidia` não derruba o player — ele pula para
o próximo, protegendo a demo do risco 7.

### 6.2 Deep linking

Ilustra **D11** e o `API.md` §9. Os dois formatos viram dois ramos que **convergem em
`setSource(mediaUrl)`** — é por isso que a transição é fluida: o player não sabe se veio de
canal ou de app, só recebe uma fonte.

#### Diagrama 8 — Resolução de deep link

```mermaid
flowchart TD
    item["QueueItem da fila"] --> hook["useDeepLink(item.deepLink)"]
    hook --> parse["utils/deepLink.ts<br/>parse da URI sintonia://"]
    parse --> kind{"host da URI"}
    kind -->|tune| ch["canal = query.channel<br/>transition = tune"]
    kind -->|play| vod["provider + id<br/>transition = open-app"]
    ch --> src["playerSlice: setSource(item.mediaUrl)"]
    vod --> src
    src --> overlay["TransitionOverlay<br/>feedback visual do zapping"]
    overlay --> player["PersistentPlayer<br/>troca src · componente permanece montado"]
    player --> play["reprodução real · HLS ou MP4"]
    vod -.->|"na PoC não abre app de terceiros"| lim["Limitação 9 · decisoes.md §5"]

    style lim stroke-dasharray: 5 5
```

### 6.3 Ciclo do feed e modo agente opcional

Ilustra **D13** e **D15**. O agente é **requisitante, não push**: cada gatilho dispara um novo
`GET`. Não há WebSocket (limitação 15). A saída para navegação manual materializa o princípio
do README — "o processo é opcional e respeita o desejo do usuário".

#### Diagrama 9 — Ciclo do feed

```mermaid
flowchart LR
    subgraph gatilhos["Gatilhos de nova fila — D13"]
        t1["troca de perfil"]
        t2["override de humor"]
        t3["fila esgotada ou refresh"]
    end

    t1 --> hook["useRecommendation()"]
    t2 --> hook
    t3 --> hook
    hook --> svc["services/recommendationApi.ts"]
    svc -->|"GET /api/recommendations"| be["Backend"]
    be --> store["feedSlice: queue"]
    store --> feed["ContentFeed · ContentCard · QueueIndicator"]
    feed -->|"seleciona item"| pslice["playerSlice: item atual"]
    pslice --> player["PersistentPlayer"]
    be -.->|"API fora do ar"| mock["mocks/fallbackQueue.ts<br/>limitação 17 · único ponto simulado"]
    mock --> store
    feed -.->|"usuário sai do modo agente"| manual["Navegação manual pelo catálogo"]

    style mock stroke-dasharray: 5 5
```

**Dois fallbacks distintos, não confundir:**

| Fallback | Gatilho | Natureza | Sinal |
|---|---|---|---|
| Backend (D10) | LLM indisponível | Ainda é IA real — motor híbrido | `engine.llm.used = false` |
| Frontend (limitação 17) | API inteira fora do ar | **Simulado** — fila hardcoded | Badge de modo offline na UI |

---

## 7. Ambiente de execução

Ilustra **D01** e **D14**. O navegador só conhece `:5173`; o proxy do Vite resolve o resto, e
por isso não há URL absoluta do backend no código React.

### Diagrama 10 — Desenvolvimento e proxy

```mermaid
flowchart LR
    subgraph dev["Máquina de desenvolvimento"]
        browser["Navegador<br/>localhost:5173"]
        subgraph vite["Vite dev server · :5173"]
            hmr["React + Tailwind + HMR"]
            proxy["server.proxy /api"]
        end
        subgraph node["Node · :3001 · tsx watch"]
            express["Express 4 + cors + dotenv"]
        end
        env[".env<br/>PORT · OPENAI_API_KEY · OPENAI_MODEL<br/>OPENAI_BASE_URL · LLM_TIMEOUT_MS"]
    end

    cloud["Provedor LLM<br/>api.openai.com/v1 ou localhost:11434"]
    cdn["Mídias públicas<br/>commondatastorage.googleapis.com<br/>test-streams.mux.dev"]

    browser --> hmr
    browser -->|"/api/*"| proxy
    proxy -->|"http://localhost:3001"| express
    env -.-> express
    express -->|HTTPS| cloud
    browser -->|HTTPS| cdn
```

O `.env` entra tracejado porque é lido em runtime pelo `dotenv`, não faz parte do grafo de
imports. Trocar para Ollama é mudar **uma variável**, não código (D08). O `cors()` é rede de
segurança, não o caminho principal.

---

## 8. Rastreabilidade pilar → implementação

Versão em grafo da matriz de conformidade de `decisoes.md` §4. Os dois pilares marcados como
**Parcial** na tabela são exatamente os dois com aresta tracejada para as limitações.

### Diagrama 11 — Pilares da proposta → módulos

```mermaid
flowchart LR
    subgraph pilares["Pilares da proposta — Seminários 2"]
        p1["Profile Manager"]
        p2["Grade + Catálogos"]
        p3["Recomendação Híbrida + LLM"]
        p4["Deep Linking"]
        p5["Persistent Media Player"]
    end

    subgraph impl["Implementação na PoC"]
        i1["PROFILES + GET /api/profiles"]
        i2["catalog.json + broadcastWindow + isAvailable()"]
        i3["contextAnalyzer + hybridRecommender<br/>+ openaiClient + queueBuilder"]
        i4["deepLink sintonia:// + transition + useDeepLink"]
        i5["PersistentPlayer fora das rotas + mediaUrl real"]
    end

    p1 --> i1
    p2 --> i2
    p3 --> i3
    p4 --> i4
    p5 --> i5

    i1 -.->|"parcial: dados fixos"| lim["Limitações declaradas<br/>decisoes.md §5"]
    i4 -.->|"parcial: player próprio"| lim

    style lim stroke-dasharray: 5 5
```

Sugestão de uso na apresentação de 15 min: Diagrama 11 aos 2–4 min (visão técnica) e
Diagrama 3 aos 9–11 min (como a IA funciona).

---

## 9. Convenções e notas de manutenção

**Escopo de D04.** A decisão "tipos dentro dos módulos, sem pasta `types/`" vale **apenas para o
backend**. O frontend tem `src/types/` normalmente, porque ali os tipos são compartilhados entre
componentes, hooks e services sem uma cadeia de camadas única. Não é contradição.

**Itens `†`.** A árvore é a estrutura-alvo da PoC. Itens marcados com `†` ainda não estão
implementados ou são opcionais. Não devem ser apresentados como prontos.

**Diagramas em Mermaid.**
- O GitHub renderiza blocos ` ```mermaid ` nativamente; não é preciso exportar imagem.
- Todo rótulo com parênteses, `/`, `:`, `[`, `?` ou `≤` vai **entre aspas** — principal causa de erro de parse.
- `<br/>` para quebra de linha dentro do rótulo.
- Nunca usar a palavra `end` solta e minúscula como texto de nó.
- `classDiagram` usa `~` para genéricos: `List~string~` renderiza como `List<string>`.
- Usar `stateDiagram-v2`, não `stateDiagram`.
- Evitados `mindmap` e `erDiagram` de propósito: dependem de versão mais nova do Mermaid.
- Validar antes de commitar em **mermaid.live** ou com a extensão *Markdown Preview Mermaid Support*.

**Ao mudar o código, atualizar nesta ordem:** `API.md` (contrato) → `decisoes.md` (decisão e
limitações) → este documento (diagramas). Manter os IDs `Dxx` e os números de limitação estáveis,
pois são referenciados cruzadamente entre os três arquivos.
