#!/usr/bin/env bash
# So-pii-ext VPS installer (idempotent).
# Usage on the target VPS, as root or with sudo:
#   TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=... bash install.sh
# Telegram values are optional here; if omitted, an existing .env is kept,
# otherwise .env is created from .env.example for you to fill in.
# Never prints the token. Does not log in to Shopee and does not claim coins:
# first login stays manual via noVNC (see README.md).
set -euo pipefail

REPO_URL="https://github.com/thang1834/So-pii-ext.git"
INSTALL_DIR="${INSTALL_DIR:-/opt/so-pii-ext}"
VPS_DIR="$INSTALL_DIR/vps"

log() { printf '[so-pii-ext] %s\n' "$*"; }
die() { printf '[so-pii-ext] ERROR: %s\n' "$*" >&2; exit 1; }

command -v git >/dev/null || die "git not found; install git first"
command -v docker >/dev/null || die "docker not found; install Docker first"
docker compose version >/dev/null 2>&1 || die "docker compose plugin not found"
command -v systemctl >/dev/null || die "systemctl not found; systemd is required for the timer"
DOCKER_BIN="$(command -v docker)"

if [ -d "$INSTALL_DIR/.git" ]; then
  log "Updating existing checkout in $INSTALL_DIR"
  git -C "$INSTALL_DIR" pull --ff-only
elif [ -e "$INSTALL_DIR" ]; then
  die "$INSTALL_DIR exists but is not a git checkout; move it aside or set INSTALL_DIR"
else
  log "Cloning $REPO_URL to $INSTALL_DIR"
  git clone "$REPO_URL" "$INSTALL_DIR"
fi

cd "$VPS_DIR"
mkdir -p data

if [ -n "${TELEGRAM_BOT_TOKEN:-}" ] || [ -n "${TELEGRAM_CHAT_ID:-}" ]; then
  [ -n "${TELEGRAM_BOT_TOKEN:-}" ] && [ -n "${TELEGRAM_CHAT_ID:-}" ] \
    || die "set both TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, or neither"
  umask 077
  printf 'TELEGRAM_BOT_TOKEN=%s\nTELEGRAM_CHAT_ID=%s\n' \
    "$TELEGRAM_BOT_TOKEN" "$TELEGRAM_CHAT_ID" > .env
  log "Wrote .env from environment (values not printed)"
elif [ -f .env ]; then
  log "Keeping existing .env"
else
  cp .env.example .env
  chmod 600 .env
  log "Created .env from .env.example — fill in TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID"
fi

log "Building image"
docker compose build

log "Installing systemd units (WorkingDirectory=$VPS_DIR, docker=$DOCKER_BIN)"
sed -e "s|^WorkingDirectory=.*|WorkingDirectory=$VPS_DIR|" \
    -e "s|^ExecStart=.*|ExecStart=$DOCKER_BIN compose run --rm checkin|" \
    systemd/so-pii-ext.service > /etc/systemd/system/so-pii-ext.service
cp systemd/so-pii-ext.timer /etc/systemd/system/so-pii-ext.timer
systemctl daemon-reload
systemctl enable --now so-pii-ext.timer

log "Timer status:"
systemctl list-timers so-pii-ext.timer --no-pager || true

cat <<EOF

Next steps (manual, once):
  1. Fill $VPS_DIR/.env if you have not yet.
  2. First Shopee login via noVNC:
       cd $VPS_DIR && docker compose --profile login run --rm --service-ports login
     From your own machine: ssh -L 6080:127.0.0.1:6080 <vps>
     Then open http://127.0.0.1:6080/vnc.html and log in by hand.
  3. Observe-only check (never clicks):
       cd $VPS_DIR && docker compose run --rm checkin --check
  4. The timer then runs daily at 08:00 Asia/Ho_Chi_Minh.
EOF
