# GIAI ĐOẠN 2 – THIẾT KẾ HỆ THỐNG

**Đề tài:** Xây dựng website quản lý sân bóng đá mini
**Kế hoạch tổng:** [../plan-tong-quan.md](../plan-tong-quan.md) · **Phân tích:** [../01-phan-tich/plan.md](../01-phan-tich/plan.md)
**Tương ứng báo cáo:** Chương 3.2 – 3.4
**Ngày lập:** 06/12/2026

---

## 1. Các quyết định thiết kế đã chốt

| # | Vấn đề | Quyết định |
|---|---|---|
| D1 | Đặt tên | **Tiếng Việt không dấu** cho bảng, cột, class, DTO, route API. Bảng & class PascalCase (`DatSan`, `ChiTietDatSan`); route kebab-case (`/api/dat-san`); JSON camelCase (`ngayDa`, `trangThai`) |
| D2 | Khách hàng | **Bảng `KhachHang` riêng**, SĐT duy nhất, `NguoiDungId` có thể null. Khách đặt tại quầy được tạo theo SĐT; khi khách đăng ký tài khoản với cùng SĐT thì tự liên kết |
| D3 | Phạm vi đơn | **1 đơn = 1 sân, 1 ngày, nhiều khung giờ** |
| D4 | Hình ảnh sân | **Nhiều ảnh/sân**, upload qua API, lưu file vào thư mục `uploads/` (volume Docker), bảng `HinhAnhSan`, có 1 ảnh đại diện |
| D5 | Khóa chính | **INT AUTO_INCREMENT** cho mọi bảng (kể cả Identity dùng khóa `int`). Đơn có thêm **`MaDon`** (VD `DS2612100125`), hóa đơn có **`MaHoaDon`** (VD `HD2612100087`) |
| D6 | Cột dùng chung | `NgayTao`, `NgayCapNhat`, `NguoiTaoId`, `NguoiCapNhatId` – tự gán trong `SaveChangesAsync` (người thao tác lấy từ JWT). **Không** xóa mềm, **không** bảng lịch sử trạng thái |
| D7 | Sơ đồ | **Mermaid** trong file `.md` (VS Code/GitHub hiển thị trực tiếp); GĐ 6 xuất ảnh cho báo cáo |
| D8 | Giao diện | GĐ 2 chỉ chốt **danh sách màn hình** (route, chức năng, quyền); bố cục thiết kế trực tiếp khi code |
| D9 | Thời gian *(mặc định)* | Lưu **giờ Việt Nam (UTC+7)**: `NgayDa` kiểu `DATE`, giờ khung kiểu `TIME`, mốc thời gian kiểu `DATETIME`. Container đặt `TZ=Asia/Ho_Chi_Minh` |
| D10 | Kiểu enum *(mặc định)* | Lưu dạng **chuỗi** trong CSDL (`HasConversion<string>()`) để dễ đọc khi xem dữ liệu, demo |
| D11 | Ánh xạ DTO *(mặc định)* | Viết tay (không dùng AutoMapper) – dễ giải thích khi bảo vệ |

> Các mục *(mặc định)* là lựa chọn kỹ thuật tôi đề xuất, có thể đổi nếu cần.

**Hệ quả của D6 (không xóa mềm):** quy tắc BR10 “không xóa cứng sân/khung giờ đã có đơn” thực hiện bằng: khóa ngoại `ON DELETE RESTRICT` + API kiểm tra trước khi xóa; nếu đã có đơn thì chỉ cho chuyển trạng thái *Ngừng hoạt động* / *Tắt*. Thông tin “ai xác nhận / ai hủy / ai nhận sân” lưu thẳng trên bảng `DatSan` (thay cho bảng lịch sử).

## 2. Kiến trúc tổng thể

```mermaid
flowchart LR
    U[Người dùng<br/>Trình duyệt] -->|HTTP| W
    subgraph Docker["Docker Compose (Docker Desktop – WSL2)"]
        W["web<br/>dev: Vite dev server<br/>prod: nginx + bản build React"]
        A["api<br/>ASP.NET Core Web API<br/>Identity + JWT, EF Core"]
        D[("mysql<br/>MySQL 8")]
        F[/"volume uploads<br/>(ảnh sân)"/]
        W -->|"/api/* (proxy)"| A
        A -->|EF Core / Pomelo| D
        A --- F
    end
    A -.->|SMTP| M[Máy chủ email]
```

- Trình duyệt chỉ nói chuyện với `web`; mọi lời gọi `/api/*` và `/uploads/*` được proxy sang `api` → cùng origin, **không cần CORS** khi chạy qua Docker (vẫn cấu hình CORS cho trường hợp chạy tách).
- Ảnh sân phục vụ tĩnh qua `GET /uploads/san/{tenFile}` từ API.

### 2.1. Kiến trúc backend (phân lớp)

```mermaid
flowchart TB
    C["Controllers<br/>nhận request, [Authorize], trả DTO"] --> S["Services<br/>nghiệp vụ, kiểm tra quy tắc BR, transaction"]
    S --> DB["AppDbContext (EF Core)<br/>Entities, cấu hình Fluent API"]
    DB --> MY[(MySQL)]
    MW["Middleware xử lý lỗi<br/>Exception → ProblemDetails"] -.-> C
    BG["BackgroundService<br/>TuHuyDonQuaHan"] --> S
    S --> EM["EmailService (MailKit)"]
    S --> EX["ExcelService (ClosedXML)"]
```

| Thành phần | Ghi chú |
|---|---|
| `Controllers/` | Mỏng: validate DTO (DataAnnotations, `[ApiController]` tự trả 400), gọi Service, trả kết quả |
| `Services/` | Interface + cài đặt (`IDatSanService` / `DatSanService`…), đăng ký DI `AddScoped` |
| `Models/Entities/` | Lớp ánh xạ bảng; `Models/Dtos/` DTO request/response theo module |
| `Data/` | `AppDbContext : IdentityDbContext<NguoiDung, VaiTro, int>`, `Configurations/` (Fluent API), `Migrations/`, `SeedData` |
| Ngoại lệ nghiệp vụ | `LoiNghiepVuException` → 400, `KhongTimThayException` → 404, `XungDotException` → 409 (VD trùng lịch); middleware chuyển thành ProblemDetails có `title` tiếng Việt |
| Hằng số vai trò | `VaiTro.Admin = "Admin"`, `VaiTro.NhanVien = "NhanVien"`, `VaiTro.KhachHang = "KhachHang"` |

