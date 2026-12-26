# syntax=docker/dockerfile:1

# Tap or Scan — production image
# Targets:
#   builder  — source + dev dependencies; used for migrations/seed
#   runner   — minimal Next.js standalone runtime

FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
RUN npm install --global pnpm@11.25.0
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://taporscan.app
ENV NODE_ENV=production NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 --ingroup nodejs nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p /app/.next/cache /data/uploads \
    && chown -R nextjs:nodejs /app/.next /data
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
