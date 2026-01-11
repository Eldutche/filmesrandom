#!/bin/bash
# Script para executar o app localmente

echo "🎬 MovieRandom - Test Server"
echo "================================"
echo ""
echo "Iniciando servidor local..."
echo ""

# Detectar sistema operacional
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    echo "📱 Abrindo em http://localhost:8000"
    python3 -m http.server 8000 --directory www
    sleep 1
    open http://localhost:8000
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    echo "📱 Acesse http://localhost:8000"
    python3 -m http.server 8000 --directory www
elif [[ "$OSTYPE" == "msys" ]]; then
    # Windows (Git Bash)
    echo "📱 Acesse http://localhost:8000"
    python -m http.server 8000 --directory www
else
    # Fallback
    echo "📱 Acesse http://localhost:8000"
    python3 -m http.server 8000 --directory www
fi
