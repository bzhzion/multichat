FROM node:16-alpine
RUN apk add --no-cache libc6-compat

WORKDIR /app
COPY . /app/
RUN npm install

EXPOSE 3000

ENV PORT 3000

CMD ["npm", "run", "dev"]