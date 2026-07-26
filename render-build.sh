#!/usr/bin/env bash
# Build script for Render's NATIVE Node runtime (use only if you don't use Docker).
# Render builds run as root, so --with-deps can apt-get Chromium's system libraries.
set -e
npm ci --omit=dev
node node_modules/playwright/cli.js install --with-deps chromium
