# One image: the frontend build served by the Spring Boot API.
FROM node:22-alpine AS web
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
# Vite writes to ../dist, i.e. /src/dist
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS api
WORKDIR /src/backend
COPY backend/pom.xml ./
RUN mvn -B -ntp -q dependency:go-offline
COPY backend/src ./src
RUN mvn -B -ntp -q package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=api /src/backend/target/quizgm.jar app.jar
COPY --from=web /src/dist ./dist
ENV QUIZGM_FRONTEND_DIR=/app/dist QUIZGM_AVATAR_DIR=/app/data/avatars
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
