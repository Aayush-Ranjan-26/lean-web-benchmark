#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PLAYWRIGHT_BROWSERS_PATH="$PWD/browsers"
python scripts/execute.py
python scripts/rescore.py
node scripts/screenshots.mjs
python scripts/compose.py
python scripts/report.py

