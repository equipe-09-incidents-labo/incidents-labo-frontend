# ---- Stage 1: Build the application (Node) ----
FROM node:22-alpine AS build
WORKDIR /app

# Copy dependency files first to leverage Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Stage 2: Serve static files (non-root nginx) ----
FROM nginxinc/nginx-unprivileged:alpine

# Update brotli-libs and Alpine packages to patch vulnerabilities
USER root
RUN apk upgrade --no-cache
USER 101

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# nginx-unprivileged listens on port 8080 (not 80)
EXPOSE 8080
