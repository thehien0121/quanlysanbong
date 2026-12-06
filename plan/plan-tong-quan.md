# KẾ HOẠCH TỔNG QUAN ĐỒ ÁN

**Đề tài:** Xây dựng website quản lý sân bóng đá mini
**Học phần:** Chuyên đề ASP.NET – Đại học Trà Vinh (GV: TS. Nguyễn Nhứt Lam)
**Tài liệu hướng dẫn:** [docs/Huong_dan_do_an_asp_net_28.10.2026.pdf](docs/Huong_dan_do_an_asp_net_28.10.2026.pdf)
**Ngày lập kế hoạch:** 06/12/2026

---

## 1. Mục tiêu

- Xây dựng website cho phép **khách hàng xem lịch trống và đặt sân online**, và **chủ sân/nhân viên quản lý sân, lịch đặt, thanh toán, doanh thu**.
- Áp dụng ASP.NET Core vào một bài toán thực tế; rèn kỹ năng phân tích – thiết kế – lập trình – trình bày.
- Hoàn thành đầy đủ 4 sản phẩm nộp: **báo cáo, slide (+ghi âm), video demo, mã nguồn + script CSDL**.

## 2. Công nghệ sử dụng

| Hạng mục | Lựa chọn |
|---|---|
**Kiến trúc tách lớp: Backend REST API (ASP.NET Core) + Frontend SPA (ReactJS).**

| Hạng mục | Lựa chọn |
|---|---|
| **Backend** | ASP.NET Core **Web API** kiểu Controller (`[ApiController]`), trả về JSON qua DTO. **.NET 9** (chốt ở GĐ 3: Pomelo chưa có bản cho .NET 10; .NET 9 đã hết hỗ trợ từ 11/2026, ghi vào phần hạn chế) |
| CSDL | **MySQL 8.x** |
| ORM | Entity Framework Core (Code First + Migrations), LINQ; provider **Pomelo.EntityFrameworkCore.MySql 9.0.0** (EF Core 9) |
| Xác thực/phân quyền | **ASP.NET Core Identity + JWT**: access token ngắn hạn (gửi qua header `Authorization: Bearer`) và refresh token (lưu CSDL, gửi qua cookie HttpOnly); phân quyền theo Role (`Admin`, `Staff`, `Customer`) |
| Kiến trúc backend | Controller → Service (nghiệp vụ) → DbContext (EF Core); DTO + validation (FluentValidation hoặc DataAnnotations); xử lý lỗi tập trung (middleware, ProblemDetails); Dependency Injection |
| Tài liệu API | **Swagger/OpenAPI** (Swashbuckle hoặc Scalar), cấu hình nhập JWT để thử API |
| **Frontend** | **ReactJS + TypeScript**, build bằng **Vite**; **một ứng dụng** gồm phần khách hàng (`/…`) và phần quản trị (`/admin/…`), chặn route theo role |
| Giao diện | **Tailwind CSS**; responsive |
| Thư viện FE | React Router (điều hướng), Axios (gọi API, interceptor tự gắn token và làm mới token), TanStack Query (cache dữ liệu API), React Hook Form + Zod (form & validate), Zustand (lưu phiên đăng nhập), Recharts (biểu đồ thống kê) |
| Khác (backend) | Gửi email (MailKit qua **Gmail SMTP**, App Password), xuất Excel (ClosedXML), tác vụ nền tự hủy đơn quá hạn (`BackgroundService`) |
| Môi trường chạy | **Docker Compose trên Docker Desktop (WSL2 engine) cho cả phát triển lẫn triển khai** – xem mục 2.1 |
| Công cụ | VS Code (hoặc Visual Studio 2022/2026), Docker Desktop + WSL2, HeidiSQL / MySQL Workbench (kết nối vào container MySQL), Git + GitHub, draw.io / PlantUML (sơ đồ). .NET SDK và Node.js cài trên máy chỉ để IDE gợi ý code / tạo migration – ứng dụng luôn chạy trong container |

### 2.1. Môi trường Docker

Dùng 2 file compose: `docker-compose.yml` (cấu hình chung) + `docker-compose.override.yml` (**dev**, Docker tự gộp khi chạy `docker compose up`); bản triển khai/demo chạy với `docker-compose.prod.yml`.

