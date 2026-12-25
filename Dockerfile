FROM oven/bun:1-alpine

WORKDIR /app

COPY package.json ./
COPY src ./src

RUN mkdir -p /data

ENV NODE_ENV=production
ENV PORT=3000
ENV SQLITE_PATH=/data/agent-tools.sqlite

EXPOSE 3000

CMD ["bun", "run", "src/server.ts"]
