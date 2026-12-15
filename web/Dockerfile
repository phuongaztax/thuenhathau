# Image chạy bản web Next.js trên VPS. Build TỪ GÓI ĐÃ ĐÓNG (không build Next trên VPS 1 GB RAM):
#   cd web && npm ci && npm run build && npm run dong-goi && docker build -t thuenhathau-web:latest .
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 TZ=Asia/Ho_Chi_Minh
RUN apk add --no-cache tzdata
COPY goi-cpanel/ ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]
