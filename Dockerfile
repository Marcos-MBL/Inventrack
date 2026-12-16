# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /aplicacion
ENV NEXT_TELEMETRY_DISABLED=1

# 1) Dependencias: capa reutilizable mientras no cambie package-lock.json
FROM base AS dependencias
# Prisma CLI necesita OpenSSL
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
# La caché de npm se monta aparte para que no quede dentro de la imagen
RUN --mount=type=cache,target=/root/.npm npm ci

# 2) Constructor: genera el cliente de Prisma y compila Next.js
FROM dependencias AS constructor
COPY . .
RUN npx prisma generate --config prisma7.config.ts && npm run build

# 3) Migrador: tarea de un solo uso (migraciones y alta de usuarios)
FROM dependencias AS migrador
ENV NODE_ENV=production
COPY prisma7.config.ts tsconfig.json ./
COPY prisma ./prisma
COPY --from=constructor /aplicacion/lib/generated ./lib/generated
USER node
CMD ["npx", "prisma", "migrate", "deploy", "--config", "prisma7.config.ts"]

# 4) Ejecutor: imagen final, solo con la salida "standalone"
FROM base AS ejecutor
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=constructor /aplicacion/public ./public
COPY --from=constructor --chown=node:node /aplicacion/.next/standalone ./
COPY --from=constructor --chown=node:node /aplicacion/.next/static ./.next/static
# Nunca ejecutar como root
USER node
EXPOSE 3000
CMD ["node", "server.js"]
