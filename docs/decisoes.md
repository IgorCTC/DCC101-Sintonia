# Registro de Decisões — Sintonia (Prova de Conceito)

| Campo | Valor |
|---|---|
| Projeto | Sintonia — Guia Universal e Zapping Inteligente na TV 3.0 |
| Disciplina | Seminários em Computação 3 (DCC101) |
| Integrantes | Filipe Moreira Vidal, Igor Correa Trifilio Campos, Isadora Alexandre de Freitas |
| Documento | Decisões de arquitetura, limitações e conformidade com o enunciado |
| Última atualização | 2026-12-15 |
| Status | Vigente para a PoC v0.1 |

Documentos relacionados: [`../README.md`](../README.md) · [`../API.md`](../API.md)

---

## 1. Contexto e restrições

A proposta do Sintonia é unificar TV aberta e streaming em **canais personalizados contínuos**,
usando IA para entender contexto (horário, humor, perfil) e montar uma fila sem menus,
reduzindo a fadiga de escolha.

O enunciado da PoC impõe restrições que moldaram todas as decisões abaixo:

1. É uma **implementação inicial** para validar a ideia, não uma solução completa.
2. Apresentação **online e síncrona de até 15 minutos**, com foco em demonstração e implementação.
3. É **permitido** usar frameworks, bibliotecas, APIs e serviços prontos, além de mockups,
   hard coding e partes simuladas quando necessário.
4. É **proibido** que sejam *apenas simulados* o uso do conteúdo/metadados ou o processamento de IA.
5. Devem ser **explicitadas as limitações**, incluindo mockups e hard codings.
6. Entrega: link do código-fonte + slides.

Consequência prática: cada pilar da proposta precisava de uma implementação **real, porém mínima**,
e tudo que ficou de fora precisava estar escrito neste documento.

---

## 2. Como ler este documento

Cada decisão segue um formato ADR resumido:

- **Contexto** — o problema ou restrição.
- **Decisão** — o que foi escolhido.
- **Alternativas** — o que foi descartado e por quê.
- **Consequências** — o que ganhamos e o que assumimos como dívida.

Status possíveis: `Aceita` · `Revisitar` · `Substituída`.

---

## 3. Decisões

### D01 — Backend com Express 4 + TypeScript + `tsx`
**Status:** Aceita

- **Contexto:** precisamos de uma API JSON pequena, com o mínimo de atrito para rodar ao vivo.
- **Decisão:** Express 4, TypeScript em CommonJS, `tsx watch` no desenvolvimento e `tsc` no build.
- **Alternativas:** NestJS (muita cerimônia para 4 endpoints); Fastify (ótimo, mas o grupo já domina Express);
  ESM puro (exigiria extensões `.js` nos imports relativos, atrito desnecessário na PoC).
- **Consequências:** curva de aprendizado quase zero e farta documentação.
  Dívida: CommonJS precisará migrar para ESM se o projeto crescer.

### D02 — Arquitetura em camadas `routes → controllers → services → ai`
**Status:** Aceita

- **Contexto:** na primeira versão, a rota fazia tudo: lia query, decidia e montava a resposta.
- **Decisão:** separar HTTP (controller), orquestração (service) e domínio de IA (`ai/`).
  As dependências apontam sempre para baixo; nenhuma camada importa de quem está acima.
- **Alternativas:** deixar tudo na rota (impediria testar a engine sem HTTP);
  microsserviço separado para a IA (custo de deploy e latência injustificável na PoC).
- **Consequências:** a engine é testável isoladamente e o LLM é substituível.
  Dívida: `recommendation.service.ts` também expõe `listProfiles()` e `listCatalog()`,
  concentrando leitura de dados que em produção teria repositórios próprios.

### D03 — Monorepo com `frontend/` e `backend/`
**Status:** Aceita

- **Contexto:** três integrantes trabalhando em paralelo e entrega por um único link de repositório,
  conforme o enunciado.
- **Decisão:** um repositório com `frontend/` (Vite) e `backend/` (Node), mais `docs/` e `API.md` na raiz.
  Cada pacote tem seu próprio `package.json` e `node_modules`; um `package.json` raiz opcional
  orquestra os dois com `concurrently`.
- **Alternativas:** dois repositórios (dobraria o custo de coordenação e de entrega);
  npm workspaces (adiantaria complexidade de hoisting sem benefício na PoC);
  backend dentro de `frontend/src` (runtimes distintos: browser e Node não compartilham build).