### 2.2. Kiến trúc frontend

| Thư mục | Nội dung |
|---|---|
| `api/` | `axiosClient.ts` (baseURL `/api`, interceptor gắn `Authorization`, tự gọi làm mới token khi gặp 401 rồi gửi lại request), các file `datSanApi.ts`, `sanApi.ts`… |
| `stores/` | `authStore.ts` (Zustand): accessToken (chỉ trong bộ nhớ), thông tin người dùng, vai trò |
| `routes/` | Khai báo route; `ProtectedRoute` kiểm tra đăng nhập + vai trò |
| `layouts/` | `CustomerLayout` (header, footer), `AdminLayout` (sidebar theo vai trò) |
| `pages/`, `components/`, `hooks/`, `types/`, `utils/` | Trang, component dùng chung (`LichSanGrid`, `BangDuLieu`, `PhanTrang`, `Modal`…), hook TanStack Query, kiểu TS khớp DTO, hàm định dạng tiền/ngày |

Khi tải lại trang: app gọi `POST /api/xac-thuc/lam-moi-token` (refresh token nằm trong cookie HttpOnly) để lấy lại access token.

## 3. Thiết kế cơ sở dữ liệu

### 3.1. Sơ đồ ERD

```mermaid
erDiagram
    NguoiDung ||--o{ NguoiDungVaiTro : co
    VaiTro ||--o{ NguoiDungVaiTro : gan
    NguoiDung ||--o{ RefreshToken : so_huu
    NguoiDung |o--o| KhachHang : lien_ket
    LoaiSan ||--o{ San : phan_loai
    San ||--o{ HinhAnhSan : co
    KhachHang ||--o{ DatSan : dat
    San ||--o{ DatSan : duoc_dat
    DatSan ||--|{ ChiTietDatSan : gom
    KhungGio ||--o{ ChiTietDatSan : thuoc
    DatSan ||--o| HoaDon : thanh_toan
    NguoiDung ||--o{ HoaDon : lap

    NguoiDung {
        int Id PK
        string HoTen
        string Email UK
        string PhoneNumber
        string PasswordHash
        datetime LockoutEnd
        datetime NgayTao
    }
    VaiTro {
        int Id PK
        string Name UK
    }
    NguoiDungVaiTro {
        int UserId PK,FK
        int RoleId PK,FK
    }
    RefreshToken {
        int Id PK
        int NguoiDungId FK
        string TokenHash UK
        datetime HetHan
        datetime ThuHoiLuc
    }
    KhachHang {
        int Id PK
        string HoTen
        string SoDienThoai UK
        string Email
        int NguoiDungId FK,UK
    }
    LoaiSan {
        int Id PK
        string TenLoai UK
        int SoNguoiMoiDoi
    }
    San {
        int Id PK
        string TenSan UK
        int LoaiSanId FK
        decimal GiaThue
        string TrangThai
    }
    HinhAnhSan {
        int Id PK
        int SanId FK
        string DuongDan
        bool LaAnhDaiDien
    }
    KhungGio {
        int Id PK
        time GioBatDau UK
        time GioKetThuc
        bool KichHoat
    }
    DatSan {
        int Id PK
        string MaDon UK
        int KhachHangId FK
        int SanId FK
        date NgayDa
        decimal TongTien
        decimal TienCoc
        string TrangThai
        string NguonDat
    }
    ChiTietDatSan {
        int Id PK
        int DatSanId FK
        int KhungGioId FK
        int SanId
        date NgayDa
        decimal DonGia
        tinyint ConHieuLuc
    }
    HoaDon {
        int Id PK
        string MaHoaDon UK
        int DatSanId FK,UK
        decimal SoTienThanhToan
        string HinhThucThanhToan
        int NhanVienId FK
    }
    CauHinh {
        string Khoa PK
        string GiaTri
    }
```

### 3.2. Mô tả bảng

Ký hiệu: **PK** khóa chính · **FK** khóa ngoại · **UK** duy nhất · **NN** not null. Các bảng nghiệp vụ (trừ `ChiTietDatSan`, `HinhAnhSan`, `RefreshToken`, `CauHinh`) đều có thêm 4 cột chung: `NgayTao DATETIME NN`, `NgayCapNhat DATETIME`, `NguoiTaoId INT`, `NguoiCapNhatId INT` (không đặt FK để tránh vòng ràng buộc, chỉ lưu Id).

**Bảng Identity** – giữ tên mặc định của ASP.NET Core Identity (`AspNetUsers`, `AspNetRoles`, `AspNetUserRoles`, …), class đổi tên:

| Class | Bảng | Cột bổ sung |
|---|---|---|
| `NguoiDung : IdentityUser<int>` | `AspNetUsers` | `HoTen VARCHAR(100) NN`, `NgayTao DATETIME NN`. Dùng sẵn: `Email` (đăng nhập bằng email), `PhoneNumber`, `PasswordHash`, `LockoutEnd` (khóa tài khoản) |
| `VaiTro : IdentityRole<int>` | `AspNetRoles` | Dữ liệu: `Admin`, `NhanVien`, `KhachHang` |

**RefreshToken**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| NguoiDungId | INT | FK → AspNetUsers, NN, CASCADE | Chủ token |
| TokenHash | VARCHAR(128) | UK, NN | SHA-256 của token (không lưu token gốc) |
| HetHan | DATETIME | NN | Mặc định 7 ngày |
| NgayTao | DATETIME | NN | |
| ThuHoiLuc | DATETIME | NULL | Có giá trị = đã thu hồi (đăng xuất / đã xoay vòng) |

**KhachHang**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| HoTen | VARCHAR(100) | NN | |
| SoDienThoai | VARCHAR(15) | UK, NN | Định dạng SĐT Việt Nam (10 số, bắt đầu 0) |
| Email | VARCHAR(100) | NULL | |
| NguoiDungId | INT | FK → AspNetUsers, UK, NULL, SET NULL | Null = khách tại quầy chưa có tài khoản |
| GhiChu | VARCHAR(255) | NULL | |

