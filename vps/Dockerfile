FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      chromium xvfb x11vnc novnc websockify fonts-noto-cjk fonts-liberation \
      ca-certificates dumb-init \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY checkin.mjs ./
COPY lib ./lib
ENV PROFILE_DIR=/data/profile STATE_FILE=/data/state.json SHOT_DIR=/data/screenshots \
    CHROMIUM_PATH=/usr/bin/chromium DISPLAY=:99
VOLUME ["/data"]
ENTRYPOINT ["dumb-init", "--", "xvfb-run", "-a", "-s", "-screen 0 1366x900x24", "node", "checkin.mjs"]
