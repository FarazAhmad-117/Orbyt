# Build from the repo root: docker build -f docker/web.Dockerfile .
# shortcut: single stage, no Next "standalone" output; switch to standalone when image size matters.
FROM node:22-alpine
RUN corepack enable
WORKDIR /app
# WORKDIR creates /app as root; pnpm (running as node) writes temp files at its top level.
RUN chown node:node /app
COPY --chown=node:node . .
USER node
RUN pnpm install --frozen-lockfile --filter "@orbyt/web..."
# Inlined into the pages at build time (sitemap, robots, share-image URLs), so set it per deployment.
# The default matches lib/site.ts; an empty value would break `new URL()`.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN pnpm --filter "@orbyt/web..." build
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
EXPOSE 3000
CMD ["pnpm", "--filter", "@orbyt/web", "start"]
