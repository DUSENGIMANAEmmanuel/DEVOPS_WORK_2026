FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN apk add --no-cache python3 make g++ \
    && npm ci --omit=dev \
    && apk del python3 make g++

COPY . .

ENV NODE_ENV=production
ENV PORT=3003
EXPOSE 3003

CMD ["npm", "start"]