| Service | Khi phát triển (dev) | Khi triển khai / demo (prod) |
|---|---|---|
| `mysql` | Image `mysql:8`, volume lưu dữ liệu, cổng máy host **3308** → 3306 (tránh trùng MySQL của Laragon) | Giống dev, không mở cổng ra ngoài |
| `api` | Image .NET SDK, mount mã nguồn, chạy `dotnet watch` (tự nạp lại khi sửa code), Swagger bật, cổng 5000 | Build nhiều bước (multi-stage) → image ASP.NET runtime, chạy bản publish |
| `web` | Image Node, mount mã nguồn, chạy Vite dev server (HMR), proxy `/api` → `http://api:8080`, cổng 5173 | Build React → image nginx phục vụ file tĩnh + chuyển tiếp `/api` sang `api`, cổng 80 |

**Lưu ý với WSL2:**
- Mã nguồn đặt trên ổ Windows (`C:\laragon\www\…`) được mount vào container qua lớp chia sẻ của WSL2. Cách này chạy chậm hơn, và container **không nhận được sự kiện sửa file**. Vì vậy phải bật chế độ dò file định kỳ (polling): `DOTNET_USE_POLLING_FILE_WATCHER=1` cho `dotnet watch`, và `server.watch.usePolling: true` trong `vite.config.ts`. Nếu vẫn chậm, chuyển mã nguồn vào ổ của WSL (`\\wsl$\Ubuntu\home\…`) và mở bằng VS Code Remote – WSL.
- Dùng volume riêng cho `node_modules` và `bin/`, `obj/` để không bị ghi đè bởi thư mục mount từ Windows (khác hệ điều hành → lỗi thư viện native).
- Áp dụng migration: chạy `dotnet ef database update` trong container `api` (`docker compose exec api …`) hoặc để API tự migrate + seed khi khởi động ở môi trường dev.
- Chuỗi kết nối trong container dùng host `mysql` (tên service), không dùng `localhost`; mật khẩu/khóa JWT để trong file `.env` (không commit, có `.env.example`).

## 3. Tác nhân (Actor)

1. **Khách vãng lai** – xem sân, bảng giá, lịch trống; đăng ký tài khoản.
2. **Khách hàng** (đã đăng nhập) – đặt sân, hủy đặt, xem lịch sử, đánh giá.
3. **Nhân viên** – xác nhận đặt sân, nhận khách (check-in), thu tiền, bán dịch vụ (nước, thuê áo/giày…).
4. **Quản trị viên (Chủ sân)** – toàn quyền: quản lý sân, khung giờ, bảng giá, nhân viên, khách hàng, thống kê doanh thu.

## 4. Chức năng chính

> **Cập nhật 06/12/2026:** phạm vi đã được chốt lại ở [01-phan-tich/plan.md](01-phan-tich/plan.md) (khung cố định 90 phút, giá cố định theo sân, không làm dịch vụ/khuyến mãi/đánh giá/lịch định kỳ; có xuất Excel, email, cấu hình hệ thống). Mục 4–5 dưới đây là bản phác thảo ban đầu, **ưu tiên theo file giai đoạn 1**.

### 4.1. Phía khách hàng
- Đăng ký / đăng nhập / quên mật khẩu / cập nhật hồ sơ.
- Xem danh sách sân (sân 5, sân 7), hình ảnh, bảng giá theo khung giờ (giờ thường / giờ cao điểm / cuối tuần).
- Xem **lịch trống** theo ngày, **đặt sân** theo khung giờ (kiểm tra trùng lịch).
- Đặt lịch cố định (định kỳ hàng tuần) – mở rộng.
- Hủy đặt sân (theo quy định thời gian), xem lịch sử đặt sân.
- Đánh giá / nhận xét sân.

### 4.2. Phía nhân viên
- Danh sách đặt sân trong ngày; xác nhận / từ chối đơn đặt.
- Check-in khách, cập nhật trạng thái đơn.
- Lập hóa đơn: tiền sân + dịch vụ đi kèm; ghi nhận thanh toán (tiền mặt / chuyển khoản / cọc).

