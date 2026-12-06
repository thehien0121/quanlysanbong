# GIAI ĐOẠN 3 – KHỞI TẠO DỰ ÁN

**Đề tài:** Xây dựng website quản lý sân bóng đá mini
**Kế hoạch tổng:** [../plan-tong-quan.md](../plan-tong-quan.md) · **Thiết kế:** [../02-thiet-ke/plan.md](../02-thiet-ke/plan.md)
**Tương ứng báo cáo:** Chương 4.1 – 4.3 (môi trường, cấu trúc dự án, cấu hình)
**Ngày lập:** 06/12/2026

**Mục tiêu giai đoạn:** có bộ khung dự án chạy bằng `docker compose up`. Đăng nhập phải chạy thông suốt từ React → API → MySQL, sửa code thì tự nạp lại, và mã nguồn đã nằm trên GitHub. Chưa làm chức năng nghiệp vụ; phần đó thuộc GĐ 4.

---

## 1. Các quyết định đã chốt

| # | Vấn đề | Quyết định |
|---|---|---|
| K1 | .NET + thư viện MySQL | **.NET 9 (SDK 9.0.x) + Pomelo.EntityFrameworkCore.MySql 9.0.0** (EF Core 9) |
| K2 | .NET SDK trên máy | **Cài .NET 9 SDK trên Windows**: dùng để IDE gợi ý code, tạo project và tạo migration. Ứng dụng vẫn chạy trong Docker |
| K3 | Email | **Gmail SMTP thật** (App Password) cho cả dev và demo, cấu hình qua `.env` |
| K4 | Git | **Repo riêng chỉ chứa mã nguồn**: thư mục `chuyen de asp/quanlysanbong/` là gốc repo; `plan/`, `report/`, `slides/`, `demo/` nằm ngoài Git |
| K5 | Tên | Backend `QuanLySanBong.Api` (namespace `QuanLySanBong.Api.*`), frontend `quanlysanbong-web`, CSDL `quanlysanbong` |
| K6 | Dữ liệu mẫu | GĐ 3 chỉ seed dữ liệu **cơ bản** (vai trò, 3 tài khoản, loại sân, sân, khung giờ, cấu hình). Dữ liệu demo (150–200 đơn + hóa đơn) để sang GĐ 5 |
| K7 | MySQL *(mặc định)* | Image `mysql:8.4` (bản LTS), `utf8mb4` / `utf8mb4_unicode_ci`, múi giờ `+07:00` |
| K8 | Công cụ FE *(mặc định)* | npm (có sẵn Node 22.16), Tailwind CSS v4 (plugin `@tailwindcss/vite`), ESLint + Prettier |
| K9 | Tài liệu API *(mặc định)* | Swashbuckle (Swagger UI có nút Authorize để nhập JWT) – template .NET 9 không còn kèm sẵn Swagger UI |

> **Điều chỉnh khi thực hiện (06/12/2026):**
> - Swashbuckle dùng **10.3.1**, vì bản 11.x chỉ hỗ trợ .NET 10+. MailKit dùng **4.18.2**, vì bản 5.0 đổi cách gọi `SendAsync`.
> - Template Vite mới dùng **oxlint** thay cho ESLint, cùng TypeScript 7 và Vite 8. Giữ theo template, thêm Prettier.
> - MySQL **bỏ qua `my.cnf`** mount từ ổ Windows (file world-writable), nên cấu hình được truyền qua `command:` trong compose. Collation giữ mặc định MySQL 8 là **`utf8mb4_0900_ai_ci`**: không phân biệt dấu, nên tìm "nguyen" vẫn ra "Nguyễn". Thư mục `docker/mysql/` đã xóa.
> - Thêm volume `dp-keys` lưu khóa DataProtection. Nhờ vậy token đặt lại mật khẩu (GĐ 4) không mất hiệu lực khi tạo lại container.
> - Hằng số vai trò đặt tên `TenVaiTro`, để tránh trùng với class `VaiTro` của Identity.

> **Lưu ý về K1:** .NET 9 (STS) đã hết hạn hỗ trợ từ 10/11/2026, tức là không còn bản vá bảo mật. Với đồ án thì chấp nhận được. Khi viết báo cáo (mục 5.4 "Hạn chế và hướng phát triển"), ghi hướng nâng cấp lên .NET 10 LTS khi Pomelo ra bản 10. Một lựa chọn khác là thư viện `MySql.EntityFrameworkCore` của Oracle, đã có bản 10.x.

