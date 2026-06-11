FROM node:20-alpine AS builder

WORKDIR /app/backend

COPY common /app/common
COPY backend/package*.json ./
RUN npm install

COPY backend/ .
RUN npm run build


FROM node:20-alpine AS production

WORKDIR /app/backend

RUN apk add --no-cache dumb-init

COPY backend/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/database ./database
COPY --from=builder /app/backend/src ./src

RUN mkdir -p uploads

ENV NODE_ENV=production

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/backend/src/main"]
