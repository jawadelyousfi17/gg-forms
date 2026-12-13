FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG DATABASE_URL="postgresql://build:build@localhost:5432/build"
ARG NEXT_PUBLIC_CLIENT_ID
ARG NEXT_PUBLIC_REDIRECT_GOOGLE_URI
ARG NEXT_PUBLIC_URL
RUN npx prisma generate && npm run build
CMD ["sh", "Devops/nextjs/entrypoint.sh"]