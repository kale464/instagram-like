FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm ci  # Use ci for clean install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
