# Stage 1: Build React Frontend
FROM node:22-alpine AS client-build
WORKDIR /client
COPY hmemr.client/package*.json ./
RUN npm ci
COPY hmemr.client/ ./
RUN npm run build

# Stage 2: Build .NET Backend
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS server-build
WORKDIR /src
COPY Hmemr.Core/Hmemr.Core.csproj Hmemr.Core/
COPY Hmemr.Server/Hmemr.Server.csproj Hmemr.Server/
RUN dotnet restore Hmemr.Server/Hmemr.Server.csproj

COPY Hmemr.Core/ Hmemr.Core/
COPY Hmemr.Server/ Hmemr.Server/
RUN dotnet publish Hmemr.Server/Hmemr.Server.csproj -c Release -o /app/publish --no-restore

# Stage 3: Final Runtime Image (Backend + Frontend together)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=server-build /app/publish .
COPY --from=client-build /client/dist ./wwwroot

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Hmemr.Server.dll"]
