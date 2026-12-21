#!/bin/bash
# Firestore security-rules tests against a throwaway emulator.
set -e
cd "$(dirname "$0")/.."
source scripts/java-env.sh
exec pnpm exec firebase emulators:exec --only firestore --project demo-myfit \
  "pnpm exec vitest run --config vitest.rules.config.ts"
