#!/usr/bin/env bash
set -euo pipefail
ENV_NAME="${ENV_NAME:-local}"
PROJECT="${PROJECT:-Chromium}"
while IFS= read -r spec; do
  [[ -z "$spec" || "$spec" =~ ^# ]] && continue
  echo "\nRunning $spec..."
  ENV_NAME="$ENV_NAME" npx playwright test "tests/e2e/$spec" --project="$PROJECT" --workers=1
  echo "Completed $spec"
done < tests/e2e/test-order.list