**Môi trường đã kiểm tra (06/12/2026):** Node v22.16.0, npm 10.9.2, Docker Engine 29.7.2 (WSL2, Ubuntu-24.04), Docker Compose v5.5.1, Git 2.49.0. **Chưa có .NET SDK.**

## 2. Chuẩn bị môi trường

| # | Việc | Lệnh / ghi chú |
|---|---|---|
| 1 | Cài .NET 9 SDK | `winget install Microsoft.DotNet.SDK.9` → mở terminal mới, kiểm tra `dotnet --list-sdks` |
| 2 | Cài công cụ EF Core | `dotnet tool install --global dotnet-ef --version 9.*` → `dotnet ef --version` |
| 3 | Tạo Gmail App Password | Tài khoản Gmail bật xác minh 2 bước → *Bảo mật → Mật khẩu ứng dụng* → tạo mật khẩu 16 ký tự, đưa vào `.env` (**không commit**) |
| 4 | Tạo repo GitHub | Tạo repo trống `quanlysanbong` trên GitHub (không tạo README/.gitignore sẵn), gửi URL để push |
| 5 | Extension VS Code | C# Dev Kit, ESLint, Prettier, Tailwind CSS IntelliSense, Container Tools (Docker), Markdown Preview Mermaid Support |
| 6 | Laragon | Không bắt buộc tắt MySQL của Laragon vì container MySQL mở ra máy ở cổng **3308** |

## 3. Cấu trúc thư mục

```
chuyen de asp/
├── plan/                              # (ngoài Git) kế hoạch các giai đoạn
├── report/  slides/  demo/            # (ngoài Git) tài liệu nộp – GĐ 6–8
└── quanlysanbong/                     # ← GỐC REPO GIT
    ├── backend/
    │   └── QuanLySanBong.Api/
    │       ├── Controllers/           # XacThucController, TaiKhoanCuaToiController (GĐ 3)
    │       ├── Models/
    │       │   ├── Entities/          # NguoiDung, VaiTro, RefreshToken, KhachHang, LoaiSan, San, HinhAnhSan,
    │       │   │                      # KhungGio, DatSan, ChiTietDatSan, HoaDon, CauHinh, Enums
    │       │   └── Dtos/XacThuc/      # DangKyRequest, DangNhapRequest, DangNhapResponse, NguoiDungDto
    │       ├── Data/
    │       │   ├── AppDbContext.cs
    │       │   ├── Configurations/    # IEntityTypeConfiguration<T> cho từng bảng (Fluent API)
    │       │   ├── Migrations/
    │       │   └── SeedData.cs
    │       ├── Services/              # IAuthService/AuthService, ITokenService/TokenService,
    │       │                          # INguoiDungHienTai (đọc user từ JWT), IEmailService/EmailService
    │       ├── Common/                # Hằng số VaiTro, các lớp Exception nghiệp vụ, KetQuaPhanTrang<T>
    │       ├── Middleware/            # XuLyLoiMiddleware → ProblemDetails
    │       ├── Options/               # JwtOptions, EmailOptions (bind từ cấu hình)
    │       ├── BackgroundJobs/        # (GĐ 4)
    │       ├── wwwroot/uploads/       # ảnh sân – mount volume
    │       ├── Program.cs
    │       ├── appsettings.json
    │       ├── appsettings.Development.json
    │       └── QuanLySanBong.Api.csproj
    ├── frontend/
    │   └── quanlysanbong-web/
    │       ├── src/
    │       │   ├── api/               # axiosClient.ts, xacThucApi.ts
    │       │   ├── components/        # ui/ (Button, Input, Card, Spinner…), LoadingScreen
    │       │   ├── layouts/           # CustomerLayout.tsx, AdminLayout.tsx
    │       │   ├── pages/             # TrangChu, DangNhap, DangKy, KhongCoQuyen, KhongTimThay, admin/BangDieuKhien
    │       │   ├── routes/            # router.tsx, ProtectedRoute.tsx
    │       │   ├── stores/            # authStore.ts (Zustand)
    │       │   ├── hooks/  types/  utils/   # dinhDang.ts (tiền, ngày)
    │       │   ├── index.css          # @import "tailwindcss"
    │       │   └── main.tsx           # QueryClientProvider + RouterProvider
    │       ├── vite.config.ts
    │       ├── nginx.conf
    │       ├── .env.development       # (nếu cần) biến VITE_*
    │       └── package.json
    ├── docker/
    │   ├── api.Dockerfile             # multi-stage: dev | build | prod
    │   ├── web.Dockerfile             # multi-stage: dev | build | prod (nginx)
    │   └── mysql/conf.d/my.cnf        # charset, timezone
    ├── database/                      # script .sql xuất từ migration (GĐ 8)
    ├── docker-compose.yml             # cấu hình chung
    ├── docker-compose.override.yml    # dev (tự gộp khi `docker compose up`)
    ├── docker-compose.prod.yml        # demo / triển khai
    ├── .env.example                   # mẫu biến môi trường (commit)
    ├── .env                           # giá trị thật (KHÔNG commit)
    ├── .gitignore  .gitattributes  .editorconfig
    └── README.md
```

