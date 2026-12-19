# The Spring Boot API. The frontend is deployed separately on Vercel.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY backend/pom.xml ./
RUN mvn -B -ntp -q dependency:go-offline
COPY backend/src ./src
RUN mvn -B -ntp -q package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/target/quizgm.jar app.jar
ENV QUIZGM_AVATAR_DIR=/app/data/avatars
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
