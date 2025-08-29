FROM node:20

WORKDIR /app

RUN apt-get update && apt-get install -y \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libatspi2.0-0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libxkbcommon0 \
    libasound2 \
    libcups2 \
    libxshmfence1 \
    libpango-1.0-0 \
    libgtk-3-0 \
    libdrm2 \
    libx11-xcb1 \
    libdbus-1-3 \
    libexpat1 \
    libfontconfig1 \
    libfreetype6 \
    libjpeg62-turbo \
    libpng16-16 \
    libxss1 \
    libxext6 \
    libxrender1 \
    xauth \
    xvfb \
    fonts-liberation \
    libnss3-tools \
    && rm -rf /var/lib/apt/lists/*

COPY ./e2e/package*.json ./

RUN npm install
RUN npx playwright install chromium

CMD ["node", "scripts/run-tests.js"]