### 4.3. Phía quản trị
- Quản lý sân (CRUD, trạng thái hoạt động/bảo trì).
- Quản lý loại sân, khung giờ, bảng giá.
- Quản lý dịch vụ / sản phẩm (nước uống, thuê đồ…) và tồn kho đơn giản.
- Quản lý tài khoản người dùng, phân quyền (Admin / Staff / Customer).
- Quản lý khuyến mãi (mã giảm giá) – mở rộng.
- **Thống kê – báo cáo**: doanh thu theo ngày/tháng, tỷ lệ lấp đầy sân, khung giờ đông khách; biểu đồ Chart.js; xuất Excel.

## 5. Thiết kế CSDL (dự kiến)

> **Thiết kế CSDL chính thức nằm ở mục 3 của [02-thiet-ke/plan.md](02-thiet-ke/plan.md)** (đặt tên tiếng Việt không dấu, có bảng KhachHang, HinhAnhSan, RefreshToken, CauHinh). Bảng dưới đây chỉ là phác thảo ban đầu.

| Bảng | Mô tả |
|---|---|
| AspNetUsers / AspNetRoles… | Bảng Identity (mở rộng ApplicationUser: HoTen, SoDienThoai, DiaChi) |
| LoaiSan | Loại sân (sân 5, sân 7) |
| San | Thông tin sân: tên, loại, mô tả, hình ảnh, trạng thái |
| KhungGio | Khung giờ (giờ bắt đầu, giờ kết thúc) |
| BangGia | Giá theo LoaiSan × KhungGio × loại ngày (thường/cuối tuần) |
| DatSan | Đơn đặt sân: khách hàng, ngày tạo, tổng tiền, tiền cọc, trạng thái |
| ChiTietDatSan | Sân, ngày đá, khung giờ, đơn giá |
| DichVu | Dịch vụ/sản phẩm: tên, đơn giá, đơn vị, số lượng tồn |
| HoaDon | Hóa đơn thanh toán gắn với DatSan, nhân viên lập |
| ChiTietHoaDon | Dịch vụ sử dụng: số lượng, đơn giá |
| ThanhToan | Các lần thanh toán: hình thức, số tiền, thời gian |
| KhuyenMai | Mã giảm giá (mở rộng) |
| DanhGia | Đánh giá sân của khách hàng |

**Trạng thái đơn đặt sân:** Chờ xác nhận → Đã xác nhận → Đã nhận sân → Hoàn thành / Đã hủy.
**Ràng buộc quan trọng:** không cho đặt trùng (San, NgayDa, KhungGio) với đơn chưa hủy (kiểm tra ở Service trong transaction **+** unique index trên ChiTietDatSan). MySQL không hỗ trợ unique index có điều kiện (filtered index), nên dùng cột `ConHieuLuc` (= 1 khi đơn còn hiệu lực, = NULL khi hủy) và đặt unique trên (SanId, NgayDa, KhungGioId, ConHieuLuc). MySQL cho phép nhiều giá trị NULL trong unique index, nên các đơn đã hủy không chặn lượt đặt mới.

## 6. Cấu trúc dự án

> Chi tiết đầy đủ (kể cả thư mục `docker/`, các file compose, `.env`) xem mục 3 của [03-khoi-tao-du-an/plan.md](03-khoi-tao-du-an/plan.md). Chỉ thư mục `quanlysanbong/` là repo Git; `plan/`, `report/`, `slides/`, `demo/` nằm ngoài Git.

```
chuyen de asp/
├── plan/                          # (ngoài Git) Kế hoạch, tài liệu hướng dẫn
├── quanlysanbong/                 # ← GỐC REPO GIT (mã nguồn)
│   ├── backend/
│   │   └── QuanLySanBong.Api/     # ASP.NET Core Web API
│   │       ├── Controllers/       # Auth, San, KhungGio, DatSan, HoaDon, ThongKe, CauHinh, TaiKhoan…
│   │       ├── Models/
│   │       │   ├── Entities/      # Lớp ánh xạ bảng (EF Core)
│   │       │   └── Dtos/          # Request/Response DTO
│   │       ├── Data/              # AppDbContext, Migrations, SeedData
│   │       ├── Services/          # Nghiệp vụ (AuthService, DatSanService, HoaDonService, ThongKeService…)
│   │       ├── BackgroundJobs/    # Tự hủy đơn quá hạn
│   │       ├── Middleware/        # Xử lý lỗi tập trung
│   │       ├── Program.cs
│   │       ├── appsettings.json
│   │       └── Dockerfile
│   └── frontend/
│       └── quanlysanbong-web/     # React + TypeScript + Vite + Tailwind
│           ├── src/
│           │   ├── api/           # Axios client, các hàm gọi API
│           │   ├── components/    # Component dùng chung (Button, Modal, Table, BookingGrid…)
│           │   ├── layouts/       # CustomerLayout, AdminLayout
│           │   ├── pages/         # Trang khách hàng + admin/
│           │   ├── routes/        # Khai báo route, ProtectedRoute theo role
│           │   ├── stores/        # Zustand (phiên đăng nhập)
│           │   ├── hooks/ types/ utils/
│           │   └── main.tsx
│           └── nginx.conf
│   ├── docker/                    # api.Dockerfile, web.Dockerfile, mysql/conf.d
│   ├── database/                  # Script .sql xuất từ migration + dữ liệu mẫu
│   ├── docker-compose.yml (+ .override.yml dev, .prod.yml demo)
│   ├── .env.example
│   └── README.md
├── report/                        # (ngoài Git) Báo cáo (Word/PDF), hình ảnh, sơ đồ; assets/ nguyên liệu
├── slides/                        # (ngoài Git) Slide PPTX + ghi âm
└── demo/                          # (ngoài Git) Video demo
```

