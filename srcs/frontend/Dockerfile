FROM node:24-alpine

RUN apk update && apk upgrade
RUN apk add --no-cache curl openssl

WORKDIR /app

COPY package.json .

RUN mkdir -p /run/certs/

RUN openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /run/certs/key_https.pem -out /run/certs/cert_https.pem \
	-subj "/C=FR/ST=IDF/L=Paris/O=42/OU=42/CN=gfulconi"

RUN npm install

COPY . .

CMD [ "npm", "run", "dev" ]
