FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY backend.sln .
COPY backend.csproj .
COPY Tests/Tests.csproj ./Tests/

RUN dotnet restore backend.sln

COPY . .

RUN dotnet build backend.csproj
RUN dotnet test Tests/Tests.csproj

RUN dotnet clean backend.csproj -c Debug && \
    rm -rf bin/ obj/ Tests/bin/ Tests/obj/

RUN dotnet publish backend.csproj -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "backend.dll"]

EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
