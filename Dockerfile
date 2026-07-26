# Official Playwright image: ships Chromium + all system libraries matching the
# pinned npm version, so browser download happens at image build time, not deploy.
FROM mcr.microsoft.com/playwright:v1.62.0-jammy

ENV NODE_ENV=production \
    DATA_DIR=/var/data \
    PORT=3000

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 3000
CMD ["node", "server/index.mjs"]
