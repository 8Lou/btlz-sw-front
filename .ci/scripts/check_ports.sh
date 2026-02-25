#!/usr/bin/env bash
set -euo pipefail

PORT=""
for p in {5001..5005}; do
  if ! ss -tuln | grep -q ":$p "; then
    PORT=$p
    export PORT
    echo "Selected PORT=$PORT"
    break
  fi
done

if [ -z "$PORT" ]; then
  echo "Все порты заняты" >&2
  exit 1
fi
