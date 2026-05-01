FROM node:24-alpine AS builder

WORKDIR /app

RUN apk add --no-cache libc6-compat openssl

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

RUN APP_URL=http://localhost:3000 \
    DATABASE_URL=postgresql://postgres:postgres@localhost:5432/kpos_next \
    AUTH_SECRET=build-time-placeholder-secret-12345 \
    DEFAULT_ADMIN_EMAIL=admin@kpos.local \
    DEFAULT_ADMIN_PASSWORD=ChangeMe123! \
    LOCAL_PRINTER_BASE_URL=http://host.docker.internal:8088 \
    LOCAL_PRINTER_TIMEOUT_MS=45000 \
    npm run build

FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache libc6-compat openssl

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json* ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/tsconfig.json ./tsconfig.json

CMD ["npm", "run", "start:bootstrap"]