- **Consequências:** um link para entregar, histórico único, fácil de clonar e rodar.
  Dívida: sem workspaces, cada pacote instala dependências separadamente.

### D04 — No backend, tipos dentro dos módulos sem pasta `types/`
**Status:** Aceita

- **Contexto:** a árvore de pastas do backend foi acordada e não deveria crescer.
- **Decisão:** tipos de domínio vivem no módulo mais baixo da cadeia:
  `ContentItem` e `LLMClient` em `ai/llm/llmClient.ts`; `Profile`, `Mood` e `ViewingContext`
  em `ai/contextAnalyzer.ts`; `QueueItem` em `ai/queueBuilder.ts`.  
  Escopo: a decisão vale **apenas para o backend**. O frontend mantém `src/types/`
  (`content.ts`, `profile.ts`, `recommendation.ts`), porque ali os tipos são compartilhados
  entre componentes, hooks e services sem uma cadeia de camadas única. Não é contradição.
- **Alternativas:** criar `src/types/` (mais organizado, mas altera a árvore combinada).
- **Consequências:** zero imports circulares e nenhum arquivo extra.
  Dívida: tipos de conteúdo morarem junto do contrato do LLM é conceitualmente impuro;
  extrair para `types/` é o primeiro refactor pós-PoC.
  
### D05 — Catálogo unificado em `data/catalog.json`, com mídia real
**Status:** Aceita

- **Contexto:** o pilar "Grade + Catálogos" exige metadados unificados de TV aberta e apps,
  e o enunciado proíbe simular *apenas* o uso do conteúdo/metadados.
- **Decisão:** um JSON estático com 8 itens (5 VOD + 3 canais), todos com `mediaUrl` apontando
  para mídias públicas reais (amostras em MP4 e stream HLS de teste).
  O campo `broadcastWindow` representa a grade; `isAvailable()` filtra canais fora do ar.
- **Alternativas:** banco + crawler de EPG (fora de escopo);
  catálogo com URLs fictícias (violaria o enunciado, pois nada seria reproduzível).
- **Consequências:** a unificação grade/catálogo é demonstrável e o player toca conteúdo de verdade.
  Dívida: catálogo pequeno, congelado e sem sincronização com fonte externa.

### D06 — Perfis hard coded em memória
**Status:** Aceita

- **Contexto:** o pilar "Profile Manager" precisa existir, mas cadastro e autenticação não são o foco.
- **Decisão:** três perfis fixos em `PROFILES` no service (`profile-1`, `profile-2`, `profile-3`),
  variando gêneros favoritos, humor padrão e limite de classificação etária.
- **Alternativas:** CRUD com banco (consomiria tempo da demo sem provar a tese da IA).
- **Consequências:** troca de perfil altera a fila de forma visível, provando a personalização.
  Dívida declarada: sem persistência, sem login, sem histórico assistido.

### D07 — Recomendação em dois estágios: híbrido determinístico antes do LLM
**Status:** Aceita

- **Contexto:** enviar o catálogo inteiro ao LLM é caro, lento e instável para uma demo ao vivo.
- **Decisão:** `hybridRecommender.ts` filtra (classificação etária + grade horária) e pontua
  por conteúdo, entregando no máximo 12 candidatos ao LLM, que reordena e justifica.
  Pesos: gênero 0,35 · humor 0,25 · faixa horária 0,15 · duração 0,10 · popularidade 0,15.
- **Alternativas:** LLM puro sobre todo o catálogo (mais tokens e mais variância);
  só heurística (não atenderia o "+ LLM" da proposta).
- **Consequências:** menor custo, menor latência e um piso de qualidade estável.
  Dívida: pesos definidos empiricamente, sem avaliação offline nem métricas de ranking.

### D08 — LLM real atrás da interface `LLMClient`, via `fetch` nativo
**Status:** Aceita

- **Contexto:** o processamento de IA não pode ser apenas simulado, mas o provedor pode mudar.
- **Decisão:** `llmClient.ts` define o contrato; `openaiClient.ts` implementa com `fetch` do Node 20+
  (`/chat/completions`, `temperature 0.4`, `response_format: json_object`).
  `OPENAI_BASE_URL` permite apontar para qualquer endpoint compatível, inclusive Ollama local.
- **Alternativas:** SDK oficial (dependência extra para uma única chamada);
  LLM falso retornando texto pronto (proibido pelo enunciado).
