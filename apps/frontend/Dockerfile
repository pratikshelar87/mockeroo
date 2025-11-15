FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
COPY tsconfig.json ./
COPY next.config.js ./
COPY next-env.d.ts ./
COPY styles ./styles
COPY components ./components
COPY pages ./pages
COPY lib ./lib
RUN npm install
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
