# Node base image (official, Docker Hub) + Chromium installed at BUILD time.
# The browser version is pinned by package-lock.json — no fragile registry tags to match.
FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    DATA_DIR=/var/data \
    PORT=3000

WORKDIR /app

# Deps + the matching Chromium build (with apt system libraries).
# Docker builds run as root, so --with-deps can install system packages.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
    && node node_modules/playwright/cli.js install --with-deps chromium \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY . .

EXPOSE 3000
CMD ["node", "server/index.mjs"]
