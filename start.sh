#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8080}"

echo "🚀 Be Heard English | Learning Hub"
echo "📂 Serving: ${SCRIPT_DIR}"
echo "🌐 Portal Hub:     http://localhost:${PORT}/"
echo "📘 Grammar Master: http://localhost:${PORT}/EnglishGrammar/"
echo "⏹️  Press Ctrl+C to stop."
echo ""

cd "${SCRIPT_DIR}"
exec python3 -m http.server "${PORT}" --bind 127.0.0.1
