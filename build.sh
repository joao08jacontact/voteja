#!/bin/bash

# Build script para Vote JA
# Este script prepara a aplicação para deployment

set -e  # Exit on error

echo "🚀 Iniciando build do Vote JA..."

# Verificar se node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

# Build frontend (Vite)
echo "🎨 Building frontend..."
npm run build 2>&1 | grep -v "Browserslist" || true

# Build backend (esbuild) - incluindo server/app.ts
echo "⚙️ Building backend..."
npx esbuild server/index.ts server/app.ts server/routes.ts server/storage.ts server/vite.ts \
    --platform=node \
    --packages=external \
    --bundle \
    --format=esm \
    --outdir=dist

# Instalar dependências da API do Vercel
if [ -d "api" ]; then
    echo "📦 Instalando dependências serverless..."
    cd api && npm install && cd ..
fi

echo "✅ Build completo!"
echo ""
echo "📁 Arquivos gerados:"
echo "   - Frontend: dist/public/"
echo "   - Backend: dist/"
echo "   - Serverless: api/"
echo ""
echo "🎯 Próximos passos:"
echo "   - Para Vercel: vercel --prod"
echo "   - Para Firebase: firebase deploy"
echo ""
