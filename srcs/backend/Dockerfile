FROM node:24-alpine

WORKDIR /backend

RUN apk update && apk upgrade
RUN apk add --no-cache sqlite openssl

COPY package*.json .
COPY ./srcs ./srcs
COPY tsconfig.json .
COPY ./srcs/game/defaultSettings.json ./dist/game/defaultSettings.json
COPY ./srcs/game/defaultGraphicsSettings.json ./dist/game/defaultGraphicsSettings.json

RUN mkdir -p /run/certs/

RUN openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /run/certs/key_https.pem -out /run/certs/cert_https.pem \
	-subj "/C=FR/ST=IDF/L=Paris/O=42/OU=42/CN=gfulconi"

RUN npm install && npm run build

CMD ["node", "/backend/dist/server.js"]
