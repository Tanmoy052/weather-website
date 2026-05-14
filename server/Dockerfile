FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

RUN mkdir -p logs

USER node

EXPOSE 5000

CMD ["npm", "start"]