- **Consequências:** nenhuma dependência nova; troca de provedor por variável de ambiente;
  IDs retornados são validados contra o catálogo, impedindo conteúdo inventado.
  Dívida: sem *retry* e sem streaming de resposta.

### D09 — Fusão de scores 60/40 e regra de diversidade de fonte
**Status:** Aceita

- **Contexto:** o zapping sem atrito entre broadcast e streaming é o diferencial da proposta.
- **Decisão:** score final = `0,6 × LLM + 0,4 × heurística`.
  A fila não admite mais de **2 itens consecutivos da mesma fonte** (`MAX_SAME_SOURCE_IN_A_ROW`).
- **Alternativas:** ordenar só pelo LLM (poderia gerar 8 VODs seguidos e esconder o zapping).
- **Consequências:** a alternância TV aberta ↔ streaming fica visível na demonstração.
  Dívida conhecida e aceita: **o score não é estritamente decrescente na fila**, porque um item
  bem pontuado pode ser adiado pela regra de diversidade. Isso está documentado em `API.md`.

### D10 — Fallback heurístico explícito via `engine.llm.used`
**Status:** Aceita

- **Contexto:** a apresentação é online; internet ou cota da API podem falhar ao vivo.
- **Decisão:** se faltar chave, houver erro HTTP ou timeout (`LLM_TIMEOUT_MS`, padrão 12 s),
  a fila é montada só com o motor híbrido e a resposta traz `engine.llm.used = false`.
- **Alternativas:** derrubar a requisição com 500 (demo morreria na frente do avaliador);
  esconder o fallback (desonesto e contrário ao enunciado).
- **Consequências:** a demo nunca trava e o público sabe exatamente qual motor rodou.
  Dívida: sem chave configurada, a PoC roda em modo degradado — a chave é obrigatória na apresentação.
- **Distinção importante:** existem dois fallbacks diferentes no sistema.
  O de D10 é **no backend**: o LLM caiu, o motor híbrido assume, e a recomendação
  continua sendo processamento real de IA — sinalizado por `engine.llm.used = false`.
  O segundo é **no frontend** (`mocks/fallbackQueue.ts`): a API inteira está fora do ar e uma
  fila hardcoded é exibida. Esse é o **único ponto da PoC onde a recomendação é simulada**,
  registrado como limitação 17 e sinalizado na UI como modo offline.
  Ver Diagrama 9 em `arquitetura.md`.

### D11 — Esquema próprio de deep link `sintonia://`
**Status:** Aceita

- **Contexto:** o pilar "Deep Linking" exige saltar direto para o conteúdo no app ou no canal.
- **Decisão:** dois formatos canônicos:
  `sintonia://play?provider=<app>&id=<conteudo>` e `sintonia://tune?channel=<n>`.
  Cada item da fila traz também `transition` (`open-app` ou `tune`) e `mediaUrl`.
- **Alternativas:** deep links reais de apps comerciais (exigiriam contas, apps instalados
  e esquemas não documentados publicamente).
- **Consequências:** o contrato é explícito, testável e resolvível pelo frontend.
  Dívida declarada: os links são resolvidos pelo próprio player da PoC, não por apps de terceiros.

### D12 — Player persistente fora das rotas
**Status:** Aceita

- **Contexto:** "Persistent Media Player" e zapping sem atrito são o núcleo da experiência.
- **Decisão:** o player é montado no layout raiz, acima do roteador; navegar ou trocar de item
  troca a **fonte**, nunca desmonta o componente.
- **Alternativas:** player por página (cada troca recarregaria o vídeo e produziria tela preta).
- **Consequências:** transição contínua entre broadcast e VOD, demonstrável ao vivo.
  Dívida: sem pré-buffer do próximo item, há um breve intervalo de carregamento na troca.

### D13 — Agente opcional e sob controle do usuário
**Status:** Aceita

- **Contexto:** o README afirma que "o processo é opcional e respeita o desejo do usuário".
- **Decisão:** o modo agente é opt-in; o usuário pode sobrescrever o humor via `?mood=`,
  trocar de perfil, pular itens ou sair do modo automático e navegar pelo catálogo.
- **Alternativas:** fila automática impositiva (contradiria a proposta e criaria sensação de perda de controle).
- **Consequências:** a redução da fadiga de escolha não custa autonomia.
  Dívida: não há aprendizado por feedback (like/skip não realimentam o perfil nesta PoC).

### D14 — Proxy do Vite em vez de URL absoluta no frontend
**Status:** Aceita

