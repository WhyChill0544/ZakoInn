FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/
RUN npm ci --omit=dev --workspaces=false --no-audit --no-fund
COPY app.js swagger.js ./
COPY bin ./bin
COPY controllers ./controllers
COPY middleware ./middleware
COPY models ./models
COPY public ./public
COPY routes ./routes
COPY services ./services
COPY views ./views
USER node
CMD ["node", "./bin/www"]
