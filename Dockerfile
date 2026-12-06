FROM node:20-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:stable-alpine AS production-stage
ENV AUTH_UPSTREAM=http://auth-service:8080 \
    MARKETING_UPSTREAM=http://input-service:8080 \
    RESULTS_UPSTREAM=http://output-service:8080
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/templates/default.conf.template
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]