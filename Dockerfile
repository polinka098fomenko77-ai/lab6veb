# Образ сервера: Node.js 22 на легкому Alpine Linux
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /usr/src/app

# Спершу лише файли залежностей: цей шар кешується, поки package*.json не змінено
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Потім решта коду (без того, що перелічено в .dockerignore)
COPY . .

# Сервер не працює від імені root
USER node

EXPOSE 8080
CMD ["npm", "start"]
