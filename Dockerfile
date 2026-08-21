FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


FROM alpine:3.22

WORKDIR /usr/share/nginx/html

COPY --from=build /app/dist .

CMD ["sh", "-c", "tail -f /dev/null"]