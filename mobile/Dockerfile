FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

RUN npm install -g expo-cli

COPY . .

EXPOSE 8085

CMD ["npx", "expo", "start", "--host", "lan"]