FROM node:24-alpine AS base
WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json frontend/tsconfig.json frontend/tsconfig.app.json frontend/tsconfig.node.json frontend/components.json frontend/eslint.config.js frontend/vite.config.ts ./

RUN npm ci

COPY frontend/public ./public
COPY frontend/src ./src
COPY frontend/index.html ./

RUN npm run build

FROM node:24-alpine AS production

WORKDIR /frontend

RUN npm install -g serve

COPY --from=base /frontend/dist ./dist

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]