**LoaiSan**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| TenLoai | VARCHAR(50) | UK, NN | “Sân 5 người”, “Sân 7 người” |
| SoNguoiMoiDoi | INT | NN, CHECK > 0 | 5, 7 |
| MoTa | VARCHAR(255) | NULL | |

**San**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| TenSan | VARCHAR(50) | UK, NN | “Sân A1” |
| LoaiSanId | INT | FK → LoaiSan, NN, RESTRICT | |
| GiaThue | DECIMAL(12,0) | NN, CHECK ≥ 0 | Giá cho 1 khung 90 phút (VNĐ) |
| MoTa | TEXT | NULL | |
| TrangThai | VARCHAR(20) | NN | `HoatDong` · `BaoTri` · `NgungHoatDong` |

**HinhAnhSan**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| SanId | INT | FK → San, NN, CASCADE | |
| DuongDan | VARCHAR(255) | NN | `/uploads/san/{guid}.jpg` |
| LaAnhDaiDien | BOOLEAN | NN, mặc định false | Mỗi sân tối đa 1 ảnh đại diện (kiểm tra ở Service) |
| ThuTu | INT | NN | Thứ tự hiển thị |
| NgayTao | DATETIME | NN | |

Giới hạn upload: JPG/PNG/WEBP, ≤ 2 MB/ảnh, tối đa 10 ảnh/sân; tên file sinh bằng GUID.

**KhungGio**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| GioBatDau | TIME | UK, NN | |
| GioKetThuc | TIME | NN | Luôn = GioBatDau + 90 phút (BR01, kiểm tra ở Service) |
| KichHoat | BOOLEAN | NN | Tắt = không cho đặt mới |

Service kiểm tra: khung mới không chồng lấn khung khác và nằm trong giờ mở cửa (từ `CauHinh`). Dữ liệu mẫu: 05:30, 07:00, 08:30, … , 20:30 (11 khung).

**DatSan**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| MaDon | VARCHAR(20) | UK, NN | `DS` + `yyMMdd` (ngày tạo) + Id 4 chữ số |
| KhachHangId | INT | FK → KhachHang, NN, RESTRICT | |
| SanId | INT | FK → San, NN, RESTRICT | |
| NgayDa | DATE | NN | |
| TongTien | DECIMAL(12,0) | NN | Σ DonGia chi tiết |
| TienCoc | DECIMAL(12,0) | NN, mặc định 0, CHECK 0 ≤ TienCoc ≤ TongTien | BR06 |
| TrangThai | VARCHAR(20) | NN | `ChoXacNhan` · `DaXacNhan` · `DaNhanSan` · `HoanThanh` · `DaHuy` · `KhongDen` |
| NguonDat | VARCHAR(10) | NN | `Online` · `TaiQuay` |
| GhiChu | VARCHAR(255) | NULL | Ghi chú của khách / nhân viên |
| NguoiXacNhanId, ThoiGianXacNhan | INT, DATETIME | NULL | Nhân viên xác nhận |
| ThoiGianNhanSan | DATETIME | NULL | Lúc check-in |
| NguoiHuyId, ThoiGianHuy, LyDoHuy | INT, DATETIME, VARCHAR(255) | NULL | `NguoiHuyId` null + lý do “Tự hủy do quá hạn” = hệ thống hủy |

Chỉ mục: `(NgayDa, TrangThai)`, `(KhachHangId)`.

**ChiTietDatSan**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| DatSanId | INT | FK → DatSan, NN, CASCADE | |
| KhungGioId | INT | FK → KhungGio, NN, RESTRICT | |
| SanId | INT | NN | Sao chép từ `DatSan` – phục vụ chỉ mục chống trùng |
| NgayDa | DATE | NN | Sao chép từ `DatSan` |
| DonGia | DECIMAL(12,0) | NN | Giá sân tại thời điểm đặt (BR05) |
| ConHieuLuc | TINYINT | NULL | `1` = đơn còn chiếm khung; `NULL` = đơn đã hủy |

**Chỉ mục chống trùng lịch (BR04):** `UNIQUE (SanId, NgayDa, KhungGioId, ConHieuLuc)`. MySQL cho phép nhiều giá trị NULL trong unique index, nên các đơn đã hủy (`ConHieuLuc = NULL`) không chặn lượt đặt mới, còn hai đơn đang hiệu lực (`= 1`) không thể cùng chiếm một khung. Khi đơn chuyển `DaHuy` → Service đặt `ConHieuLuc = NULL` cho mọi chi tiết. Trạng thái `KhongDen` / `HoanThanh` vẫn giữ `1` (khung đã bị dùng).

**HoaDon**
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| Id | INT | PK | |
| MaHoaDon | VARCHAR(20) | UK, NN | `HD` + `yyMMdd` + Id 4 chữ số |
| DatSanId | INT | FK → DatSan, **UK**, NN, RESTRICT | Mỗi đơn tối đa 1 hóa đơn |
| TongTien | DECIMAL(12,0) | NN | Sao chép từ đơn |
| TienCoc | DECIMAL(12,0) | NN | Sao chép từ đơn |
| SoTienThanhToan | DECIMAL(12,0) | NN | = TongTien − TienCoc |
| HinhThucThanhToan | VARCHAR(20) | NN | `TienMat` · `ChuyenKhoan` |
| GhiChu | VARCHAR(255) | NULL | |
| NhanVienId | INT | FK → AspNetUsers, NN, RESTRICT | Người lập |
| NgayLap | DATETIME | NN | Dùng cho thống kê doanh thu |

**Doanh thu** trong thống kê = Σ `HoaDon.TongTien` theo `NgayLap` (gồm cả phần cọc đã thu trước).

**CauHinh** (khóa – giá trị)
| Khoa (PK, VARCHAR(50)) | Giá trị mẫu | Ý nghĩa |
|---|---|---|
| `TenCoSo` | Sân bóng Mini ABC | Hiển thị header, email, hóa đơn |
| `DiaChi`, `SoDienThoai`, `EmailLienHe` | | Thông tin liên hệ |
| `GioMoCua`, `GioDongCua` | 05:30, 22:00 | Giới hạn khung giờ |
| `SoGioDuocHuy` | 2 | BR07 |
| `SoNgayDatTruocToiDa` | 14 | BR03 |
| `NganHang`, `SoTaiKhoan`, `ChuTaiKhoan` | | Thông tin chuyển khoản (hiển thị + sinh ảnh VietQR) |
| `BatGuiEmail` | true | Bật/tắt gửi email |

