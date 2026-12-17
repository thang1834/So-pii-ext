#!/usr/bin/env bash
# Native VPS check-in: plain Chromium (no automation control) under Xvfb,
# real X11 mouse click via xdotool. Verified 2026-12-17: Playwright clicks
# are ignored by Shopee anti-bot, X11 clicks on a manually-logged-in
# profile claim successfully (balance 100 -> 200).
# First login must be done manually via VNC in plain Chromium.
set -uo pipefail
cd "$(dirname "$0")"
export PROFILE_DIR="${PROFILE_DIR:-$PWD/data/profile}"
export STATE_FILE="${STATE_FILE:-$PWD/data/state.json}"
export SHOT_DIR="${SHOT_DIR:-$PWD/data/screenshots}"
export CHROMIUM_PATH="${CHROMIUM_PATH:-/usr/local/bin/chromium}"
mkdir -p "$SHOT_DIR" "$(dirname "$STATE_FILE")"
TODAY="$(TZ=Asia/Ho_Chi_Minh date +%F)"
SHOT="$SHOT_DIR/$TODAY-native.png"

# One attempt per day guard (same state file as checkin.mjs).
if grep -q "\"lastNativeAttemptDate\": \"$TODAY\"" "$STATE_FILE" 2>/dev/null; then
  echo "Already attempted today ($TODAY)."
  exit 4
fi

# Verify session/state first with the read-only checker.
CHECK_OUT="$(xvfb-run -a -s "-screen 0 1366x900x24" node checkin.mjs --check 2>&1)"
CHECK_EXIT=$?
echo "$CHECK_OUT"
if echo "$CHECK_OUT" | grep -q '"status":"claimed"\|Already claimed'; then
  echo "Already claimed today."
  exit 0
fi
if [ "$CHECK_EXIT" -ne 0 ]; then
  echo "Pre-check not claimable (exit $CHECK_EXIT); not clicking."
  exit "$CHECK_EXIT"
fi

python3 - "$STATE_FILE" "$TODAY" <<'PY'
import json, sys
path, today = sys.argv[1], sys.argv[2]
try:
    state = json.load(open(path))
except Exception:
    state = {}
state["lastNativeAttemptDate"] = today
json.dump(state, open(path, "w"), indent=2)
PY

# Plain Chromium on a private display; click with a real X11 mouse event.
Xvfb :98 -screen 0 1366x900x24 >/tmp/so-pii-native-xvfb.log 2>&1 &
XVFB_PID=$!
sleep 2
DISPLAY=:98 "$CHROMIUM_PATH" --no-sandbox --disable-dev-shm-usage \
  --user-data-dir="$PROFILE_DIR" --window-size=1366,900 \
  "https://shopee.vn/shopee-coins/?scenario=1" >/tmp/so-pii-native-chromium.log 2>&1 &
CHROME_PID=$!
sleep 14
DISPLAY=:98 import -window root "$SHOT"
COORDS="$(python3 find-button.py "$SHOT")" || {
  echo "Claim button not found in screenshot; not clicking. Shot: $SHOT"
  kill "$CHROME_PID" "$XVFB_PID" 2>/dev/null
  exit 3
}
echo "Clicking claim button at $COORDS"
DISPLAY=:98 xdotool mousemove $COORDS
sleep 1
DISPLAY=:98 xdotool click 1
sleep 7
DISPLAY=:98 import -window root "$SHOT_DIR/$TODAY-native-after.png"
kill -TERM "$CHROME_PID" 2>/dev/null
sleep 4
kill "$XVFB_PID" 2>/dev/null

# Verify with the read-only checker (button flip / balance).
VERIFY_OUT="$(xvfb-run -a -s "-screen 0 1366x900x24" node checkin.mjs --check 2>&1)"
echo "$VERIFY_OUT"
if echo "$VERIFY_OUT" | grep -q '"status":"claimed"'; then
  echo "Claimed and verified."
  exit 0
fi
echo "Clicked once but claim not verified; will not retry today."
exit 5
