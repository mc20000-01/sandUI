#!/usr/bin/env bash
# Smoke-test every route served by server.js.
set -uo pipefail

BASE="${BASE:-http://localhost:4548}"
FAILURES=0
STARTED_SERVER=0
SERVER_PID=""
TMP_DATA_DIR=""

cleanup() {
  if [ "$STARTED_SERVER" = "1" ] && [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" >/dev/null 2>&1 || true
    wait "$SERVER_PID" >/dev/null 2>&1 || true
  fi
  if [ -n "$TMP_DATA_DIR" ] && [ -d "$TMP_DATA_DIR" ]; then
    rm -rf "$TMP_DATA_DIR"
  fi
}
trap cleanup EXIT

print_local_checks() {
  cat <<'EOF'
Local checks:
  for f in server.js assets/*.js assets/app-pages/*.js assets/pages/*.js scripts/*.js; do node --input-type=module --check < "$f"; done
  python3 -m py_compile scripts/ascii-preview.py scripts/check-css-scale.py
  python3 scripts/check-css-scale.py
  python3 scripts/check-css-scale.py --json
  node --test tests/*.test.mjs
  SANDUI_URL="http://localhost:4548" node scripts/sandui-toolkit.js routes
  SANDUI_URL="http://localhost:4548" node scripts/sandui-toolkit.js doctor
  SANDUI_DATA_DIR=/tmp/sandui-test-data PORT=0 ./test-routes.sh
  SELF_TEST=1 SANDUI_DATA_DIR=/tmp/sandui-test-data PORT=0 ./test-routes.sh
EOF
}

ensure_server() {
  if curl -fsS "$BASE/health" >/dev/null 2>&1; then
    return 0
  fi
  if [ -n "${BASE_SET_BY_USER:-}" ]; then
    echo "Server not reachable at $BASE"
    exit 1
  fi
  TMP_DATA_DIR="$(mktemp -d /tmp/sandui-routes-XXXXXX)"
  PORT="${PORT:-0}" HOST="${HOST:-127.0.0.1}" SANDUI_DATA_DIR="${SANDUI_DATA_DIR:-$TMP_DATA_DIR}" node server.js >"$TMP_DATA_DIR/server.log" 2>&1 &
  SERVER_PID=$!
  STARTED_SERVER=1
  for _ in $(seq 1 80); do
    if grep -q 'sandUI server listening on http://localhost:' "$TMP_DATA_DIR/server.log"; then
      BASE="http://localhost:$(grep -o 'http://localhost:[0-9]*' "$TMP_DATA_DIR/server.log" | tail -n1 | sed 's#.*:##')"
      break
    fi
    sleep 0.1
  done
  if ! curl -fsS "$BASE/health" >/dev/null 2>&1; then
    echo "Failed to start isolated server for route checks."
    [ -f "$TMP_DATA_DIR/server.log" ] && tail -n 40 "$TMP_DATA_DIR/server.log"
    exit 1
  fi
}

if [ -n "${BASE+x}" ]; then BASE_SET_BY_USER=1; fi
if [ -z "${BASE:-}" ]; then BASE="http://localhost:4548"; fi
print_local_checks
ensure_server

check() {
  local route="$1"
  local expected="${2:-200}"
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' "$BASE$route" || true)"
  if [ "$code" = "$expected" ]; then
    printf 'ok   %-40s %s\n' "$route" "$code"
  else
    printf 'FAIL %-40s got %s, expected %s\n' "$route" "$code" "$expected"
    FAILURES=$((FAILURES + 1))
  fi
}

check_any() {
  local route="$1"
  shift
  local expected="$*"
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' "$BASE$route" || true)"
  if printf '%s\n' "$@" | grep -qx "$code"; then
    printf 'ok   %-40s %s\n' "$route" "$code"
  else
    printf 'FAIL %-40s got %s, expected one of %s\n' "$route" "$code" "$expected"
    FAILURES=$((FAILURES + 1))
  fi
}

check "/"
check "/demo"
check "/ideas"
check "/ideas/id1795998040912-ihvkdr"
check "/ideas/id1795994180991-7r54os"
check "/ideas/id1795996134547-9kqgaj"
check "/ideas/id1796051910626-4826bf6c"
check "/ideas/id1796052005550-c50cb44c"
check "/health"
check "/files/"
check "/assets/core.js"
check "/assets/styles.css"
check "/assets/element-runtime.js"
check "/app.html"
check "/assets/app.js"
for module in shared overview basic components examples demos ideas-admin toolkit studio studio-specimens web-elements elements everything idea-toolbars; do
  check "/assets/app-pages/$module.js"
done
for script in toolkit elements everything; do
  check "/assets/pages/$script.js"
done

for page in index devices apps account primitives components elements everything toolkit studio web-elements examples ideas admin more-demos idea-demo idea-toolbars example-buttons example-cards example-forms example-data example-feedback demo-navigation demo-dashboard demo-files demo-settings demo-profile demo-media demo-chat demo-kanban; do
  check "/demo/$page"
  check "/files/$page.html"
done

check "/api/ideas"
check "/api/admin/status"
check "/api/admin/bans" "401"
# 403 means no admin IP has been claimed yet; 401 means no valid admin session.
check_any "/api/admin/ideas" "401" "403"
check "/demo/full"
check "/demo/admin"
check "/demo/buttons"
check "/demo/cards"
check "/demo/forms"
check "/demo/data"
check "/demo/feedback"

if [ "$FAILURES" -eq 0 ]; then
  echo "All routes passed."
else
  echo "$FAILURES route(s) failed."
  exit 1
fi

if [ "${SELF_TEST:-0}" = "1" ]; then
  echo "Running self tests..."
  python3 scripts/check-css-scale.py || exit 1
  node --test tests/*.test.mjs || exit 1
  echo "Self tests passed."
fi
