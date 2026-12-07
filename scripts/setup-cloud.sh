#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

npm ci
if [[ "$(uname -s)" == Linux ]]; then
  npx playwright install --with-deps chromium
else
  npx playwright install chromium
fi
npm run build
