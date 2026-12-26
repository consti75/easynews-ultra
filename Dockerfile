FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
RUN mkdir /data && chown node:node /data
ENV NODE_ENV=production PORT=7000 DATA_DIR=/data
USER node
VOLUME /data
EXPOSE 7000
HEALTHCHECK --interval=60s --timeout=5s CMD wget -qO- http://127.0.0.1:7000/health || exit 1
CMD ["node", "src/server.js"]
