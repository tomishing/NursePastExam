# syntax=docker/dockerfile:1

# --- Build: import the notes, then produce the static PWA in dist/ ---
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# public/data and public/images are generated (and git-ignored), so build them from content/.
RUN npm run import && npm run build

# --- Serve: static files behind nginx ---
FROM nginx:1.29-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
