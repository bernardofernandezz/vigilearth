#!/usr/bin/env bash
set -euo pipefail

pushd "$(dirname "$0")/.." >/dev/null

echo "[+] Installing infra deps"
pushd infrastructure/cdk >/dev/null
npm ci
npx cdk bootstrap || true
npx cdk deploy --all --require-approval never
popd >/dev/null

echo "[+] Building frontend"
pushd frontend >/dev/null
npm ci
npm run build
popd >/dev/null

echo "[+] Done"
