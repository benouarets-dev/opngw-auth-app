#!/usr/bin/env bash
# All quality and security gates of opngw-auth-app (Authenticator). There is deliberately no CI: run this before every push.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
step() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

step "dependencies"
npm ci --no-audit --no-fund
step "lint"
npx expo lint --max-warnings 0
step "typecheck"
npx tsc --noEmit
step "unit tests (RFC 4226 / 6238 vectors)"
npm test
step "expo doctor"
npx expo-doctor
step "bundle (ios, android)"
npx expo export --platform ios --platform android --output-dir "$(mktemp -d)" >/dev/null
step "Secret scan"
gitleaks dir --no-banner --redact --config .gitleaks.toml .

printf '\n\033[1;32mAll gates green.\033[0m\n'
