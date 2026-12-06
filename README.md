# Website quản lý sân bóng đá mini – Sân bóng TH

Đồ án học phần **Chuyên đề ASP.NET** – Đại học Trà Vinh.
Khách hàng xem lịch trống và đặt sân online; nhân viên xác nhận đơn, đặt tại quầy, nhận sân, thu tiền; quản trị viên quản lý sân, khung giờ, tài khoản, cấu hình và thống kê doanh thu.

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Backend | ASP.NET Core Web API (.NET 9), Entity Framework Core 9 + Pomelo (MySQL), ASP.NET Core Identity + JWT, Swagger |
| Frontend | React 19 + TypeScript + Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form + Zod, Zustand |
| CSDL | MySQL 8.4 |
| Môi trường | Docker Compose (Docker Desktop, WSL2) |

## Yêu cầu

- Docker Desktop (WSL2 engine)
- Để phát triển: .NET SDK 9.0 + `dotnet-ef` 9.x, Node.js 22 (chỉ để IDE gợi ý code và tạo migration; ứng dụng chạy trong Docker)

## Cài đặt và chạy

```powershell
git clone https://github.com/thehien0121/quanlysanbong.git
cd quanlysanbong
Copy-Item .env.example .env      # rồi mở .env điền mật khẩu MySQL, JWT_KEY, Gmail App Password, SEED_MAT_KHAU
```

### Chạy môi trường phát triển (sửa code tự nạp lại)

```powershell
docker compose up -d --build
```

| Địa chỉ | Nội dung |
|---|---|
| http://localhost:5173 | Website (Vite dev server) |
| http://localhost:5000/swagger | Tài liệu API (Swagger) |
| `localhost:3308` | MySQL (HeidiSQL/Workbench; user/mật khẩu theo `.env`) |

Lần chạy đầu, API tự **tạo CSDL (migration) và dữ liệu mẫu**.

### Chạy bản demo (production build)

```powershell
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

Website: http://localhost:8080 · Swagger: http://localhost:8080/swagger

### Lệnh thường dùng

| Việc | Lệnh |
|---|---|
| Xem log API | `docker compose logs -f api` |
| Dừng | `docker compose down` |
| Dừng và **xóa toàn bộ dữ liệu** | `docker compose down -v` |
| Tạo migration mới | Xem mục dưới |

### Tạo migration (khi đổi entity)

Chạy trên máy Windows, khi container `mysql` đang chạy:

```powershell
cd backend/QuanLySanBong.Api
$env:ConnectionStrings__MacDinh = "Server=localhost;Port=3308;Database=quanlysanbong;User=quanlysanbong;Password=<MYSQL_PASSWORD>;"
$env:Jwt__Key = "<JWT_KEY>"
dotnet ef migrations add <TenMigration> -o Data/Migrations
```

API sẽ tự áp dụng migration khi khởi động lại (`docker compose restart api`).

## Tài khoản demo

Mật khẩu của cả 3 tài khoản là giá trị `SEED_MAT_KHAU` trong `.env`.

| Vai trò | Email |
|---|---|
| Quản trị viên | admin@sanbong.local |
| Nhân viên | nhanvien@sanbong.local |
| Khách hàng | khach@sanbong.local |

## Cấu trúc thư mục

```
backend/QuanLySanBong.Api/   ASP.NET Core Web API (Controllers, Services, Data, Models…)
frontend/quanlysanbong-web/  React + TypeScript + Vite
docker/                      Dockerfile api/web, cấu hình MySQL
database/                    Script SQL xuất từ migration
docker-compose*.yml          dev (override) / demo (prod)
```
