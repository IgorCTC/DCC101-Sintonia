#!/usr/bin/env bash
set -euo pipefail

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRONTEND_DIR="$ROOT_DIR/frontend"
BACKEND_DIR="$ROOT_DIR/backend"

echo -e "${GREEN}🚀 Sintonia PoC — Iniciando ambiente de desenvolvimento${NC}"

# 1. Verifica se node_modules existem (monorepo D01: cada pacote tem seu próprio)
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  echo -e "${YELLOW}⚠️  Frontend: node_modules não encontrado. Instalando...${NC}"
  (cd "$FRONTEND_DIR" && npm install)
fi

if [ ! -d "$BACKEND_DIR/node_modules" ]; then
  echo -e "${YELLOW}⚠️  Backend: node_modules não encontrado. Instalando...${NC}"
  (cd "$BACKEND_DIR" && npm install)
fi

# 2. Garante que .env existe no backend (copia do example se necessário)
if [ ! -f "$BACKEND_DIR/.env" ]; then
  if [ -f "$BACKEND_DIR/.env.example" ]; then
    echo -e "${YELLOW}📋 Backend: .env não encontrado. Copiando de .env.example...${NC}"
    cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
    echo -e "${YELLOW}   ⚡ Edite backend/.env com sua chave OPENAI_API_KEY antes de testar a IA real.${NC}"
  else
    echo -e "${RED}❌ Backend: .env.example não encontrado. Crie backend/.env manualmente.${NC}"
    exit 1
  fi
fi

# 3. Função de cleanup para matar ambos os processos ao sair
cleanup() {
  echo -e "\n${YELLOW}🛑 Encerrando processos...${NC}"
  kill 0 2>/dev/null || true
  wait 2>/dev/null || true
  echo -e "${GREEN}✅ Sintonia encerrado.${NC}"
  exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 4. Inicia backend e frontend em paralelo
echo -e "${GREEN}📦 Iniciando Backend (porta 3001)...${NC}"
(cd "$BACKEND_DIR" && npm run dev) &
BACKEND_PID=$!

echo -e "${GREEN}🎨 Iniciando Frontend (porta 5173)...${NC}"
(cd "$FRONTEND_DIR" && npm run dev) &
FRONTEND_PID=$!

echo -e "${GREEN}✅ Sintonia rodando!${NC}"
echo -e "   Frontend: ${GREEN}http://localhost:5173${NC}"
echo -e "   Backend:  ${GREEN}http://localhost:3001${NC}"
echo -e "   API Docs: ${GREEN}http://localhost:3001/api/health${NC}"
echo -e "\nPressione ${YELLOW}Ctrl+C${NC} para parar ambos.\n"

# 5. Aguarda ambos os processos (permite que Ctrl+C acione o trap)
wait $BACKEND_PID $FRONTEND_PID