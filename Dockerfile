FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY nuxt.config.ts tsconfig.json ./
COPY app/ app/
COPY server/ server/
COPY shared/ shared/
COPY public/ public/
COPY cms/ cms/

ARG NUXT_PUBLIC_SITE_URL

ENV NUXT_PUBLIC_SITE_URL=${NUXT_PUBLIC_SITE_URL}

RUN npm run build

FROM node:24-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
ENV UPLOADS_DIR=/app/.output/public/uploads

RUN addgroup -S revive && adduser -S revive -G revive
RUN mkdir -p /app/.output/public/uploads && chown -R revive:revive /app/.output/public
COPY --from=build --chown=revive:revive /app/.output /app/.output
USER revive

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