## 7. Lộ trình thực hiện

**Nguyên tắc triển khai: hoàn thành sản phẩm trước, làm tài liệu sau.**
Phần A tập trung xây dựng và hoàn thiện website. Chỉ khi sản phẩm đã chạy ổn định, kiểm thử xong và **chốt phiên bản** mới chuyển sang Phần B (báo cáo, slide, video demo, đóng gói). Nhờ vậy báo cáo, hình chụp giao diện, code minh họa và kết quả kiểm thử đều khớp với sản phẩm cuối cùng, không phải sửa đi sửa lại.

### Phần A – Hoàn thiện sản phẩm

| Giai đoạn | Nội dung | Đầu ra |
|---|---|---|
| **GĐ 1 – Phân tích** | Chốt phạm vi, actor, yêu cầu chức năng/phi chức năng, quy tắc nghiệp vụ, Use Case, đặc tả UC chính | [01-phan-tich/plan.md](01-phan-tich/plan.md) |
| **GĐ 2 – Thiết kế** | ERD, mô tả bảng; **danh sách API endpoint** (method, URL, quyền, request/response DTO); luồng xử lý chính (đặt sân, xác nhận, thanh toán, trạng thái đơn, đăng nhập JWT); kiến trúc API + SPA; danh sách màn hình | [02-thiet-ke/plan.md](02-thiet-ke/plan.md) |
| **GĐ 3 – Khởi tạo dự án** | Backend: tạo Web API, EF Core + Pomelo, Identity + JWT, Swagger, migration, seed dữ liệu mẫu. Frontend: Vite + React + TS + Tailwind, router, Axios client, layout khách/admin. Dựng Docker Compose dev (mysql + api `dotnet watch` + web Vite) chạy trên Docker Desktop/WSL2, kiểm tra tự nạp lại code; đẩy lên GitHub | [03-khoi-tao-du-an/plan.md](03-khoi-tao-du-an/plan.md) → khung dự án chạy được (đăng nhập end-to-end) |
| **GĐ 4 – Cài đặt chức năng** | Làm **theo module, mỗi module đủ API + giao diện**: (1) Tài khoản & phân quyền → (2) Quản lý loại sân/sân/khung giờ, cấu hình hệ thống → (3) Lịch trống & đặt sân online → (4) Xác nhận/từ chối, đặt tại quầy, check-in, hủy đơn, thanh toán & hóa đơn → (5) Thống kê & xuất Excel → (6) Email, tự hủy đơn quá hạn | Mã nguồn đầy đủ chức năng |
| **GĐ 5 – Kiểm thử & hoàn thiện** | Kiểm thử API qua Swagger và kiểm thử giao diện theo test case; kiểm tra bảo mật (phân quyền API theo role, token hết hạn/giả mạo, SQL Injection, XSS, CORS); sửa lỗi, tinh chỉnh giao diện, dữ liệu demo đẹp; chạy được bằng `docker compose up`; README | **Sản phẩm chốt phiên bản** (tag `v1.0` trên GitHub) |

