#!/usr/bin/env bash
# Start (or restart) the sandUI server in the background so it keeps running.
set -euo pipefail

cd "$(dirname "$0")"

PID_FILE="server.pid"
LOG_FILE="server.log"
PORT="${PORT:-4548}"

# A systemd-managed instance (or any other running instance) already owns the port.
if curl -fsS "http://localhost:$PORT/health" >/dev/null 2>&1; then
  echo "sandUI server already running on http://localhost:$PORT (managed externally)"
  exit 0
fi

if [ -f "$PID_FILE" ]; then
  OLD_PID="$(cat "$PID_FILE" || true)"
  if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    echo "sandUI server already running (PID $OLD_PID) on http://localhost:$PORT"
    exit 0
  fi
fi

nohup env PORT="$PORT" node server.js >> "$LOG_FILE" 2>&1 &
NEW_PID=$!
echo "$NEW_PID" > "$PID_FILE"

# Give it a moment to bind the port, then verify.
sleep 1
if kill -0 "$NEW_PID" 2>/dev/null && curl -fsS "http://localhost:$PORT/health" >/dev/null 2>&1; then
  echo "sandUI server started (PID $NEW_PID) on http://localhost:$PORT"
  echo "  demo:  http://localhost:$PORT/"
  echo "  demo:  http://localhost:$PORT/demo/devices"
  echo "  files: http://localhost:$PORT/files/"
else
  echo "sandUI server failed to start; see $LOG_FILE" >&2
  exit 1
fi