## 4. Backend – các bước

### 4.1. Tạo project và gói thư viện

```powershell
cd "C:\laragon\www\chuyen de asp\quanlysanbong\backend"
dotnet new webapi --use-controllers -n QuanLySanBong.Api -f net9.0
cd QuanLySanBong.Api
dotnet add package Pomelo.EntityFrameworkCore.MySql --version 9.0.0
dotnet add package Microsoft.EntityFrameworkCore.Design --version 9.0.*
dotnet add package Microsoft.AspNetCore.Identity.EntityFrameworkCore --version 9.0.*
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer --version 9.0.*
dotnet add package Swashbuckle.AspNetCore
dotnet add package MailKit
```

ClosedXML (xuất Excel) sẽ thêm ở GĐ 4. Xóa `WeatherForecast` mẫu. Bật `<Nullable>enable</Nullable>` và `<ImplicitUsings>enable</ImplicitUsings>` (template đã bật sẵn).

### 4.2. Cấu hình (`appsettings.json` + biến môi trường)

```jsonc
{
  "ConnectionStrings": { "MacDinh": "" },        // ghi đè bằng env ConnectionStrings__MacDinh
  "Jwt": { "Issuer": "quanlysanbong", "Audience": "quanlysanbong-web",
           "Key": "", "AccessTokenPhut": 15, "RefreshTokenNgay": 7 },
  "Email": { "Host": "smtp.gmail.com", "Port": 587, "TenNguoiGui": "Sân bóng Mini",
             "DiaChiGui": "", "TenDangNhap": "", "MatKhau": "" },
  "Cors": { "Origins": [ "http://localhost:5173" ] },
  "FrontendUrl": "http://localhost:5173"          // dùng tạo link đặt lại mật khẩu trong email
}
```

Giá trị bí mật (`Jwt__Key`, `Email__MatKhau`, mật khẩu MySQL) chỉ có trong `.env` → compose truyền vào container dạng biến môi trường (`__` thay cho dấu `:`).

### 4.3. Program.cs – những gì đăng ký

