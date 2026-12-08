#!/usr/bin/env bash
# Run the browser E2E suites locally against a disposable Postgres and `next start`,
# without needing Docker when PostgreSQL is installed locally (e.g. Homebrew).
# Usage:
#   bash scripts/test-e2e-local.sh                              # full CI E2E suite
#   bash scripts/test-e2e-local.sh test/agent-guide.e2e.test.ts # targeted file(s)
#   E2E_REBUILD=1 bash scripts/test-e2e-local.sh ...            # force `npm run build` first
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

find_pg_bin() {
  if command -v initdb >/dev/null 2>&1 && command -v pg_ctl >/dev/null 2>&1; then
    dirname "$(command -v pg_ctl)"
    return 0
  fi
  local dir
  for dir in /opt/homebrew/opt/postgresql@*/bin /usr/local/opt/postgresql@*/bin /usr/lib/postgresql/*/bin; do
    if [ -x "$dir/initdb" ] && [ -x "$dir/pg_ctl" ]; then
      echo "$dir"
      return 0
    fi
  done
  return 1
}

if [ -z "${E2E_CHROME:-}" ]; then
  for candidate in \
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    "/Applications/Chromium.app/Contents/MacOS/Chromium" \
    "$(command -v google-chrome 2>/dev/null || true)" \
    "$(command -v chromium 2>/dev/null || true)" \
    "$(command -v chromium-browser 2>/dev/null || true)"; do
    if [ -n "$candidate" ] && [ -x "$candidate" ]; then
      export E2E_CHROME="$candidate"
      break
    fi
  done
fi

if [ ! -x "dist-archive/reader" ]; then
  npm run build:archive >/dev/null 2>&1 || echo "Note: dist-archive/reader not built (install libarchive to run archive extraction E2E)." >&2
fi

if [ "${E2E_REBUILD:-0}" = "1" ] || [ ! -f ".next/BUILD_ID" ]; then
  npm run build
fi

mkdir -p test-results
tmp_root="$(mktemp -d "${TMPDIR:-/tmp}/verygist-e2e.XXXXXX")"
app_data="$tmp_root/appdata"
mkdir -p "$app_data"

pg_port="$(node -e 'const s=require("node:net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')"
app_port="$(node -e 'const s=require("node:net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')"
app_pid=""
pg_mode=""
pg_bin=""
pg_data="$tmp_root/pgdata"
pg_container="verygist-e2e-pg-$$"

cleanup() {
  if [ -n "$app_pid" ]; then
    kill "$app_pid" 2>/dev/null || true
    wait "$app_pid" 2>/dev/null || true
  fi
  if [ "$pg_mode" = "native" ] && [ -n "$pg_bin" ]; then
    "$pg_bin/pg_ctl" -D "$pg_data" -m immediate stop >/dev/null 2>&1 || true
  elif [ "$pg_mode" = "docker" ]; then
    docker rm -fv "$pg_container" >/dev/null 2>&1 || true
  fi
  rm -rf "$tmp_root"
}
trap cleanup EXIT

if pg_bin="$(find_pg_bin)"; then
  pg_mode="native"
  "$pg_bin/initdb" -D "$pg_data" -U test --auth=trust --no-locale --encoding=UTF8 >/dev/null 2>&1
  "$pg_bin/pg_ctl" -D "$pg_data" -l "$tmp_root/pg.log" -o "-p $pg_port -k $tmp_root -h 127.0.0.1" start >/dev/null
  "$pg_bin/createdb" -h 127.0.0.1 -p "$pg_port" -U test test
  db_url="postgres://test@127.0.0.1:$pg_port/test?sslmode=disable"
elif command -v docker >/dev/null 2>&1; then
  pg_mode="docker"
  docker run -d --rm --tmpfs /var/lib/postgresql --name "$pg_container" -p "127.0.0.1:$pg_port:5432" \
    -e POSTGRES_USER=test -e POSTGRES_PASSWORD=test -e POSTGRES_DB=test postgres:18-alpine >/dev/null
  for i in $(seq 1 60); do
    if docker exec "$pg_container" pg_isready -U test -d test >/dev/null 2>&1; then break; fi
    if [ "$i" = 60 ]; then echo "Disposable Postgres did not become ready" >&2; exit 1; fi
    sleep 1
  done
  db_url="postgres://test:test@127.0.0.1:$pg_port/test?sslmode=disable"
else
  echo "Neither local PostgreSQL (initdb/pg_ctl) nor docker was found." >&2
  exit 1
fi

base="http://127.0.0.1:$app_port"
ARTIFACT_PUBLIC_URL="$base" \
ARTIFACT_DATABASE_URL="$db_url" \
ARTIFACT_DATA_DIR="$app_data" \
ARTIFACT_CREATE_POLICY=open \
ARTIFACT_DEFAULT_VISIBILITY=public \
ARTIFACT_RATE_LIMIT=off \
ARTIFACT_ADMIN_EMAILS=sharing-admin@example.test \
PUBLISH_API_TOKEN=image-mcp-acceptance-token \
npx next start -H 127.0.0.1 -p "$app_port" > "$tmp_root/app.log" 2>&1 &
app_pid=$!

for i in $(seq 1 60); do
  if curl -fsS "$base/" >/dev/null 2>&1; then break; fi
  if [ "$i" = 60 ]; then
    echo "Local test server failed to start:" >&2
    cat "$tmp_root/app.log" >&2
    exit 1
  fi
  sleep 0.5
done

# shellcheck source=scripts/e2e-suites.sh
source scripts/e2e-suites.sh

run_vitest() {
  HOME_E2E_DEFAULT_VISIBILITY=public \
  COMMENT_PREVIEW_E2E=1 \
  PUBLISH_E2E_URL="$base" \
  PUBLISH_E2E_TOKEN=image-mcp-acceptance-token \
  VIEWER_E2E_URL="$base" \
  MCP_E2E_URL="$base" \
  MCP_E2E_TOKEN=image-mcp-acceptance-token \
  MY_SITES_E2E_URL="$base" \
  SHARING_E2E_URL="$base" \
  SHARE_EDUCATION_E2E_URL="$base" \
  RBAC_E2E_ADMIN_TOKEN=image-mcp-acceptance-token \
  RBAC_E2E_URL="$base" \
  ARTIFACT_DB_DRIVER=postgres \
  ARTIFACT_DATABASE_URL="$db_url" \
  ARTIFACT_DATA_DIR="$app_data" \
  npx vitest run "$@"
}

if [ "$#" -gt 0 ]; then
  run_vitest "$@"
  exit 0
fi

status=0
node scripts/test-agent-documents.mjs "$base" || status=1
run_vitest "${E2E_PUBLIC_TESTS[@]}" || status=1
run_vitest "${E2E_RBAC_TESTS[@]}" || status=1
exit "$status"