Cột thêm: `GiaTri VARCHAR(500)`, `MoTa VARCHAR(255)`, `NgayCapNhat`, `NguoiCapNhatId`. Cấu hình SMTP (máy chủ, mật khẩu) **không** lưu ở đây mà ở `.env` vì là thông tin bí mật.

### 3.3. Dữ liệu mẫu (seed)

- 3 vai trò; tài khoản `admin@sanbong.local` (Admin), `nhanvien@sanbong.local` (NhanVien), `khach@sanbong.local` (KhachHang) – mật khẩu demo ghi trong README.
- 2 loại sân, 5 sân (3 sân 5, 2 sân 7) kèm ảnh mẫu, 11 khung giờ, cấu hình mặc định.
- Khoảng 15 khách hàng và 150–200 đơn trải đều 2 tháng gần nhất ở nhiều trạng thái + hóa đơn tương ứng → trang thống kê có dữ liệu đẹp khi demo.

## 4. Thiết kế chức năng

### 4.1. Sơ đồ trạng thái đơn đặt sân

```mermaid
stateDiagram-v2
    [*] --> ChoXacNhan : Khách đặt online
    [*] --> DaXacNhan : Nhân viên đặt tại quầy
    ChoXacNhan --> DaXacNhan : Nhân viên xác nhận (+ cọc)
    ChoXacNhan --> DaHuy : Nhân viên từ chối / khách hủy / quá hạn (hệ thống)
    DaXacNhan --> DaHuy : Khách hủy (còn ≥ X giờ) / nhân viên hủy
    DaXacNhan --> DaNhanSan : Check-in
    DaXacNhan --> KhongDen : Quá giờ, khách không đến
    DaXacNhan --> HoanThanh : Check-in + thanh toán cùng lúc
    DaNhanSan --> HoanThanh : Thanh toán, lập hóa đơn
    DaHuy --> [*]
    KhongDen --> [*]
    HoanThanh --> [*]
```

Bảng chuyển trạng thái hợp lệ được cài trong `DatSanService` (một hàm `KiemTraChuyenTrangThai(tu, den)`); mọi chuyển khác → 400.

### 4.2. Đăng nhập và làm mới token

```mermaid
sequenceDiagram
    actor ND as Người dùng
    participant FE as React
    participant API as XacThucController
    participant SV as AuthService
    participant DB as MySQL
    ND->>FE: Nhập email, mật khẩu
    FE->>API: POST /api/xac-thuc/dang-nhap
    API->>SV: DangNhap(dto)
    SV->>DB: Tìm user, kiểm tra mật khẩu (Identity), kiểm tra khóa
    alt Sai thông tin / bị khóa
        SV-->>API: LoiNghiepVu
        API-->>FE: 400/401 ProblemDetails
        FE-->>ND: Báo lỗi
    else Hợp lệ
        SV->>SV: Tạo access token JWT (15 phút, claim Id, email, vai trò)
        SV->>DB: Lưu RefreshToken (hash, hạn 7 ngày)
        API-->>FE: 200 {accessToken, nguoiDung} + Set-Cookie refreshToken (HttpOnly)
        FE->>FE: Lưu vào authStore, điều hướng theo vai trò
    end
    Note over FE,API: Khi API trả 401 do token hết hạn
    FE->>API: POST /api/xac-thuc/lam-moi-token (cookie)
    API->>SV: LamMoiToken(cookie)
    SV->>DB: Kiểm tra token còn hạn, chưa thu hồi → thu hồi token cũ, tạo token mới (xoay vòng)
    API-->>FE: 200 {accessToken} + cookie mới
    FE->>API: Gửi lại request ban đầu
```

### 4.3. Đặt sân online (UC07)

```mermaid
sequenceDiagram
    actor KH as Khách hàng
    participant FE as React
    participant API as DatSanController
    participant SV as DatSanService
    participant DB as MySQL
    participant EM as EmailService
    KH->>FE: Chọn ngày
    FE->>API: GET /api/lich-san?ngay=2026-12-10
    API->>SV: LayLichSan(ngay)
    SV->>DB: Sân hoạt động, khung kích hoạt, chi tiết đơn có ConHieuLuc = 1
    API-->>FE: Lưới sân × khung (Trong / DaDat / DaQua)
    KH->>FE: Chọn sân + các khung trống, bấm Đặt
    FE->>API: POST /api/dat-san {sanId, ngayDa, khungGioIds, ghiChu}
    API->>SV: TaoDonOnline(nguoiDungId, dto)
    SV->>SV: Kiểm tra BR02, BR03 (sân hoạt động, khung bật, chưa qua giờ, ≤ N ngày)
    SV->>DB: BEGIN TRANSACTION
    SV->>DB: Kiểm tra khung đã có chi tiết ConHieuLuc = 1?
    alt Đã có người đặt
        SV-->>API: XungDot
        API-->>FE: 409 "Khung giờ vừa có người đặt"
    else Còn trống
        SV->>DB: Lấy/tạo KhachHang theo tài khoản
        SV->>DB: INSERT DatSan (ChoXacNhan) + ChiTietDatSan (DonGia = GiaThue, ConHieuLuc = 1)
        SV->>DB: Cập nhật MaDon, COMMIT
        Note over SV,DB: Nếu 2 người đặt cùng lúc, unique index chặn người sau → DbUpdateException → 409
        SV->>EM: Gửi email "Đã nhận đơn" (không chặn kết quả nếu lỗi gửi)
        API-->>FE: 201 {id, maDon, ...}
        FE-->>KH: Trang đặt thành công + thông tin chuyển khoản
    end
```

### 4.4. Xác nhận / từ chối đơn (UC10)

