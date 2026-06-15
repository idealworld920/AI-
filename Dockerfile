# ---- Build stage ----
FROM node:20-slim AS build
WORKDIR /app

# Install all dependencies (incl. devDependencies needed to build)
COPY package*.json ./
RUN npm ci

# Build the frontend (dist/) and bundle the server (dist/server.js)
COPY . .
RUN npm run build

# ---- Runtime stage ----
FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

# server.ts is bundled with `--packages=external`, so its dependencies are
# required from node_modules at runtime. Note that `vite` is imported at the top
# of server.ts (used only in dev), so the full node_modules tree is copied to
# keep that top-level import resolvable in production.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./

# Cloud Run injects PORT (defaults to 8080); server.ts reads process.env.PORT.
EXPOSE 8080
CMD ["node", "dist/server.js"]