Trong Phần A **không viết báo cáo**, chỉ lưu lại nguyên liệu để dùng sau vào thư mục `report/assets/`: sơ đồ đã vẽ, kết quả test case, ghi chú khó khăn – cách giải quyết, các đoạn code tiêu biểu, nhật ký sử dụng AI (công cụ nào, dùng vào việc gì).

### Phần B – Tài liệu & nộp bài (sau khi sản phẩm chốt)

| Giai đoạn | Nội dung | Đầu ra |
|---|---|---|
| **GĐ 6 – Báo cáo** | Vẽ lại sơ đồ chính thức (Use Case, ERD, sequence/activity/state) theo sản phẩm thực tế; chụp màn hình giao diện; viết báo cáo theo cấu trúc hướng dẫn (mục 8) | Báo cáo Word → PDF + 01 bản in |
| **GĐ 7 – Slide & Demo** | Slide 15–20 trang (10 phút) + ghi âm Slide Show; quay video demo 10 phút theo kịch bản (mục 10) | PPTX + ghi âm, video demo |
| **GĐ 8 – Đóng gói & nộp** | Xuất script SQL, kiểm tra README, nén file, upload Drive + shortlink, chèn link GitHub/Drive vào báo cáo | `MSSV_HoTen_QuanLySanBongMini.zip` |

> Nếu phát hiện lỗi trong Phần B: sửa code → kiểm thử lại → cập nhật tag phiên bản → cập nhật lại hình/nội dung liên quan trong báo cáo, slide.

## 8. Cấu trúc báo cáo (theo hướng dẫn)

> **Cập nhật 06/12/2026:** kế hoạch báo cáo chính thức ở [06-bao-cao/plan.md](06-bao-cao/plan.md) (kết hợp file mẫu + hướng dẫn 28.10.2026, IEEE, viết trên Word, yêu cầu GitHub `progress-report/`, `thesis/`). Mục dưới đây chỉ là bản phác thảo ban đầu.

**Phần mở đầu:** Trang bìa (mẫu Trường), Nhận xét GVHD, Lời cam đoan, Lời cảm ơn, Mục lục, Danh mục bảng/hình/từ viết tắt.

**Chương 1. Giới thiệu tổng quan**
1.1 Lý do chọn đề tài · 1.2 Mục tiêu · 1.3 Phạm vi nghiên cứu và triển khai · 1.4 Tóm tắt công nghệ sử dụng

**Chương 2. Cơ sở lý thuyết** *(chỉ trình bày lý thuyết thực sự dùng)*
2.1 Khái quát ASP.NET Core · 2.2 Mô hình lập trình: Web API (REST) và SPA (ReactJS, TypeScript, Vite, Tailwind CSS) · 2.3 MySQL, EF Core 9 (Pomelo provider), LINQ, Dependency Injection, ASP.NET Core Identity, JWT · (Docker – nếu trình bày phần triển khai)

**Chương 3. Phân tích và thiết kế hệ thống** *(chương quan trọng nhất)*
3.1 Phân tích yêu cầu (actor, yêu cầu chức năng/phi chức năng, Use Case tổng quát, đặc tả UC chính)
3.2 Thiết kế CSDL (ERD, lược đồ quan hệ, mô tả bảng)
3.3 Thiết kế chức năng (sequence, state, activity diagram)
3.4 Thiết kế kiến trúc và giao diện (kiến trúc Client – Server: React SPA ↔ REST API ↔ MySQL; phân lớp Controller – Service – Data; danh sách API; wireframe)

**Chương 4. Cài đặt và triển khai**
4.1 Môi trường phát triển · 4.2 Cấu trúc dự án (backend, frontend) · 4.3 Cấu hình (appsettings.json, chuỗi kết nối MySQL, JWT, CORS, `.env` của Vite) · 4.4 Các module chính (kèm code minh họa: đăng nhập JWT, CRUD sân, đặt sân & kiểm tra trùng lịch, hóa đơn, thống kê; tài liệu Swagger) · 4.5 Bảo mật (JWT + refresh token, phân quyền theo role ở API và route, chống SQL Injection, XSS) · 4.6 Giao diện theo module · 4.7 Triển khai bằng Docker Compose

**Chương 5. Kiểm thử, kết quả và đánh giá**
5.1 Bảng test case · 5.2 Kết quả & kịch bản demo · 5.3 Đánh giá so với mục tiêu · 5.4 Hạn chế và hướng phát triển

