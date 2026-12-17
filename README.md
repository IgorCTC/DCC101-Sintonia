# DCC101-Sintonia

Prova de conceito do sistema de integração de um agente de IA para recomendação de conteúdo na TV 3.0, feito em React.

## Alunos integrantes

- Filipe Moreira Vidal
- Igor Correa Trifilio Campos
- Isadora Alexandre de Freitas

## Sintonia

O Sintonia propõe um agente de recomendação de conteúdo de TV 3.0 abordando tanto TV aberta quanto streaming, gerando um feed contínuo de conteúdo profilado para o usuário.

- O motor de IA entende o contexto e monta uma fila contínua sem menus para o usuário
- Utiliza o Deep Linking e o Persistent Media Player para fazer a transição fluida entre broadcast e streaming
- Reduz a fadiga de escolha no usuário
- O processo é opcional e respeita o desejo do usuário

## Tecnologias

Stack da prova de conceito.

**Frontend**
- React + TypeScript
- Vite.js
- Tailwind CSS
- Zustand (estado do player, da fila e do perfil)

**Backend**
- Node.js 20+
- Express 4 + TypeScript
- `tsx` em desenvolvimento, `tsc` no build
- `dotenv` e `cors`

**Engine de IA**
- **Motor híbrido próprio** (content-based): filtro por classificação etária e grade horária, mais score ponderado de 5 sinais — gênero, humor, faixa horária, duração e popularidade
- **LLM real** via API compatível com OpenAI (`gpt-4o-mini` por padrão), usado para reordenar os candidatos e gerar a justificativa de cada recomendação em português
- Configurável por `OPENAI_BASE_URL`, aceitando qualquer endpoint compatível, inclusive **Ollama local**
- **Fallback heurístico explícito**: se o LLM estiver indisponível, a fila é montada só com o motor híbrido e a resposta sinaliza `engine.llm.used = false`
- Chamada feita com `fetch` nativo do Node — sem SDK adicional

## Documentação

- [API.md](API.md) — contrato da API, modelos de dados, erros e roteiro de verificação
- [docs/arquitetura.md](docs/arquitetura.md) — arquitetura, hierarquia de pastas e 11 diagramas Mermaid
- [docs/decisoes.md](docs/decisoes.md) — decisões de arquitetura (ADRs), limitações e matriz de conformidade com o enunciado

## Como executar

Pré-requisito: Node.js 20 ou superior.

### Script de execução: (na raiz do projeto)
```bash
./scripts/exec.sh
```

**Backend**

```bash
cd backend
npm install
cp .env.example .env      # preencha OPENAI_API_KEY para ativar o LLM
npm run dev               # http://localhost:3001
```

**Frontend**

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

O Vite faz proxy de `/api` para `http://localhost:3001`, então o frontend não precisa de URL absoluta do backend.

Verificação rápida antes de demonstrar:

```bash
curl http://localhost:3001/api/health
```

`llmConfigured: true` indica que o LLM será usado. Com `false`, a PoC opera em modo híbrido.

## Limitações da PoC

Esta é uma implementação inicial para validar a ideia. Entre as principais limitações declaradas:

- Perfis fixos em memória e catálogo estático em JSON, sem banco nem autenticação
- Canais de TV aberta representados por stream HLS de teste — não há sinal de TV 3.0 real disponível
- Deep links `sintonia://` resolvidos pelo próprio player, não por apps de terceiros
- Sem pré-buffer: a troca de fonte tem um breve carregamento
- `mocks/fallbackQueue.ts` é o único ponto onde a recomendação é simulada, usado só quando a API está fora do ar

A lista completa e numerada, com a matriz do que é real e do que é simulado, está em [docs/decisoes.md](docs/decisoes.md).
