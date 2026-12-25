FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Hmemr.Core/Hmemr.Core.csproj Hmemr.Core/
COPY Hmemr.Server/Hmemr.Server.csproj Hmemr.Server/
RUN dotnet restore Hmemr.Server/Hmemr.Server.csproj

COPY Hmemr.Core/ Hmemr.Core/
COPY Hmemr.Server/ Hmemr.Server/
RUN dotnet publish Hmemr.Server/Hmemr.Server.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Hmemr.Server.dll"]