- **Contexto:** frontend em `:5173` e backend em `:3001` gerariam CORS e URLs fixas no código.
- **Decisão:** `server.proxy['/api'] → http://localhost:3001` no `vite.config.ts`;
  o frontend chama sempre `/api/...`. `cors()` fica ativo no backend como rede de segurança.
- **Alternativas:** `VITE_API_URL` absoluta (funciona, mas espalha configuração de ambiente no cliente).
- **Consequências:** mesmo *origin* em desenvolvimento e nenhum endpoint hardcoded no React.
  Dívida: em produção seria necessário proxy reverso ou servir o build pelo backend.

### D15 — Zustand para estado do player e da fila
**Status:** Aceita

- **Contexto:** o player persistente precisa compartilhar estado com feed, perfil e navegação.
- **Decisão:** Zustand, com fatias de perfil, player e feed.
- **Alternativas:** Redux Toolkit (mais boilerplate do que a PoC comporta);
  Context puro (re-renderizações amplas em uma UI que atualiza a fila com frequência).
- **Consequências:** pouco código e leitura direta do estado atual do player.
  Dívida: sem devtools de time-travel nem middleware de efeitos.

### D16 — Navegação por foco (D-pad) na interface
**Status:** Aceita

- **Contexto:** TV 3.0 se opera com controle remoto, não com mouse.
- **Decisão:** utilitário de foco espacial e componentes focáveis, navegáveis pelas setas.
- **Alternativas:** UI de mouse (descaracterizaria o contexto de TV na demonstração).
- **Consequências:** a demo se parece com uma TV, reforçando a proposta.
  Dívida: sem suporte a comandos de voz nem a controle remoto real via CEC.

### D17 — Sem banco, autenticação, cache ou observabilidade
**Status:** Aceita

- **Contexto:** 15 minutos de apresentação e escopo de PoC.
- **Decisão:** dados em memória/JSON, API aberta, sem rate limit, sem logs estruturados,
  sem handler global de 404/erro (o tratamento vive no controller).
- **Alternativas:** SQLite + JWT + logger (agregariam tempo sem validar a tese central).
- **Consequências:** setup de um comando por pacote.
  Dívida: **não usar como base de produção** sem adicionar essas camadas.

### D18 — Nomes de arquivo em ASCII
**Status:** Aceita

- **Contexto:** documentos com acento (`decisões.md`) geram URLs percent-encoded e atrito em scripts.
- **Decisão:** `docs/decisoes.md`, `API.md`, títulos internos com acentuação normal.
- **Consequências:** links estáveis no GitHub e em qualquer CI.

---

## 4. Matriz de conformidade com o enunciado

O enunciado proíbe simular *apenas* o conteúdo/metadados ou o processamento de IA.
A tabela abaixo indica, pilar por pilar, o que é real e onde está a evidência no código.

| Pilar da proposta | Implementação | Real? | Evidência |
|---|---|---|---|
| Profile Manager | 3 perfis com gêneros, humor e faixa etária; alteram a fila | Parcial (dados fixos, efeito real) | `services/recommendation.service.ts` |
| Grade + Catálogos unificados | JSON único com VOD + canais e janela de exibição; grade filtra por hora | Sim (metadados estáticos, lógica real) | `data/catalog.json`, `ai/hybridRecommender.ts` |
| Contexto (horário, humor, perfil) | Deriva faixa horária, tipo de dia e humor do relógio e do perfil | Sim | `ai/contextAnalyzer.ts` |
| Recomendação híbrida | Filtro etário + grade + score ponderado de 5 sinais | Sim | `ai/hybridRecommender.ts` |
| LLM | Chamada HTTP real a modelo compatível OpenAI, com validação de IDs | Sim | `ai/llm/openaiClient.ts`, `ai/llm/prompts.ts` |
| Fila contínua sem menus | Fusão de scores + diversidade de fonte + posição | Sim | `ai/queueBuilder.ts` |
| Deep Linking | Esquema `sintonia://` + `transition` por item | Parcial (resolvido pelo próprio player) | `data/catalog.json`, `utils/deepLink.ts` |
| Persistent Media Player | Player fora das rotas, troca apenas a fonte | Sim | `components/player/PersistentPlayer.tsx` |
| Reprodução de conteúdo | MP4 e HLS públicos, tocados de verdade | Sim | campo `mediaUrl` do catálogo |

---

## 5. Limitações, mockups e hard codings (declaração explícita)

