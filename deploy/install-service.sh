#!/usr/bin/env bash
# Install the sandUI server as a systemd service so it autostarts at boot
# and restarts automatically if it crashes. Requires sudo.
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)/sandui.service"
DEST="/etc/systemd/system/sandui.service"

sudo cp "$SRC" "$DEST"
sudo systemctl daemon-reload
sudo systemctl enable --now sandui.service
sudo systemctl status sandui.service --no-pager
