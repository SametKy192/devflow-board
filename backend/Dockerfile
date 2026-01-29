FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY DevFlow.Api/DevFlow.Api.csproj DevFlow.Api/
RUN dotnet restore DevFlow.Api/DevFlow.Api.csproj

COPY DevFlow.Api/ DevFlow.Api/
RUN dotnet publish DevFlow.Api/DevFlow.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "DevFlow.Api.dll"]
