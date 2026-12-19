# syntax=docker/dockerfile:1
# ---------------------------------------------------------------- build
FROM node:22-slim AS build
WORKDIR /app

COPY package.json package-lock.json* ./
COPY apps/course-info/package.json apps/course-info/
COPY apps/phonebook/package.json apps/phonebook/
COPY apps/countries/package.json apps/countries/
COPY server/package.json server/

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --workspaces --include-workspace-root --maxsockets=5 --fetch-retries=5

COPY apps ./apps
COPY server ./server
RUN npm run build

# ---------------------------------------------------------------- runtime
# Node slim, usuario no root: sirve la API y los ficheros estaticos ya
# construidos. Una sola imagen, un solo puerto.
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001

COPY package.json package-lock.json* ./
COPY apps/course-info/package.json apps/course-info/
COPY apps/phonebook/package.json apps/phonebook/
COPY apps/countries/package.json apps/countries/
COPY server/package.json server/

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --omit=dev --workspaces --include-workspace-root --maxsockets=5 --fetch-retries=5 && npm cache clean --force

COPY --from=build /app/apps/course-info/dist apps/course-info/dist
COPY --from=build /app/apps/phonebook/dist apps/phonebook/dist
COPY --from=build /app/apps/countries/dist apps/countries/dist
COPY server/src server/src
COPY server/db.json server/db.json

RUN useradd --system --uid 10001 --create-home appuser \
 && chown -R appuser:appuser /app
USER appuser

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3001/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server/src/index.js"]
