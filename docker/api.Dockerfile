# Build context: thư mục gốc repo (quanlysanbong/)

# ---------- dev: chạy dotnet watch, mã nguồn được mount từ máy ----------
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS dev
WORKDIR /src/QuanLySanBong.Api
ENV ASPNETCORE_URLS=http://+:8080 \
    DOTNET_USE_POLLING_FILE_WATCHER=1 \
    DOTNET_WATCH_RESTART_ON_RUDE_EDIT=true \
    DOTNET_CLI_TELEMETRY_OPTOUT=1
COPY backend/QuanLySanBong.Api/QuanLySanBong.Api.csproj ./
RUN dotnet restore
EXPOSE 8080
CMD ["dotnet", "watch", "run", "--no-launch-profile", "--non-interactive"]

# ---------- build: publish bản Release ----------
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY backend/QuanLySanBong.Api/QuanLySanBong.Api.csproj QuanLySanBong.Api/
RUN dotnet restore QuanLySanBong.Api/QuanLySanBong.Api.csproj
COPY backend/QuanLySanBong.Api/ QuanLySanBong.Api/
RUN dotnet publish QuanLySanBong.Api/QuanLySanBong.Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

# ---------- prod: chỉ chứa runtime ASP.NET ----------
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS prod
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "QuanLySanBong.Api.dll"]
