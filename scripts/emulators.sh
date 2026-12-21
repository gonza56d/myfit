#!/bin/bash
# Firebase Auth + Firestore emulators with persisted data. Usage: scripts/emulators.sh [extra firebase args]
set -e
cd "$(dirname "$0")/.."
source scripts/java-env.sh
mkdir -p .emulator-data
exec pnpm exec firebase emulators:start --only auth,firestore --project demo-myfit \
  --import=.emulator-data --export-on-exit "$@"
