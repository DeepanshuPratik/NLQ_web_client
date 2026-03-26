# Build step
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve step
FROM nginx:stable-alpine
COPY --from=builder /app/build /usr/share/nginx/html
# Add a nginx.conf to handle routing API calls to the backend
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]