Exigido pelo enunciado. Nada abaixo está escondido no código.

**Hard coding**
1. Três perfis fixos em memória (`PROFILES`), sem cadastro nem persistência.
2. Catálogo de 8 itens em `data/catalog.json`, sem sincronização externa.
3. Pesos do score híbrido (0,35 / 0,25 / 0,15 / 0,10 / 0,15) e fusão 60/40 definidos à mão.
4. Tabelas de afinidade por faixa horária e de duração máxima por faixa.
5. Limite de 12 candidatos ao LLM e `limit` da fila entre 1 e 20 (padrão 8).
6. Justificativas do fallback heurístico são frases-template.

**Mockups e partes simuladas**
7. Canais de TV aberta representados por stream HLS de teste — não há sinal de TV 3.0 real disponível.
8. A "grade" é uma janela de horas por canal, não um EPG completo.
9. Deep links `sintonia://` resolvidos pelo player da PoC, não por apps comerciais instalados.
10. Posters e sinopses de filmes abertos (Blender Foundation) e amostras públicas.
11. Ausência de pré-buffer: a troca de fonte tem um breve carregamento.

**Fora de escopo nesta PoC**
12. Autenticação, autorização, perfis por dispositivo, controle parental enforceado no player.
13. Histórico assistido, feedback (like/skip) realimentando o perfil, avaliação de ranking.
14. Cache, rate limit, retry do LLM, logs estruturados, testes de carga.
15. Paginação/refresh incremental da fila e recomendação em tempo real via WebSocket.
16. Integração com APIs comerciais de catálogo ou com o middleware real da TV 3.0.

Itens identificados na revisão cruzada entre `arquitetura.md`, `API.md` e o código.
A numeração 1–16 foi preservada porque é referenciada por outros documentos
(`API.md` §9 cita a limitação 9).

17. `frontend/src/mocks/fallbackQueue.ts`: fila de reserva exibida quando a API está
    inacessível. **Único ponto da PoC em que a recomendação é simulada**, distinto do
    fallback heurístico do backend (D10), que continua sendo IA real. Deve ser sinalizado
    na interface como modo offline.
18. `frontend/src/components/profile/ProfileEditor.tsx`: previsto na árvore, **fora de escopo**.
    Não existe endpoint de criação ou edição de perfis (`API.md` §13). A UI apenas seleciona
    entre os três perfis fixos.
---

## 6. Riscos da demonstração e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Internet instável na apresentação | LLM não responde | Timeout de 12 s + fallback híbrido com `engine.llm.used = false` |
| Cota/chave da API inválida | Fila sem justificativa do LLM | Verificar `GET /api/health` → `llmConfigured: true` antes de começar |
| Horário da demo fora da janela de um canal | Canal não aparece na fila | Canal 7 tem janela 0–24 h, garantindo broadcast sempre disponível |
| Porta 3001 ou 5173 ocupada | Servidor não sobe | `PORT` configurável por `.env`; conferir antes |
| Frontend sem proxy configurado | Erro de CORS / 404 no feed | `server.proxy['/api']` no `vite.config.ts` |
| Ordem da fila parecer incoerente | Questionamento na arguição | Explicar a regra de diversidade (D09) e que o score não é monotônico |
| Vídeo externo bloqueado na rede | Player não toca | Ter um MP4 local de reserva em `frontend/public/` |

---

## 7. Próximos passos (pós-PoC)

1. Extrair tipos para `src/types/` e dados para repositórios com SQLite.
2. Popular o catálogo a partir de uma API real de metadados e de um EPG real.
3. Aprender os pesos com feedback implícito (assistiu, pulou, abandonou).
4. Pré-buffer do próximo item para zapping verdadeiramente sem intervalo.
5. Testes automatizados da engine com relógio congelado e LLM dublê.
6. Autenticação, perfis por dispositivo e métricas de qualidade da recomendação.

---

## 8. Divisão de trabalho sugerida

| Frente | Responsável sugerido | Entregáveis |
|---|---|---|
| Frontend TV (feed, player persistente, foco D-pad) | Isadora | `components/`, `pages/`, `hooks/`, `store/` |
| Backend e contratos (API, camadas, catálogo) | Igor | `routes/`, `controllers/`, `services/`, `data/`, `API.md` |
| Engine de IA (contexto, híbrido, LLM, prompts) | Filipe | `ai/`, ajustes de prompt, testes da engine |

A divisão é sugestão de organização; as decisões deste documento são do grupo.

---