FROM node:20-alpine AS builder

WORKDIR /app/site

COPY common /app/common
COPY site/package*.json ./
RUN npm install

COPY site/ .

ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build


FROM node:20-alpine AS production

WORKDIR /app/site

RUN apk add --no-cache dumb-init

ENV NODE_ENV=production

COPY --from=builder /app/site/public ./public
COPY --from=builder /app/site/.next/standalone ./
COPY --from=builder /app/site/.next/static ./.next/static
COPY --from=builder /app/site/node_modules ./node_modules

EXPOSE 3001

ENV PORT=3001
ENV HOSTNAME=0.0.0.0

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
