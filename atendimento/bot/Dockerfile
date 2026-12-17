FROM node:20-alpine
WORKDIR /app
COPY server.js mensagens.js envios.js ./
ENV NODE_ENV=production
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "server.js"]
