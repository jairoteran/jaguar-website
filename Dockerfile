FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci
RUN npx prisma generate

FROM dependencies AS tools
COPY prisma ./prisma
COPY src ./src
COPY scripts ./scripts
COPY tsconfig.json ./
CMD ["npm", "run", "db:migrate"]

FROM dependencies AS builder
COPY . .
ARG APP_ORIGIN
ARG NEXT_PUBLIC_GA_ID=""
ENV APP_ORIGIN=$APP_ORIGIN NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
# Public contact defaults live in catalog.ts; never pass secrets as build args.
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --chown=node:node scripts/check-env.mjs scripts/standalone.mjs ./scripts/
USER node
EXPOSE 3000
CMD ["node", "scripts/standalone.mjs"]