| Thành phần | Nội dung |
|---|---|
| DbContext | `AddDbContext<AppDbContext>(o => o.UseMySql(chuoiKetNoi, new MySqlServerVersion(new Version(8, 4, 0))))`. Khai báo phiên bản cố định, không dùng `AutoDetect`, để API không phải chờ MySQL lúc build/khởi động |
| Identity | `AddIdentityCore<NguoiDung>().AddRoles<VaiTro>().AddEntityFrameworkStores<AppDbContext>().AddDefaultTokenProviders()`: mật khẩu ≥ 8 ký tự, có chữ và số; khóa tạm 5 phút sau 5 lần sai; email duy nhất |
| JWT | `AddAuthentication(JwtBearer)`: kiểm tra Issuer, Audience, khóa ký, thời hạn; `ClockSkew = 30 giây`; `RoleClaimType = ClaimTypes.Role` |
| Phân quyền | `AddAuthorization()`; dùng `[Authorize(Roles = VaiTro.Admin)]`… |
| Controllers | JSON camelCase, enum dạng chuỗi (`JsonStringEnumConverter`), `DateOnly`/`TimeOnly` định dạng `yyyy-MM-dd` / `HH:mm` |
| Lỗi | `XuLyLoiMiddleware`; `ApiBehaviorOptions` trả lỗi validate theo ProblemDetails, thông báo tiếng Việt |
| Swagger | Chỉ bật khi `Development` hoặc biến `BatSwagger=true`; có security scheme Bearer |
| CORS | Policy `Frontend` lấy từ `Cors:Origins`, `AllowCredentials()` |
| Static files | `UseStaticFiles()` để phục vụ `/uploads/...` |
| DI | `AuthService`, `TokenService`, `NguoiDungHienTai` (qua `IHttpContextAccessor`), `EmailService` (Scoped); `Configure<JwtOptions>`, `Configure<EmailOptions>` |
| Khởi động | Môi trường Development: `db.Database.MigrateAsync()` rồi `SeedData.KhoiTaoAsync()`, có thử lại vài lần nếu MySQL chưa sẵn sàng |

### 4.4. Entity, DbContext, migration

- Tạo **đủ 12 entity** theo thiết kế GĐ 2 (mục 3.2), kể cả các bảng GĐ 4 mới dùng. Như vậy migration đầu tiên đã có toàn bộ lược đồ, GĐ 4 hạn chế phải tạo migration mới.
- `AppDbContext : IdentityDbContext<NguoiDung, VaiTro, int>`; `ApplyConfigurationsFromAssembly`.
- Các cột chung (`NgayTao`, `NgayCapNhat`, `NguoiTaoId`, `NguoiCapNhatId`): entity cài interface `ICoThongTinTheoDoi`, ghi đè `SaveChangesAsync` để tự gán, lấy người thao tác từ `INguoiDungHienTai`.
- Fluent API theo đúng thiết kế: độ dài chuỗi, `DECIMAL(12,0)`, enum → chuỗi, khóa ngoại `Restrict`/`Cascade`/`SetNull`, chỉ mục duy nhất (gồm `UNIQUE (SanId, NgayDa, KhungGioId, ConHieuLuc)`), ràng buộc CHECK (`TienCoc`, `GiaThue`, `SoNguoiMoiDoi`) qua `ToTable(t => t.HasCheckConstraint(...))`.
- Tạo migration trên máy Windows (container MySQL đang chạy, cổng 3308):
  ```powershell
  $env:ConnectionStrings__MacDinh = "Server=localhost;Port=3308;Database=quanlysanbong;User=quanlysanbong;Password=...;"
  dotnet ef migrations add KhoiTao -o Data/Migrations
  ```
  Áp dụng migration: API tự chạy khi khởi động (dev). Có thể chạy tay bằng `dotnet ef database update`.
- Mở MySQL bằng HeidiSQL/Workbench (localhost:3308) để kiểm tra bảng, chỉ mục, ràng buộc.

### 4.5. Dữ liệu mẫu cơ bản (`SeedData`)

Chỉ thêm khi bảng còn trống, nên chạy lại nhiều lần không bị nhân đôi dữ liệu.

| Dữ liệu | Nội dung |
|---|---|
| Vai trò | `Admin`, `NhanVien`, `KhachHang` |
| Tài khoản | `admin@sanbong.local` (Admin), `nhanvien@sanbong.local` (NhanVien), `khach@sanbong.local` (KhachHang, kèm bản ghi KhachHang). Mật khẩu demo lấy từ `.env` (`SEED_MAT_KHAU`), ghi trong README |
| Loại sân | Sân 5 người, Sân 7 người |
| Sân | A1, A2, A3 (sân 5, 300.000 đ); B1, B2 (sân 7, 500.000 đ); trạng thái Hoạt động. Chưa có ảnh |
| Khung giờ | 11 khung 90 phút: 05:30, 07:00, 08:30, 10:00, 11:30, 13:00, 14:30, 16:00, 17:30, 19:00, 20:30 |
| Cấu hình | Toàn bộ khóa trong thiết kế (TenCoSo, DiaChi, GioMoCua 05:30, GioDongCua 22:00, SoGioDuocHuy 2, SoNgayDatTruocToiDa 14, thông tin chuyển khoản mẫu, BatGuiEmail) |

