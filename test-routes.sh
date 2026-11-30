#!/usr/bin/env bash
# Smoke-test every route served by server.js.
set -uo pipefail

BASE="${BASE:-http://localhost:4548}"
FAILURES=0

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

check "/"
check "/demo"
check "/health"
check "/files/"
check "/assets/core.js"
check "/assets/styles.css"
check "/assets/element-runtime.js"
check "/app.html"
check "/assets/app.js"
for module in shared overview basic components examples demos ideas-admin toolkit studio web-elements elements everything idea-toolbars; do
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
check "/api/admin/ideas" "401"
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
