FROM node:20-bookworm-slim

RUN apt-get update -y && apt-get install -y openssl

WORKDIR /usr/src/app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .

RUN npx prisma@5.14.0 generate
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