### 4.6. Xác thực (làm luôn ở GĐ 3 để kiểm chứng toàn bộ khung)

| Endpoint | Ghi chú |
|---|---|
| `POST /api/xac-thuc/dang-ky` | Tạo NguoiDung (vai trò KhachHang) + liên kết/tạo KhachHang theo SĐT (D2) |
| `POST /api/xac-thuc/dang-nhap` | Trả `{accessToken, nguoiDung}` + cookie `refreshToken` (HttpOnly, SameSite=Strict, Path=/api/xac-thuc) |
| `POST /api/xac-thuc/lam-moi-token` | Xoay vòng refresh token |
| `POST /api/xac-thuc/dang-xuat` | Thu hồi token, xóa cookie |
| `GET /api/tai-khoan/toi` | Kiểm tra JWT hoạt động |

Quên/đặt lại mật khẩu và đổi mật khẩu → GĐ 4 (module 1). `EmailService` dựng ở GĐ 3. Kiểm tra bằng một endpoint tạm `POST /api/xac-thuc/thu-email` (chỉ có ở Development, chỉ Admin gọi được) gửi email thử qua Gmail. Xóa endpoint này trước khi chốt `v1.0`.

## 5. Frontend – các bước

### 5.1. Tạo project và gói thư viện

```powershell
cd "C:\laragon\www\chuyen de asp\quanlysanbong\frontend"
npm create vite@latest quanlysanbong-web -- --template react-ts
cd quanlysanbong-web
npm install
npm install react-router axios @tanstack/react-query zustand react-hook-form zod @hookform/resolvers recharts
npm install -D tailwindcss @tailwindcss/vite prettier eslint-config-prettier
```

### 5.2. Cấu hình

`vite.config.ts`:
```ts
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, port: 5173,
    watch: { usePolling: true, interval: 300 },              // bắt buộc khi mount từ ổ Windows vào WSL2
    proxy: {
      '/api':     { target: process.env.API_URL ?? 'http://localhost:5000', changeOrigin: true },
      '/uploads': { target: process.env.API_URL ?? 'http://localhost:5000', changeOrigin: true },
    },
  },
})
```
Trong container, `API_URL=http://api:8080`. Alias `@/` → `src/`. Prettier: `singleQuote`, `semi: false`, `printWidth: 100`.

### 5.3. Khung ứng dụng

| Thành phần | Nội dung GĐ 3 |
|---|---|
| `axiosClient.ts` | `baseURL: '/api'`, `withCredentials: true`; interceptor request gắn `Bearer`; interceptor response: khi gặp 401 thì gọi `lam-moi-token` **một lần** (các request đồng thời chờ chung một lời gọi), thành công thì gửi lại request, thất bại thì đăng xuất về `/dang-nhap` |
| `authStore.ts` | `accessToken` (chỉ giữ trong bộ nhớ), `nguoiDung`, `vaiTro[]`, `dangNhap()`, `dangXuat()`, `khoiPhucPhien()` (gọi làm mới token khi tải trang) |
| `router.tsx` | `CustomerLayout`: `/`, `/dang-nhap`, `/dang-ky`, `/403`, `*`. `AdminLayout` (bọc `ProtectedRoute` vai trò Admin/NhanVien): `/admin` |
| `ProtectedRoute.tsx` | Chưa đăng nhập → `/dang-nhap?quayLai=...`; sai vai trò → `/403` |
| Layout | Header (logo, menu, nút đăng nhập/tên người dùng), footer; AdminLayout có sidebar, chưa có mục chức năng |
| Trang | Trang chủ tạm, Đăng nhập, Đăng ký (React Hook Form + Zod), Bảng điều khiển tạm (hiển thị "Xin chào {hoTen}"), 403, 404 |
| Tiện ích | `dinhDangTien(300000)` → `300.000 đ`; `dinhDangNgay('2026-12-10')` → `10/12/2026`; chuyển ProblemDetails thành thông báo lỗi |
| Giao diện | Tailwind v4, khai báo màu chủ đạo (xanh lá sân cỏ) trong `@theme`, font Inter / Be Vietnam Pro |

## 6. Docker

### 6.1. Dịch vụ và cổng

