# syntax=docker/dockerfile:1

# ==============================================================================
# Multi-stage Dockerfile for VALA POS Web (Hostinger KVM2 + EasyPanel)
# Uses Next.js standalone output for small, fast production images.
# ==============================================================================

FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV AUTO_DB_BOOTSTRAP="true"

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

RUN mkdir -p /app/.vala-uploads && chown -R nextjs:nodejs /app/.vala-uploads

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD sh -c 'wget -qO- "http://127.0.0.1:${PORT:-3000}/api/v1/health" || exit 1'

CMD ["sh", "-c", "if [ \"$AUTO_DB_BOOTSTRAP\" = \"true\" ] && [ -n \"$DATABASE_URL\" ]; then node scripts/db-bootstrap.mjs; fi && exec node server.js"]