```mermaid
sequenceDiagram
    actor NV as Nhân viên
    participant FE as React (Admin)
    participant API as QuanLyDatSanController
    participant SV as DatSanService
    participant DB as MySQL
    participant EM as EmailService
    NV->>FE: Mở danh sách đơn Chờ xác nhận
    FE->>API: GET /api/quan-ly/dat-san?trangThai=ChoXacNhan
    API-->>FE: Danh sách (phân trang)
    alt Xác nhận
        NV->>FE: Nhập tiền cọc (tùy chọn), bấm Xác nhận
        FE->>API: POST /api/quan-ly/dat-san/{id}/xac-nhan {tienCoc}
        API->>SV: XacNhan(id, tienCoc, nhanVienId)
        SV->>SV: Kiểm tra trạng thái = ChoXacNhan, chưa quá giờ, 0 ≤ tiền cọc ≤ tổng
        SV->>DB: TrangThai = DaXacNhan, TienCoc, NguoiXacNhanId, ThoiGianXacNhan
        SV->>EM: Email "Đơn đã được xác nhận"
    else Từ chối
        NV->>FE: Nhập lý do, bấm Từ chối
        FE->>API: POST /api/quan-ly/dat-san/{id}/tu-choi {lyDo}
        API->>SV: TuChoi(id, lyDo, nhanVienId)
        SV->>DB: TrangThai = DaHuy, ConHieuLuc = NULL, NguoiHuyId, LyDoHuy
        SV->>EM: Email "Đơn bị từ chối"
    end
    API-->>FE: 200 chi tiết đơn mới
```

### 4.5. Thanh toán & lập hóa đơn (UC13)

```mermaid
sequenceDiagram
    actor NV as Nhân viên
    participant FE as React (Admin)
    participant API as QuanLyDatSanController
    participant SV as HoaDonService
    participant DB as MySQL
    NV->>FE: Mở chi tiết đơn, bấm Thanh toán
    FE-->>NV: Hiển thị tổng tiền, tiền cọc, còn phải trả
    NV->>FE: Chọn hình thức, ghi chú, xác nhận
    FE->>API: POST /api/quan-ly/dat-san/{id}/thanh-toan {hinhThuc, ghiChu}
    API->>SV: ThanhToan(id, dto, nhanVienId)
    SV->>SV: Kiểm tra trạng thái ∈ {DaXacNhan, DaNhanSan}, chưa có hóa đơn
    SV->>DB: BEGIN TRANSACTION
    SV->>DB: INSERT HoaDon (SoTienThanhToan = TongTien − TienCoc)
    SV->>DB: DatSan.TrangThai = HoanThanh (ghi ThoiGianNhanSan nếu chưa có)
    SV->>DB: Cập nhật MaHoaDon, COMMIT
    API-->>FE: 201 hóa đơn
    FE-->>NV: Trang hóa đơn (nút In – window.print)
```

### 4.6. Hủy đơn (UC09) – sơ đồ hoạt động

```mermaid
flowchart TD
    A([Bấm Hủy đơn, nhập lý do]) --> B{Người hủy là?}
    B -->|Khách hàng| C{Đơn thuộc khách này?}
    C -->|Không| X1[403 Không có quyền]
    C -->|Có| D{Trạng thái ChoXacNhan<br/>hoặc DaXacNhan?}
    B -->|Nhân viên / Admin| D2{Trạng thái ChoXacNhan<br/>hoặc DaXacNhan?}
    D -->|Không| X2[400 Không thể hủy đơn ở trạng thái này]
    D -->|Có| E{Còn ≥ SoGioDuocHuy giờ<br/>trước khung đầu tiên?}
    E -->|Không| X3[400 Quá hạn hủy – hiển thị SĐT sân]
    E -->|Có| F
    D2 -->|Không| X2
    D2 -->|Có| F[TrangThai = DaHuy<br/>ConHieuLuc = NULL cho mọi chi tiết<br/>lưu NguoiHuyId, ThoiGianHuy, LyDoHuy]
    F --> G[Gửi email thông báo hủy]
    G --> H([200 – khung giờ được giải phóng])
```

### 4.7. Tác vụ nền tự hủy đơn quá hạn (UC20)

`TuHuyDonQuaHanService : BackgroundService` chạy **mỗi 5 phút**: tìm đơn `ChoXacNhan` có (NgayDa + GioBatDau của khung sớm nhất) ≤ thời điểm hiện tại → chuyển `DaHuy`, `ConHieuLuc = NULL`, `LyDoHuy = "Tự hủy do quá hạn xác nhận"`, gửi email. Ghi log số đơn đã hủy.

## 5. Thiết kế API

### 5.1. Quy ước chung

| Mục | Quy ước |
|---|---|
| Tiền tố | `/api/…`; tài nguyên quản trị dưới `/api/quan-ly/…` |
| Xác thực | Header `Authorization: Bearer {accessToken}`; refresh token qua cookie HttpOnly `refreshToken` (Path `/api/xac-thuc`, SameSite=Strict) |
| Định dạng | JSON camelCase; ngày `yyyy-MM-dd`, giờ `HH:mm`, thời điểm ISO-8601; tiền là số nguyên VNĐ; enum là chuỗi |
| Phân trang | Query `trang` (mặc định 1), `kichThuoc` (mặc định 10, tối đa 100) → `{ "duLieu": [...], "tongSo": 125, "trang": 1, "kichThuoc": 10 }` |
| Mã trạng thái | 200 OK · 201 Created · 204 No Content · 400 dữ liệu/quy tắc sai · 401 chưa đăng nhập · 403 sai quyền · 404 không tìm thấy · 409 xung đột (trùng lịch, trùng SĐT/email/tên) |
| Lỗi | ProblemDetails: `{ "status": 409, "title": "Khung giờ 17:30 vừa có người đặt", "errors": {...} }` |
| Tài liệu | Swagger tại `/swagger` (chỉ bật ở dev và bản demo) |

Quyền: **Công khai** = không cần đăng nhập · **KH** = KhachHang · **NV** = NhanVien hoặc Admin · **AD** = chỉ Admin · **ĐN** = mọi người đã đăng nhập.

### 5.2. Danh sách endpoint