| Service | Dev (`docker compose up`) | Prod (`-f docker-compose.yml -f docker-compose.prod.yml`) |
|---|---|---|
| `mysql` | `mysql:8.4`, volume `mysql-data`, cổng **3308**:3306, healthcheck `mysqladmin ping` | Không mở cổng |
| `api` | target `dev` (SDK 9.0): `dotnet watch run --non-interactive`, mount `./backend/QuanLySanBong.Api`, volume riêng cho `bin/` `obj/`, `DOTNET_USE_POLLING_FILE_WATCHER=1`, `ASPNETCORE_ENVIRONMENT=Development`, cổng **5000**:8080 | target `prod` (aspnet 9.0 runtime), `ASPNETCORE_ENVIRONMENT=Production`, không mở cổng |
| `web` | target `dev` (node:22): `npm run dev`, mount mã nguồn, volume riêng `node_modules`, `API_URL=http://api:8080`, cổng **5173**:5173 | target `prod`: build Vite → `nginx:alpine` phục vụ `dist/`, proxy `/api` và `/uploads` → `api:8080`, cổng **8080**:80 |

Volume chung: `mysql-data`, `uploads` (mount vào `wwwroot/uploads` của api). Mọi container đặt `TZ=Asia/Ho_Chi_Minh`. `api` dùng `depends_on: mysql: condition: service_healthy`.

### 6.2. `.env.example`

```dotenv
# MySQL
MYSQL_ROOT_PASSWORD=doi_mat_khau_root
MYSQL_DATABASE=quanlysanbong
MYSQL_USER=quanlysanbong
MYSQL_PASSWORD=doi_mat_khau

# JWT (chuỗi ngẫu nhiên ≥ 32 ký tự)
JWT_KEY=thay_bang_chuoi_ngau_nhien_toi_thieu_32_ky_tu

# Gmail SMTP (App Password 16 ký tự)
EMAIL_DIA_CHI_GUI=tenban@gmail.com
EMAIL_MAT_KHAU=xxxx_xxxx_xxxx_xxxx

# Mật khẩu chung cho 3 tài khoản seed
SEED_MAT_KHAU=Demo@123
```

Compose ánh xạ sang biến của ASP.NET: `ConnectionStrings__MacDinh=Server=mysql;Port=3306;Database=${MYSQL_DATABASE};User=${MYSQL_USER};Password=${MYSQL_PASSWORD};`, `Jwt__Key=${JWT_KEY}`, `Email__DiaChiGui`, `Email__TenDangNhap`, `Email__MatKhau`, …

### 6.3. Lệnh thường dùng

| Việc | Lệnh (chạy trong `quanlysanbong/`) |
|---|---|
| Chạy môi trường dev | `docker compose up -d --build` → web http://localhost:5173 · Swagger http://localhost:5000/swagger |
| Xem log | `docker compose logs -f api` |
| Dừng | `docker compose down` (thêm `-v` để **xóa luôn dữ liệu MySQL**) |
| Tạo migration | (trên Windows) `dotnet ef migrations add <Ten> -o Data/Migrations` với chuỗi kết nối cổng 3308 |
| Chạy bản demo | `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build` → http://localhost:8080 |
| Cài thêm gói npm | `docker compose exec web npm install <goi>` (để `node_modules` trong container cập nhật) **và** chạy `npm install` trên máy để IDE nhận kiểu |

## 7. Git & GitHub

- `git init` trong `quanlysanbong/`, nhánh chính `main`.
- `.gitignore`: `bin/`, `obj/`, `node_modules/`, `dist/`, `.env`, `wwwroot/uploads/*` (giữ `.gitkeep`), `.vs/`, `*.user`, log.
- `.gitattributes`: `* text=auto eol=lf`. Bắt buộc với file `.sh`, Dockerfile và `nginx.conf` chạy trong Linux.
- `.editorconfig`: C# 4 space, TS/JSON 2 space.
- Commit nhỏ theo từng bước, thông điệp tiếng Việt có tiền tố (`khoi-tao:`, `backend:`, `frontend:`, `docker:`). Cuối GĐ 3 push lên GitHub (cần URL repo).
- **Chỉ commit/push khi bạn đồng ý** ở mỗi lần thực hiện.

## 8. Thứ tự thực hiện

