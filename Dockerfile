FROM mcr.microsoft.com/playwright:v1.48.2-jammy
WORKDIR /app
COPY package.json package-lock.json* /app/
RUN npm ci || npm i
COPY . /app
RUN npm run setup
# BROWSERS env can be: chromium,firefox,webkit
ENV BROWSERS=chromium,firefox,webkit
CMD ["npm","run","test"]