**Xác thực & tài khoản cá nhân** – `XacThucController`, `TaiKhoanCuaToiController`
| Method | URL | Quyền | Mô tả | UC |
|---|---|---|---|---|
| POST | `/api/xac-thuc/dang-ky` | Công khai | Đăng ký (hoTen, email, soDienThoai, matKhau) → tạo NguoiDung + liên kết/tạo KhachHang theo SĐT | UC01 |
| POST | `/api/xac-thuc/dang-nhap` | Công khai | Trả accessToken + cookie refresh | UC02 |
| POST | `/api/xac-thuc/lam-moi-token` | Công khai (cookie) | Xoay vòng refresh token | UC02 |
| POST | `/api/xac-thuc/dang-xuat` | ĐN | Thu hồi refresh token, xóa cookie | UC02 |
| POST | `/api/xac-thuc/quen-mat-khau` | Công khai | Gửi email chứa link đặt lại (token Identity) | UC03 |
| POST | `/api/xac-thuc/dat-lai-mat-khau` | Công khai | email + token + mật khẩu mới | UC03 |
| GET | `/api/tai-khoan/toi` | ĐN | Hồ sơ cá nhân | UC04 |
| PUT | `/api/tai-khoan/toi` | ĐN | Cập nhật họ tên, SĐT | UC04 |
| PUT | `/api/tai-khoan/toi/mat-khau` | ĐN | Đổi mật khẩu | UC04 |

**Dữ liệu công khai** – `CongKhaiController`, `SanController`, `LichSanController`
| Method | URL | Quyền | Mô tả | UC |
|---|---|---|---|---|
| GET | `/api/cau-hinh/cong-khai` | Công khai | Tên cơ sở, địa chỉ, SĐT, giờ mở cửa, thông tin chuyển khoản, SoGioDuocHuy | UC05 |
| GET | `/api/loai-san` | Công khai | Danh sách loại sân | UC05 |
| GET | `/api/san?loaiSanId=` | Công khai | Sân đang hoạt động/bảo trì + ảnh đại diện | UC05 |
| GET | `/api/san/{id}` | Công khai | Chi tiết sân + danh sách ảnh | UC05 |
| GET | `/api/khung-gio` | Công khai | Khung giờ đang kích hoạt | UC06 |
| GET | `/api/lich-san?ngay=&loaiSanId=` | Công khai | Lưới sân × khung kèm trạng thái `Trong` / `DaDat` / `DaQua` / `BaoTri` (không lộ thông tin khách) | UC06 |

**Đặt sân của khách hàng** – `DatSanController`
| Method | URL | Quyền | Mô tả | UC |
|---|---|---|---|---|
| POST | `/api/dat-san` | KH | Tạo đơn online `{sanId, ngayDa, khungGioIds[], ghiChu}` | UC07 |
| GET | `/api/dat-san/cua-toi?trangThai=&trang=` | KH | Đơn của tôi (phân trang) | UC08 |
| GET | `/api/dat-san/cua-toi/{id}` | KH | Chi tiết đơn của tôi (+ hóa đơn nếu có) | UC08 |
| POST | `/api/dat-san/cua-toi/{id}/huy` | KH | Hủy đơn `{lyDo}` | UC09 |

**Nghiệp vụ nhân viên** – `QuanLyDatSanController`, `QuanLyKhachHangController`
| Method | URL | Quyền | Mô tả | UC |
|---|---|---|---|---|
| GET | `/api/quan-ly/lich-san?ngay=` | NV | Lưới sân × khung kèm **mã đơn, tên khách, trạng thái** từng ô | UC10, UC11 |
| GET | `/api/quan-ly/dat-san?ngay=&tuNgay=&denNgay=&trangThai=&tuKhoa=&trang=` | NV | Danh sách đơn; `tuKhoa` tìm theo mã đơn/SĐT/tên | UC10 |
| GET | `/api/quan-ly/dat-san/{id}` | NV | Chi tiết đơn + người xử lý + hóa đơn | UC10 |
| POST | `/api/quan-ly/dat-san` | NV | Đặt tại quầy `{hoTen, soDienThoai, sanId, ngayDa, khungGioIds[], tienCoc, ghiChu}` → `DaXacNhan` | UC11 |
| POST | `/api/quan-ly/dat-san/{id}/xac-nhan` | NV | `{tienCoc}` | UC10 |
| POST | `/api/quan-ly/dat-san/{id}/tu-choi` | NV | `{lyDo}` | UC10 |
| POST | `/api/quan-ly/dat-san/{id}/nhan-san` | NV | Check-in | UC12 |
| POST | `/api/quan-ly/dat-san/{id}/khong-den` | NV | Đánh dấu không đến (chỉ khi đã qua giờ bắt đầu) | UC12 |
| POST | `/api/quan-ly/dat-san/{id}/huy` | NV | `{lyDo}` | UC09 |
| POST | `/api/quan-ly/dat-san/{id}/thanh-toan` | NV | `{hinhThucThanhToan, ghiChu}` → tạo hóa đơn | UC13 |
| GET | `/api/quan-ly/hoa-don/{id}` | NV | Chi tiết hóa đơn (để in) | UC13 |
| GET | `/api/quan-ly/khach-hang?tuKhoa=&trang=` | NV | Danh sách/tra cứu khách theo SĐT, tên (gợi ý khi đặt tại quầy) | UC11 |
| GET | `/api/quan-ly/khach-hang/{id}` | NV | Thông tin khách + lịch sử đơn | UC11 |

**Quản trị danh mục** – Admin
| Method | URL | Quyền | Mô tả | UC |
|---|---|---|---|---|
| GET/POST | `/api/quan-ly/loai-san` | AD | Danh sách / thêm | UC14 |
| PUT/DELETE | `/api/quan-ly/loai-san/{id}` | AD | Sửa / xóa (chặn nếu còn sân) | UC14 |
| GET/POST | `/api/quan-ly/san` | AD | Danh sách (mọi trạng thái) / thêm | UC15 |
| GET/PUT/DELETE | `/api/quan-ly/san/{id}` | AD | Chi tiết / sửa / xóa (chặn nếu đã có đơn → gợi ý Ngừng hoạt động) | UC15 |
| POST | `/api/quan-ly/san/{id}/hinh-anh` | AD | Upload ảnh (multipart, nhiều file) | UC15 |
| PUT | `/api/quan-ly/san/{id}/hinh-anh/{anhId}/dai-dien` | AD | Đặt làm ảnh đại diện | UC15 |
| DELETE | `/api/quan-ly/san/{id}/hinh-anh/{anhId}` | AD | Xóa ảnh (xóa cả file) | UC15 |
| GET/POST | `/api/quan-ly/khung-gio` | AD | Danh sách (cả khung tắt) / thêm (chỉ nhập giờ bắt đầu, tự tính +90 phút) | UC16 |
| PUT/DELETE | `/api/quan-ly/khung-gio/{id}` | AD | Sửa / bật–tắt / xóa (chặn nếu đã có đơn) | UC16 |
| GET | `/api/quan-ly/tai-khoan?vaiTro=&tuKhoa=&trang=` | AD | Danh sách tài khoản | UC17 |
| POST | `/api/quan-ly/tai-khoan` | AD | Tạo tài khoản nhân viên/admin | UC17 |
| PUT | `/api/quan-ly/tai-khoan/{id}/vai-tro` | AD | Đổi vai trò | UC17 |
| POST | `/api/quan-ly/tai-khoan/{id}/khoa` · `/mo-khoa` | AD | Khóa / mở khóa (không tự khóa chính mình) | UC17 |
| GET/PUT | `/api/quan-ly/cau-hinh` | AD | Xem / cập nhật toàn bộ cấu hình | UC18 |

