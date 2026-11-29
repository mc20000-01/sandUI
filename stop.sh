#!/usr/bin/env bash
# Stop the background sandUI server.
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f server.pid ]; then
  echo "No server.pid found; is the server running?"
  exit 0
fi

PID="$(cat server.pid || true)"
if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
  kill "$PID"
  echo "Stopped sandUI server (PID $PID)"
else
  echo "Server was not running (PID $PID)"
fi
rm -f server.pid
