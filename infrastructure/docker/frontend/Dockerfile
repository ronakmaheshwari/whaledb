FROM node:24-alpine AS base
WORKDIR /frontend

COPY frontend/package.json frontend/tsconfig.json frontend/components.json frontend/eslint.config.js frontend/tsconfig.app.json frontend/vite.config.ts ./

RUN npm ci

COPY public/. .
COPY frontend/src/. ./
COPY frontend/index.html ./

RUN npm run build

FROM node:24-alpine AS production

WORKDIR /frontend

RUN npm install -g serve

COPY --from=base /frontend/dist ./dist

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]