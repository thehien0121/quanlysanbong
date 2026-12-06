# Build context: thư mục gốc repo (quanlysanbong/)

# ---------- dev: Vite dev server (HMR), mã nguồn được mount từ máy ----------
FROM node:22-alpine AS dev
WORKDIR /app
COPY frontend/quanlysanbong-web/package.json frontend/quanlysanbong-web/package-lock.json ./
RUN npm ci
EXPOSE 5173
# npm install mỗi lần khởi động để node_modules (volume riêng) luôn khớp package.json
CMD ["sh", "-c", "npm install --no-audit --no-fund && npm run dev -- --host 0.0.0.0"]

# ---------- build: build bản production ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY frontend/quanlysanbong-web/package.json frontend/quanlysanbong-web/package-lock.json ./
RUN npm ci
COPY frontend/quanlysanbong-web/ ./
RUN npm run build

# ---------- prod: nginx phục vụ file tĩnh + proxy /api sang api ----------
FROM nginx:alpine AS prod
COPY frontend/quanlysanbong-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
