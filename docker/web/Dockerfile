# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /app

# ---- Dev : code monté en volume, HMR ----
FROM base AS dev
ENV NODE_ENV=development
EXPOSE 3000
CMD ["sh", "-c", "npm install && npm run dev -- --host 0.0.0.0"]

# ---- Build : compile le rendu Nuxt (.output) ----
FROM base AS build
COPY package.json package-lock.json* ./
RUN npm ci
# Après npm ci : sinon les devDependencies (modules Nuxt) sont omises.
ENV NODE_ENV=production
COPY . .
RUN npm run build

# ---- Prod : serveur Node minimal (.output) ----
FROM base AS prod
ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