**Kết luận** · **Tài liệu tham khảo** (chuẩn APA hoặc IEEE thống nhất; Microsoft Learn; URL + ngày truy cập) · **Khai báo sử dụng AI** (công cụ nào, dùng vào việc gì)

## 9. Slide thuyết trình (15–20 slide, ~10 phút)

1. Trang bìa → 2. Nội dung → 3. Lý do & mục tiêu → 4. Phạm vi & công nghệ → 5. Actor & Use Case → 6. ERD → 7–8. Sơ đồ đặt sân (sequence/activity), trạng thái đơn → 9. Kiến trúc hệ thống → 10–14. Giao diện các chức năng chính → 15. Kiểm thử → 16. Kết quả & đánh giá → 17. Hạn chế & hướng phát triển → 18. Cảm ơn / Q&A
- Ghi âm bằng **Slide Show → Record** trong PowerPoint.

## 10. Kịch bản video demo (10 phút)

1. Giới thiệu & trang chủ → 2. Khách đăng ký/đăng nhập → 3. Xem lịch trống, đặt sân (thử đặt trùng bị chặn) → 4. Nhân viên xác nhận (ghi cọc), đặt tại quầy, check-in, thanh toán, in hóa đơn → 5. Admin quản lý sân/khung giờ/tài khoản/cấu hình → 6. Thống kê doanh thu, biểu đồ, xuất Excel → 7. Kiểm tra phân quyền (truy cập trái phép bị chặn).

## 11. Danh mục nộp bài (checklist)

- [ ] Báo cáo kỹ thuật – bản PDF (nộp hệ thống học tập) + 01 bản in đóng bìa
- [ ] Slide PPTX + bản ghi âm/video thuyết trình
- [ ] Video demo sản phẩm (10 phút)
- [ ] Mã nguồn + script CSDL (.sql hoặc migration EF Core)
- [ ] README.md: phiên bản .NET, Node.js, MySQL; lệnh tạo CSDL/chạy migration; cách chạy dự án bằng Docker Desktop (`docker compose up` cho dev, `docker compose -f docker-compose.yml -f docker-compose.prod.yml up` cho bản demo), file `.env.example`; địa chỉ Swagger; tài khoản demo
- [ ] File nén `MSSV_HoTen_TenDeTai.zip`
- [ ] Link GitHub/GitLab (**bắt buộc**)
- [ ] Upload Google Drive (chế độ "Bất kỳ ai có đường liên kết"), chèn shortlink vào báo cáo

## 12. Lưu ý liêm chính học thuật

- Mọi hình, đoạn code, nội dung lấy từ nguồn khác phải trích dẫn.
- Được dùng AI hỗ trợ nhưng phải **khai báo trong báo cáo**, **hiểu và giải thích được mọi đoạn code**, không dùng AI viết toàn bộ báo cáo.
- Khi bảo vệ, GV có thể yêu cầu giải thích hoặc sửa trực tiếp code bất kỳ → cần nắm vững luồng đặt sân, kiểm tra trùng lịch, phân quyền, tính tiền hóa đơn.

## 13. Bước tiếp theo

1. ~~Chốt danh sách chức năng, đặc tả UC chính~~ – đã xong ở [01-phan-tich/plan.md](01-phan-tich/plan.md).
2. ~~GĐ 2: thiết kế CSDL, API, luồng xử lý, màn hình~~ – đã xong ở [02-thiet-ke/plan.md](02-thiet-ke/plan.md).
3. ~~GĐ 3: khởi tạo dự án~~ – đã xong ([03-khoi-tao-du-an/plan.md](03-khoi-tao-du-an/plan.md)), mã nguồn tại https://github.com/thehien0121/quanlysanbong.
4. GĐ 4: cài đặt chức năng theo 10 step – tổng quan [04-cai-dat-chuc-nang/plan.md](04-cai-dat-chuc-nang/plan.md) **đã duyệt**; đã lập 10 file chi tiết `01-…` → `10-…`. Làm lần lượt: duyệt step → cài đặt → kiểm thử → bạn commit.
5. GĐ 6: kế hoạch báo cáo đã lập ở [06-bao-cao/plan.md](06-bao-cao/plan.md). Các việc không phụ thuộc sản phẩm (đổi tên repo, mời GV, `progress-report/`, `thesis/`, file Word theo mẫu, Chương 1–2) làm được ngay.
