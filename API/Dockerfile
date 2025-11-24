
FROM node:23-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

COPY src/fixtures/quartiers.xlsx /app/dist/fixtures/quartiers.xlsx

RUN npm run build

FROM node:23-alpine AS production

WORKDIR /app

COPY --from=builder /app/dist ./dist

COPY package*.json ./

RUN npm install --production

EXPOSE 3000

CMD ["npm", "run", "start"]
