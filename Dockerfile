FROM node:22-alpine

WORKDIR /app

# Copy dependency manifests first to improve build caching.
COPY package*.json ./
RUN npm install

# Application source is mounted in the development container.
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]
