FROM nexus.btlz-api.ru/base-images/node-deps:latest AS base

WORKDIR /app
COPY . .

FROM base AS dev
ENV NODE_ENV=development
EXPOSE 3000 9229
CMD ["npm", "run", "start:dev"]

FROM base AS build
ENV NODE_ENV=production
RUN npm run build

FROM nexus.btlz-api.ru/base-images/node-deps:latest AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=base /app/package.json ./package.json
COPY --from=base /app/package-lock.json ./package-lock.json
COPY --from=base /app/public ./public
COPY --from=base /app/data ./data
COPY --from=build /app/.next ./.next
EXPOSE 3000
CMD ["npm", "start"]