**Thống kê** – `ThongKeController`
| Method | URL | Quyền | Mô tả | UC |
|---|---|---|---|---|
| GET | `/api/quan-ly/thong-ke/hom-nay` | NV | Số đơn hôm nay theo trạng thái, đơn chờ xác nhận, doanh thu hôm nay (dashboard nhân viên) | UC10 |
| GET | `/api/quan-ly/thong-ke/tong-quan?tuNgay=&denNgay=` | AD | Tổng doanh thu, số đơn theo trạng thái, tỷ lệ lấp đầy, tỷ lệ hủy | UC19 |
| GET | `/api/quan-ly/thong-ke/doanh-thu-theo-ngay?tuNgay=&denNgay=` | AD | Chuỗi dữ liệu biểu đồ đường | UC19 |
| GET | `/api/quan-ly/thong-ke/theo-san?tuNgay=&denNgay=` | AD | Doanh thu, số khung, tỷ lệ lấp đầy từng sân | UC19 |
| GET | `/api/quan-ly/thong-ke/theo-khung-gio?tuNgay=&denNgay=` | AD | Số lượt đặt từng khung (khung đông khách) | UC19 |
| GET | `/api/quan-ly/thong-ke/xuat-excel?tuNgay=&denNgay=` | AD | File .xlsx: sheet Tổng quan, Theo ngày, Theo sân, Danh sách hóa đơn | UC19 |

**Công thức tỷ lệ lấp đầy** = số chi tiết đơn có `ConHieuLuc = 1` trong khoảng ÷ (số sân hoạt động × số khung kích hoạt × số ngày).

### 5.3. DTO chính (mẫu)

```jsonc
// POST /api/dat-san  – TaoDatSanRequest
{ "sanId": 2, "ngayDa": "2026-12-10", "khungGioIds": [9, 10], "ghiChu": "Đội áo xanh" }

// 201 – DatSanResponse
{
  "id": 125, "maDon": "DS2612060125",
  "san": { "id": 2, "tenSan": "Sân A2", "loaiSan": "Sân 5 người" },
  "ngayDa": "2026-12-10",
  "khungGio": [ { "id": 9, "gioBatDau": "17:30", "gioKetThuc": "19:00", "donGia": 300000 },
                { "id": 10, "gioBatDau": "19:00", "gioKetThuc": "20:30", "donGia": 300000 } ],
  "tongTien": 600000, "tienCoc": 0, "trangThai": "ChoXacNhan", "nguonDat": "Online",
  "khachHang": { "hoTen": "Nguyễn Văn A", "soDienThoai": "0901234567" },
  "ngayTao": "2026-12-06T20:15:00", "coTheHuy": true
}

// GET /api/lich-san?ngay=2026-12-10 – LichSanResponse
{
  "ngay": "2026-12-10",
  "khungGio": [ { "id": 1, "gioBatDau": "05:30", "gioKetThuc": "07:00" } ],
  "san": [ { "id": 2, "tenSan": "Sân A2", "giaThue": 300000,
             "o": [ { "khungGioId": 1, "trangThai": "DaQua" }, { "khungGioId": 9, "trangThai": "Trong" } ] } ]
}
```

## 6. Danh sách màn hình (React)

**Phần khách hàng** – `CustomerLayout`
| # | Màn hình | Route | Quyền | Nội dung chính | API |
|---|---|---|---|---|---|
| M01 | Trang chủ | `/` | Công khai | Giới thiệu cơ sở, sân nổi bật, nút “Đặt sân ngay”, liên hệ | cau-hinh/cong-khai, san |
| M02 | Danh sách sân | `/san` | Công khai | Thẻ sân (ảnh, loại, giá/khung), lọc theo loại | san, loai-san |
| M03 | Chi tiết sân | `/san/:id` | Công khai | Thư viện ảnh, mô tả, giá, nút xem lịch | san/{id} |
| M04 | Lịch trống & đặt sân | `/dat-san` | Công khai (đặt cần đăng nhập) | Chọn ngày, lọc loại sân, lưới sân × khung, chọn ô → khung tóm tắt + tổng tiền → xác nhận | lich-san, POST dat-san |
| M05 | Đặt thành công | `/dat-san/thanh-cong/:id` | KH | Mã đơn, thông tin, hướng dẫn chuyển khoản cọc (ảnh VietQR) | dat-san/cua-toi/{id} |
| M06 | Đơn của tôi | `/tai-khoan/don-dat` | KH | Tab theo trạng thái, phân trang | dat-san/cua-toi |
| M07 | Chi tiết đơn của tôi | `/tai-khoan/don-dat/:id` | KH | Thông tin đơn, hóa đơn, nút Hủy (nếu `coTheHuy`) | cua-toi/{id}, huy |
| M08 | Hồ sơ cá nhân | `/tai-khoan` | ĐN | Sửa họ tên/SĐT, đổi mật khẩu | tai-khoan/toi |
| M09 | Đăng nhập | `/dang-nhap` | Công khai | Form; sau đăng nhập về trang trước hoặc `/admin` nếu NV/AD | xac-thuc/dang-nhap |
| M10 | Đăng ký | `/dang-ky` | Công khai | Form | xac-thuc/dang-ky |
| M11 | Quên mật khẩu | `/quen-mat-khau` | Công khai | Nhập email | quen-mat-khau |
| M12 | Đặt lại mật khẩu | `/dat-lai-mat-khau?email=&token=` | Công khai | Nhập mật khẩu mới | dat-lai-mat-khau |
| M13 | Lỗi | `/403`, `*` | – | Không có quyền / Không tìm thấy | – |

