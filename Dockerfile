FROM node:20-alpine AS base

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

# ========== Dev образ ==========
FROM base AS dev
ENV NODE_ENV=development
COPY . .
EXPOSE 3000
EXPOSE 9229
CMD ["npm", "run", "start:dev"]

# ========== Production образ ==========
FROM base AS production
ENV NODE_ENV=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]