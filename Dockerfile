# 1-bosqich: bog'liqliklar
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# 2-bosqich: qurilish
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* qurilish PAYTIDA kodga yoziladi — ish vaqtida
# o'zgartirib bo'lmaydi. Shuning uchun ular build-arg sifatida keladi,
# `environment:` orqali emas.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SAYT_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SAYT_URL=$NEXT_PUBLIC_SAYT_URL
RUN npm run build

# 3-bosqich: ishga tushirish
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV TZ=Asia/Tashkent

# `standalone` faqat kerakli node_modules ni o'zi yig'adi —
# tasvir bir necha baravar kichik bo'ladi.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/uz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
