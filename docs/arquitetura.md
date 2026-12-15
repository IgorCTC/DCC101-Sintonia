# Arquitetura
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (TV 3.0)                    │
│   React + TS + Vite + Tailwind  (simula o ambiente da TV)   │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐   │
│  │  Profile    │  │  Feed        │  │  Persistent Media │   │
│  │  Manager UI │  │  Infinito    │  │  Player (sempre   │   │
│  │             │  │  (recomendações)│ │  montado)       │   │
│  └─────────────┘  └──────────────┘  └───────────────────┘   │
│          │                │                     │           │
│          └────────────────┴─────────────────────┘           │
│                        Deep Linking Handler                 │
└───────────────────────────┬─────────────────────────────────┘
                            │ REST / JSON (HTTP)
┌───────────────────────────┴─────────────────────────────────┐
│                     BACKEND (Node.js)                       │
│              API Gateway + Camada de Serviços               │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Profile      │  │ Catalog      │  │ Recommendation    │  │
│  │ Service      │  │ Service      │  │ Service           │  │
│  │ (perfis,     │  │ (metadados   │  │ (orquestra fila   │  │
│  │ preferências)│  │ unificados)  │  │ contínua)         │  │
│  └──────────────┘  └──────────────┘  └─────────┬─────────┘  │
└────────────────────────────────────────────────┼────────────┘
                                                 │
┌────────────────────────────────────────────────┴────────────┐
│                    AI ENGINE (Motor de IA)                  │
│   Módulo isolado dentro do backend (extraível depois)       │
│                                                             │
│  ┌────────────────┐   ┌────────────────┐  ┌────────────────┐│
│  │ Context        │   │ Hybrid         │  │ LLM Client     ││
│  │ Analyzer       │   │ Recommender    │  │ (abstraído:    ││
│  │ (horário,      │   │ (regras +      │  │ OpenAI/Ollama/ ││
│  │ humor, perfil) │   │ score)         │  │ Gemini)        ││
│  └────────────────┘   └────────────────┘  └────────────────┘│
└─────────────────────────────────────────────────────────────┘


# Hierarquia do projeto
DCC101-Sintonia/
│
├── README.md                      
├── LICENSE
├── .gitignore
├── package.json                     # Raiz do monorepo
├── .github/
│   └── workflows/
│       └── ci.yml                   # Lint + build
│
├── docs/
│   ├── arquitetura.md               # Este modelo + diagramas
│   ├── api.md                       # Contratos da API
│   ├── decisoes.md                  # Mockups/hard-codings assumidos
│   └── apresentacao/                # Slides da PoC
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── index.html
│   ├── public/
│   │   ├── favicon.svg
│   │   └── posters/                 # Imagens mock de conteúdos
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                  # Layout raiz: Player persistente + rotas
│       ├── index.css                # Tailwind directives
│       │
│       ├── components/
│       │   ├── player/
│       │   │   ├── PersistentPlayer.tsx    # NUNCA desmonta (zapping)
│       │   │   ├── PlayerControls.tsx
│       │   │   └── TransitionOverlay.tsx   # Transição broadcast↔streaming
│       │   ├── feed/
│       │   │   ├── ContentFeed.tsx         # Feed infinito (scroll/infinito)
│       │   │   ├── ContentCard.tsx
│       │   │   └── QueueIndicator.tsx      # "fila contínua" visível
│       │   ├── profile/
│       │   │   ├── ProfileSelector.tsx
│       │   │   └── ProfileEditor.tsx
│       │   ├── navigation/
│       │   │   ├── TopBar.tsx
│       │   │   └── Focusable.tsx           # Navegação por controle remoto/setas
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
│       │   └── useDeepLink.ts              # Interpreta deep links
│       │
│       ├── services/
│       │   ├── apiClient.ts                # Fetch/axios configurado
│       │   ├── recommendationApi.ts
│       │   └── profileApi.ts
│       │
│       ├── store/
│       │   ├── index.ts                    # Zustand ou Redux Toolkit
│       │   └── slices/
│       │       ├── profileSlice.ts
│       │       ├── playerSlice.ts
│       │       └── feedSlice.ts
│       │
│       ├── types/
│       │   ├── content.ts                  # ContentItem, SourceType (broadcast|vod)
│       │   ├── profile.ts
│       │   └── recommendation.ts
│       │
│       ├── utils/
│       │   ├── deepLink.ts                 # Monta/parseia URLs de deep link
│       │   ├── focusManager.ts             # Navegação tipo TV (D-pad)
│       │   └── formatters.ts
│       │
│       └── mocks/
│           └── fallbackQueue.ts            # Fallback se API cair (hard-coding assumido)
│
├── backend/src/
│    ├── controllers/
│    │   └── recommendation.controller.ts
│    ├── services/
│    │   └── recommendation.service.ts
│    ├── ai/
│    │   ├── contextAnalyzer.ts
│    │   ├── hybridRecommender.ts
│    │   ├── queueBuilder.ts
│    │   └── llm/
│    │       ├── llmClient.ts
│    │       ├── openaiClient.ts
│    │       └── prompts.ts
│    ├── data/
│    │   └── catalog.json
│    ├── routes/
│    │   └── recommendation.routes.ts
│    └── server.ts
└── scripts/
    └── dev.sh                              # Sobe frontend + backend juntos

# Fluxo do backend
