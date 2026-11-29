FROM node:22-bookworm-slim AS source

ARG BOOKSTORE_GIT_REF=main
ARG BOOKSTORE_BUILD_CACHE_BUST=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates git \
    && rm -rf /var/lib/apt/lists/*

RUN printf 'Fetching Bookstore ref %s (cache key %s)\n' "$BOOKSTORE_GIT_REF" "$BOOKSTORE_BUILD_CACHE_BUST" \
    && git clone --depth 1 --single-branch --branch "$BOOKSTORE_GIT_REF" \
        https://github.com/S-ganapathy/Bookstore.git /src

COPY prepare-source.js /usr/local/bin/prepare-source.js
RUN node /usr/local/bin/prepare-source.js /src

FROM node:22-bookworm-slim AS frontend-build

WORKDIR /src/frontend
COPY --from=source /src/frontend/ ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund \
    && npm run build

FROM nginx:stable-alpine AS frontend

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-build /src/frontend/build/ /usr/share/nginx/html/
EXPOSE 80

FROM node:22-bookworm-slim AS api

WORKDIR /app/backend2
COPY --from=source /src/backend2/package.json /src/backend2/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY --from=source /src/backend2/server.js ./server.js
COPY --from=source /src/backend2/middleware/ ./middleware/
COPY --from=source /src/backend2/models/ ./models/

ENV PORT=5000
EXPOSE 5000
CMD ["node", "server.js"]
