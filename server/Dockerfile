# Máy chủ phần mềm thuế nhà thầu. File ứng dụng HTML được gắn vào lúc chạy (xem db/docker-compose.yml)
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production TZ=Asia/Ho_Chi_Minh
RUN apk add --no-cache tzdata
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src ./src
COPY public ./public
COPY scripts ./scripts
USER node
ENV HOST=0.0.0.0 PORT=8095 APP_HTML=/app/app.html
EXPOSE 8095
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:8095/api/health || exit 1
CMD ["node", "src/app.mjs"]