**Phần quản trị** – `AdminLayout` (sidebar hiển thị mục theo vai trò)
| # | Màn hình | Route | Quyền | Nội dung chính | API |
|---|---|---|---|---|---|
| M20 | Bảng điều khiển | `/admin` | NV | Số liệu hôm nay, danh sách đơn chờ xác nhận, đơn sắp tới giờ | thong-ke/hom-nay, quan-ly/dat-san |
| M21 | Lịch sân | `/admin/lich-san` | NV | Lưới theo ngày, màu theo trạng thái; bấm ô trống → tạo đơn tại quầy; bấm ô đã đặt → chi tiết đơn | quan-ly/lich-san |
| M22 | Danh sách đơn | `/admin/dat-san` | NV | Lọc ngày/trạng thái, tìm kiếm, phân trang | quan-ly/dat-san |
| M23 | Chi tiết đơn | `/admin/dat-san/:id` | NV | Thông tin + nút thao tác theo trạng thái: Xác nhận (nhập cọc), Từ chối, Nhận sân, Không đến, Hủy, Thanh toán | các POST hành động |
| M24 | Đặt tại quầy | `/admin/dat-san/tao-moi` (hoặc modal từ M21) | NV | Gợi ý khách theo SĐT, chọn sân/ngày/khung, tiền cọc | quan-ly/khach-hang, POST quan-ly/dat-san |
| M25 | Hóa đơn (in) | `/admin/hoa-don/:id` | NV | Mẫu hóa đơn khổ A5/K80, nút In | quan-ly/hoa-don/{id} |
| M26 | Khách hàng | `/admin/khach-hang` (+ `/:id`) | NV | Danh sách, tìm kiếm, lịch sử đơn của khách | quan-ly/khach-hang |
| M27 | Loại sân | `/admin/loai-san` | AD | Bảng + modal thêm/sửa | quan-ly/loai-san |
| M28 | Sân | `/admin/san`, `/admin/san/:id` | AD | Bảng sân; form sân + quản lý ảnh (upload, đặt đại diện, xóa) | quan-ly/san |
| M29 | Khung giờ | `/admin/khung-gio` | AD | Bảng khung, bật/tắt, thêm (nhập giờ bắt đầu) | quan-ly/khung-gio |
| M30 | Tài khoản | `/admin/tai-khoan` | AD | Bảng tài khoản, lọc vai trò, tạo nhân viên, khóa/mở, đổi vai trò | quan-ly/tai-khoan |
| M31 | Cấu hình | `/admin/cau-hinh` | AD | Form nhóm: thông tin cơ sở, giờ mở cửa, quy định đặt/hủy, chuyển khoản, email | quan-ly/cau-hinh |
| M32 | Thống kê | `/admin/thong-ke` | AD | Chọn khoảng ngày; thẻ số liệu; biểu đồ doanh thu theo ngày, theo sân, khung giờ đông khách (Recharts); nút Xuất Excel | thong-ke/* |

> M26 (Khách hàng) là màn hình phát sinh từ quyết định D2 (có bảng KhachHang) – chỉ xem/tra cứu, không thêm chức năng mới vào phạm vi.

## 7. Thiết kế bảo mật

| Hạng mục | Thiết kế |
|---|---|
| Mật khẩu | Identity băm (PBKDF2); yêu cầu ≥ 8 ký tự, có chữ và số; khóa tạm 5 phút sau 5 lần sai |
| JWT | Ký HS256, khóa bí mật trong `.env` (`Jwt__Key`, ≥ 32 ký tự); access token 15 phút; claim `sub`, `email`, `hoTen`, `role` |
| Refresh token | Chuỗi ngẫu nhiên 64 byte, lưu hash SHA-256; cookie HttpOnly + SameSite=Strict (+ Secure ở prod); xoay vòng mỗi lần dùng; đăng xuất / khóa tài khoản → thu hồi toàn bộ |
| Phân quyền | `[Authorize(Roles = "Admin")]`, `[Authorize(Roles = "Admin,NhanVien")]`; khách chỉ truy cập đơn của mình (kiểm tra `KhachHang.NguoiDungId == userId` trong Service); React chặn route chỉ để trải nghiệm – **API mới là lớp bảo vệ thật** |
| Dữ liệu vào | Validate DTO (DataAnnotations) + quy tắc nghiệp vụ ở Service; EF Core truy vấn tham số hóa (chống SQL Injection); upload kiểm tra phần mở rộng, MIME, dung lượng, đổi tên file |
| XSS | React tự escape; không dùng `dangerouslySetInnerHTML` |
| CORS | Chỉ cho phép origin của frontend (cấu hình trong `.env`), `AllowCredentials` cho cookie |
| Bí mật | Chuỗi kết nối, khóa JWT, SMTP để trong `.env` (không commit), có `.env.example` |

## 8. Công việc giai đoạn 2 (checklist)

- [x] Chốt các quyết định thiết kế (mục 1)
- [x] Kiến trúc tổng thể, backend, frontend
- [x] ERD + mô tả bảng, chỉ mục chống trùng lịch, dữ liệu mẫu
- [x] Sơ đồ trạng thái, sequence (đăng nhập, đặt sân, xác nhận, thanh toán), activity (hủy đơn), tác vụ nền
- [x] Danh sách API endpoint + quy ước + DTO mẫu
- [x] Danh sách màn hình
- [x] Thiết kế bảo mật

*Hoãn sang GĐ 6:* vẽ lại sơ đồ chính thức (xuất ảnh từ Mermaid), viết Chương 3.2–3.4.

**Đầu ra chuyển sang GĐ 3:** cấu trúc thư mục backend/frontend, danh sách entity & cấu hình Fluent API (mục 3), seed data (3.3), cấu hình JWT/CORS (mục 7), quy ước API (5.1).
