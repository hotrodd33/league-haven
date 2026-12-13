# Self-hosted build (Docker, Coolify, a VPS). Vercel ignores this file.
# One container: Express serves /api, the portal from dist/ and the public site from dist/site.

# ── Build both frontends ──
FROM node:22-slim AS build
WORKDIR /app

# Vite bakes these into the portal bundle at build time, not at run time.
ARG VITE_PUSHER_KEY
ARG VITE_PUSHER_CLUSTER
ENV VITE_PUSHER_KEY=$VITE_PUSHER_KEY VITE_PUSHER_CLUSTER=$VITE_PUSHER_CLUSTER

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ── Run the API with production dependencies only ──
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3001

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server ./server
COPY vercel.json ./
COPY --from=build /app/dist ./dist

USER node
EXPOSE 3001
CMD ["node", "server/index.js"]