1. Cài .NET 9 SDK + dotnet-ef; tạo Gmail App Password; tạo repo GitHub trống.
2. Tạo thư mục `quanlysanbong/`, `git init`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.env.example`, `.env`.
3. Docker: compose + service `mysql` → `docker compose up -d mysql`, kết nối thử bằng HeidiSQL (3308).
4. Backend: tạo project, gói, cấu hình, Program.cs, middleware lỗi, Swagger.
5. Entity + Fluent API + `AppDbContext` → migration `KhoiTao` → kiểm tra lược đồ trong MySQL.
6. SeedData + xác thực (đăng ký, đăng nhập, làm mới token, đăng xuất, `tai-khoan/toi`) + EmailService → thử bằng Swagger.
7. Dockerfile api (dev/prod) + thêm service `api` → kiểm tra `dotnet watch` tự nạp lại khi sửa code.
8. Frontend: tạo project, Tailwind, cấu hình Vite, axios, store, router, layout, trang đăng nhập/đăng ký.
9. Dockerfile web (dev/prod) + nginx.conf + service `web` → kiểm tra HMR.
10. Chạy thử bản prod (`docker-compose.prod.yml`).
11. README bản đầu, commit, push GitHub.

## 9. Tiêu chí hoàn thành GĐ 3

- [x] `docker compose up -d --build` chạy đủ 3 container, không lỗi
- [x] MySQL có đủ bảng theo thiết kế (18 bảng = Identity + nghiệp vụ + lịch sử migration), đúng chỉ mục chống trùng và 5 ràng buộc CHECK; dữ liệu seed cơ bản
- [x] Swagger mở được; đăng nhập → `GET /api/tai-khoan/toi` trả 200; không có token trả 401; xoay vòng refresh token, dùng lại token cũ bị chặn và thu hồi toàn bộ phiên *(kiểm bằng curl)*
- [x] React trên trình duyệt: đăng ký → đăng nhập → vào `/admin` bằng Admin/NhanVien; KhachHang vào `/admin` bị chuyển `/403`; F5 vẫn giữ phiên; đăng xuất *(người dùng xác nhận 06/12/2026)*
- [x] Sửa file `.cs` → `dotnet watch` hot reload; sửa file `.tsx` → Vite nhận thay đổi
- [x] Gửi email thử qua Gmail thành công *(người dùng xác nhận 06/12/2026)*
- [x] Bản prod chạy tại http://localhost:8080 qua nginx, đăng nhập và làm mới token được
- [x] Mã nguồn trên GitHub, không chứa `.env` hay mật khẩu – commit `b85d308`, https://github.com/thehien0121/quanlysanbong

**→ GĐ 3 HOÀN THÀNH (06/12/2026).**

## 10. Rủi ro & cách xử lý

| Rủi ro | Xử lý |
|---|---|
| `dotnet watch` / Vite không nhận thay đổi khi sửa file trên ổ Windows | Đã bật polling. Nếu vẫn chậm thì chuyển repo vào ổ WSL (`\\wsl$\Ubuntu-24.04\home\...`) và mở bằng VS Code Remote – WSL |
| API khởi động trước khi MySQL sẵn sàng | healthcheck + `depends_on: service_healthy` + thử lại khi migrate |
| Cổng 3308/5000/5173/8080 bị chiếm | Đổi cổng phía host trong `docker-compose.override.yml` |
| Gmail chặn đăng nhập SMTP | Bắt buộc dùng App Password (cần bật xác minh 2 bước), cổng 587 + STARTTLS; giới hạn khoảng 500 email/ngày |
| Lộ mật khẩu Gmail / khóa JWT lên GitHub | `.env` trong `.gitignore`; trước khi push kiểm tra `git status` |
| `node_modules` khác nhau giữa Windows và container | Dùng volume riêng cho `node_modules` trong container; trên máy chỉ cài để IDE nhận kiểu |
| .NET 9 đã hết hỗ trợ | Chấp nhận cho đồ án; ghi vào phần hạn chế / hướng phát triển |

**Đầu ra chuyển sang GĐ 4:** khung dự án chạy được, CSDL đủ lược đồ, xác thực JWT hoạt động end-to-end, quy trình dev bằng Docker ổn định.
