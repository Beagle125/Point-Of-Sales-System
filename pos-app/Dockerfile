# --- Stage 1: Build Stage ---
FROM node:24-alpine AS builder

WORKDIR /app

ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

RUN npm prune --production

# --- Stage 2: Production Run Stage ---
FROM node:24-alpine AS runner

WORKDIR /app

COPY --chown=node:node --from=builder /app/build ./build
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/package.json ./package.json
COPY --chown=node:node --from=builder /app/drizzle ./drizzle

USER node

ENV PORT=5173
ENV NODE_ENV=production

EXPOSE 5173

CMD ["sh", "-c", "node build/migrate.js && exec node build"]