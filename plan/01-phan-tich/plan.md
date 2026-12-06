# GIAI ĐOẠN 1 – PHÂN TÍCH YÊU CẦU

**Đề tài:** Xây dựng website quản lý sân bóng đá mini
**Kế hoạch tổng:** [../plan-tong-quan.md](../plan-tong-quan.md)
**Tương ứng báo cáo:** Chương 3.1 – Phân tích yêu cầu
**Ngày chốt phạm vi:** 06/12/2026

---

## 1. Các quyết định phạm vi đã chốt

| # | Vấn đề | Quyết định |
|---|---|---|
| Q1 | Quy mô | **Một cơ sở**, nhiều sân con (sân 5, sân 7) |
| Q2 | Thanh toán | **Ghi nhận thủ công** tại quầy (tiền mặt / chuyển khoản), hiển thị thông tin/QR chuyển khoản tĩnh. Không tích hợp cổng thanh toán |
| Q3 | Xử lý đơn online | **Nhân viên xác nhận**: đơn mới ở trạng thái *Chờ xác nhận*, vẫn giữ chỗ; quá giờ đá mà chưa duyệt thì tự hủy |
| Q4 | Khung giờ | **Cố định 90 phút/khung**, do Admin cấu hình, các khung không chồng nhau; mỗi đơn đặt 1 hoặc nhiều khung |
| Q5 | Bảng giá | **Giá cố định theo sân** (giá/1 khung 90 phút) |
| Q6 | Tiền cọc | **Cọc tùy chọn**: nhân viên ghi nhận tiền cọc khi xác nhận; hóa đơn trừ cọc khi thanh toán |
| Q7 | Hủy đơn của khách | Khách tự hủy nếu **còn ≥ X giờ** trước giờ đá (X cấu hình, mặc định 2 giờ); sau đó phải liên hệ sân |
| Q8 | Đặt tại quầy | **Có**: nhân viên tạo đơn cho khách gọi điện/khách không có tài khoản (nhập tên + SĐT), đơn xác nhận ngay |
| Q9 | Dịch vụ đi kèm | **Không làm** – hóa đơn chỉ gồm tiền sân |
| Q10 | Chức năng mở rộng | **Xuất Excel** báo cáo doanh thu + **gửi email** (xác nhận/hủy đơn) |
| Q11 | Quản trị thêm | **Cấu hình hệ thống** (thông tin sân, giờ mở cửa, số giờ được hủy, thông tin chuyển khoản, cấu hình email) |
| — | Loại bỏ | Đặt lịch định kỳ, mã giảm giá, đánh giá sân, tin tức, nhật ký hoạt động, nhiều cơ sở, cổng thanh toán online, dịch vụ/tồn kho |

## 2. Tác nhân (Actor)

| Mã | Tác nhân | Mô tả |
|---|---|---|
| A1 | Khách vãng lai | Người dùng chưa đăng nhập: xem thông tin sân, giá, lịch trống; đăng ký tài khoản |
| A2 | Khách hàng | Đã có tài khoản: đặt sân online, hủy đơn, xem lịch sử, quản lý hồ sơ |
| A3 | Nhân viên | Xử lý đơn: xác nhận/từ chối, đặt tại quầy, nhận sân, thu tiền, lập hóa đơn |
| A4 | Quản trị viên | Chủ sân: kế thừa quyền Nhân viên + quản lý danh mục, tài khoản, cấu hình, thống kê |
| A5 | Hệ thống (phụ) | Tác vụ nền: tự hủy đơn quá hạn, gửi email |

Quan hệ kế thừa: **Khách hàng** kế thừa Khách vãng lai (các chức năng xem); **Quản trị viên** kế thừa Nhân viên.

## 3. Yêu cầu chức năng

### 3.1. Chung / Tài khoản
| Mã | Chức năng | Actor |
|---|---|---|
| F01 | Đăng ký tài khoản (họ tên, email, SĐT, mật khẩu) | A1 |
| F02 | Đăng nhập / đăng xuất | A2, A3, A4 |
| F03 | Quên mật khẩu / đặt lại mật khẩu qua email | A2 |
| F04 | Xem & cập nhật hồ sơ, đổi mật khẩu | A2, A3, A4 |

### 3.2. Khách hàng
| Mã | Chức năng | Actor |
|---|---|---|
| F05 | Xem trang chủ, thông tin sân (thông tin cơ sở từ cấu hình) | A1, A2 |
| F06 | Xem danh sách sân, chi tiết sân (loại, hình ảnh, giá/khung) | A1, A2 |
| F07 | Xem lịch trống theo ngày (lưới Sân × Khung giờ) | A1, A2 |
| F08 | Đặt sân online: chọn ngày, sân, 1..n khung giờ → xem tổng tiền → xác nhận | A2 |
| F09 | Xem danh sách đơn của tôi (lọc theo trạng thái), chi tiết đơn | A2 |
| F10 | Hủy đơn (khi thỏa chính sách hủy) | A2 |

### 3.3. Nhân viên
| Mã | Chức năng | Actor |
|---|---|---|
| F11 | Xem lịch sân theo ngày (lưới trạng thái từng khung) | A3 |
| F12 | Danh sách đơn đặt (lọc theo ngày, trạng thái, tìm theo SĐT/mã đơn) | A3 |
| F13 | Xác nhận đơn (có thể ghi nhận tiền cọc) / từ chối đơn (kèm lý do) | A3 |
| F14 | Đặt sân tại quầy cho khách (tên + SĐT, có thể liên kết tài khoản theo SĐT) | A3 |
| F15 | Nhận sân (check-in) / đánh dấu khách không đến | A3 |
| F16 | Thanh toán & lập hóa đơn (tiền sân − cọc), chọn hình thức thanh toán, in hóa đơn | A3 |
| F17 | Hủy đơn thay khách (kèm lý do) | A3 |

### 3.4. Quản trị viên
| Mã | Chức năng | Actor |
|---|---|---|
| F18 | Quản lý loại sân (CRUD) | A4 |
| F19 | Quản lý sân (CRUD, giá thuê/khung, hình ảnh, trạng thái Hoạt động/Bảo trì) | A4 |
| F20 | Quản lý khung giờ (CRUD, 90 phút, không chồng nhau, bật/tắt) | A4 |
| F21 | Quản lý tài khoản (tạo nhân viên, khóa/mở khóa, gán vai trò) | A4 |
| F22 | Cấu hình hệ thống | A4 |
| F23 | Thống kê: doanh thu theo ngày/tháng/khoảng, theo sân; số đơn theo trạng thái; tỷ lệ lấp đầy; khung giờ đông khách (biểu đồ) | A4 |
| F24 | Xuất báo cáo doanh thu ra Excel | A4 |

### 3.5. Hệ thống
| Mã | Chức năng | Actor |
|---|---|---|
| F25 | Gửi email khi đơn được tạo / xác nhận / từ chối / hủy | A5 |
| F26 | Tự hủy đơn *Chờ xác nhận* khi đã qua giờ bắt đầu khung đầu tiên | A5 |

## 4. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu |
|---|---|---|
| NF01 | Bảo mật | Mật khẩu băm (Identity); xác thực JWT (access token ngắn hạn + refresh token cookie HttpOnly); phân quyền theo Role ở API (`[Authorize(Roles=…)]`) **và** chặn route ở React; CORS chỉ cho phép origin của frontend; chống SQL Injection (EF Core tham số hóa), XSS (React tự escape, không dùng `dangerouslySetInnerHTML`) |
| NF02 | Toàn vẹn | Không thể có 2 đơn hiệu lực cùng (Sân, Ngày, Khung giờ) – kiểm tra ở Service trong transaction **và** ràng buộc CSDL: unique index trên ChiTietDatSan (SanId, NgayDa, KhungGioId, ConHieuLuc), trong đó ConHieuLuc = NULL khi đơn bị hủy, vì MySQL không có filtered index; xử lý tranh chấp đồng thời |
| NF03 | Hiệu năng | API lịch trống theo ngày phản hồi < 1 giây; trang lịch trống hiển thị < 2 giây |
| NF04 | Giao diện | SPA React + Tailwind, responsive, dùng tốt trên điện thoại; tiếng Việt; định dạng tiền `#,### đ`, ngày `dd/MM/yyyy` |
| NF05 | Khả dụng | Thông báo lỗi/thành công rõ ràng (toast); validate ở client (Zod) **và** server (DTO validation); API trả lỗi thống nhất (ProblemDetails) |
| NF06 | Bảo trì | Backend Web API phân lớp Controller – Service – Data, DI, DTO; API có tài liệu Swagger; cấu hình qua `appsettings.json` / biến môi trường; CSDL bằng EF Core Migrations |
| NF07 | Triển khai | Toàn bộ hệ thống (MySQL + API + Web) chạy bằng Docker Compose trên Docker Desktop (WSL2) cho cả môi trường phát triển và demo; README hướng dẫn cài đặt, tài khoản demo |

## 5. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR01 | Mỗi khung giờ dài đúng 90 phút, nằm trong giờ mở cửa, không chồng lấn khung khác |
| BR02 | Chỉ đặt được sân ở trạng thái *Hoạt động*, khung giờ đang bật, thời điểm bắt đầu > hiện tại |
| BR03 | Đặt trước tối đa N ngày (cấu hình, mặc định 14 ngày) |
| BR04 | Một (Sân, Ngày, Khung) chỉ thuộc tối đa 1 đơn có trạng thái *Chờ xác nhận / Đã xác nhận / Đã nhận sân / Hoàn thành* |
| BR05 | Tiền sân = Σ (giá thuê sân tại thời điểm đặt) trên các khung đã chọn; đơn giá được lưu vào chi tiết đơn (không bị ảnh hưởng khi đổi giá sau này) |
| BR06 | Tiền cọc ≤ tổng tiền; khi thanh toán: Còn phải trả = Tổng tiền − Tiền cọc |
| BR07 | Khách tự hủy khi trạng thái là *Chờ xác nhận* hoặc *Đã xác nhận* **và** còn ≥ X giờ (mặc định 2) trước giờ đá. Cọc khi hủy: xử lý ngoài hệ thống, nhân viên ghi chú |
| BR08 | Đơn tại quầy được tạo ở trạng thái *Đã xác nhận* |
| BR09 | Đơn *Chờ xác nhận* tự chuyển *Đã hủy* khi quá giờ bắt đầu (F26) |
| BR10 | Không xóa cứng sân/khung giờ đã phát sinh đơn – chỉ ngừng hoạt động |
| BR11 | Tài khoản bị khóa không đăng nhập được; khách hàng không truy cập khu vực quản trị |

### Vòng đời đơn đặt sân

```
                 (khách đặt online)            (đặt tại quầy)
                        │                            │
                        ▼                            │
               ┌─────────────────┐                   │
               │  Chờ xác nhận   │──từ chối/hủy/quá hạn──► Đã hủy
               └────────┬────────┘                   │
                        │ nhân viên xác nhận (+cọc)  │
                        ▼                            ▼
               ┌─────────────────┐
               │  Đã xác nhận    │──hủy (khách ≥ X giờ / nhân viên)──► Đã hủy
               └────────┬────────┘──quá giờ, khách không đến──► Không đến
                        │ check-in
                        ▼
               ┌─────────────────┐
               │  Đã nhận sân    │
               └────────┬────────┘
                        │ thanh toán, lập hóa đơn
                        ▼
                   Hoàn thành
```

## 6. Danh sách Use Case

| Mã UC | Tên Use Case | Actor | Chức năng |
|---|---|---|---|
| UC01 | Đăng ký | A1 | F01 |
| UC02 | Đăng nhập | A2, A3, A4 | F02 |
| UC03 | Quên mật khẩu | A2 | F03 |
| UC04 | Quản lý hồ sơ cá nhân | A2, A3, A4 | F04 |
| UC05 | Xem thông tin sân | A1, A2 | F05, F06 |
| UC06 | Xem lịch trống | A1, A2 | F07 |
| **UC07** | **Đặt sân online** | A2 | F08 (+F25) |
| UC08 | Xem lịch sử đặt sân | A2 | F09 |
| **UC09** | **Hủy đặt sân** | A2, A3 | F10, F17 |
| **UC10** | **Xác nhận / từ chối đơn** | A3 | F11, F12, F13 |
| **UC11** | **Đặt sân tại quầy** | A3 | F14 |
| UC12 | Nhận sân (check-in) | A3 | F15 |
| **UC13** | **Thanh toán & lập hóa đơn** | A3 | F16 |
| UC14 | Quản lý loại sân | A4 | F18 |
| UC15 | Quản lý sân | A4 | F19 |
| UC16 | Quản lý khung giờ | A4 | F20 |
| UC17 | Quản lý tài khoản | A4 | F21 |
| UC18 | Cấu hình hệ thống | A4 | F22 |
| **UC19** | **Thống kê doanh thu & xuất Excel** | A4 | F23, F24 |
| UC20 | Tự hủy đơn quá hạn | A5 | F26 |

*In đậm = use case chính, cần đặc tả chi tiết (mục 8).*
Quan hệ: UC07, UC08, UC09… `<<include>>` UC02 (yêu cầu đăng nhập); UC07 `<<include>>` UC06; UC13 `<<extend>>` In hóa đơn; UC19 `<<extend>>` Xuất Excel.

## 7. Sơ đồ Use Case tổng quát (PlantUML – bản nháp)

```plantuml
@startuml
left to right direction
actor "Khách vãng lai" as Guest
actor "Khách hàng" as Customer
actor "Nhân viên" as Staff
actor "Quản trị viên" as Admin
actor "Hệ thống" as Sys
Customer -|> Guest
Admin -|> Staff

rectangle "Website quản lý sân bóng đá mini" {
  usecase "Đăng ký" as UC01
  usecase "Đăng nhập" as UC02
  usecase "Quên mật khẩu" as UC03
  usecase "Quản lý hồ sơ" as UC04
  usecase "Xem thông tin sân" as UC05
  usecase "Xem lịch trống" as UC06
  usecase "Đặt sân online" as UC07
  usecase "Xem lịch sử đặt sân" as UC08
  usecase "Hủy đặt sân" as UC09
  usecase "Xác nhận / từ chối đơn" as UC10
  usecase "Đặt sân tại quầy" as UC11
  usecase "Nhận sân" as UC12
  usecase "Thanh toán & lập hóa đơn" as UC13
  usecase "Quản lý loại sân" as UC14
  usecase "Quản lý sân" as UC15
  usecase "Quản lý khung giờ" as UC16
  usecase "Quản lý tài khoản" as UC17
  usecase "Cấu hình hệ thống" as UC18
  usecase "Thống kê doanh thu" as UC19
  usecase "Xuất Excel" as UC19b
  usecase "Tự hủy đơn quá hạn" as UC20
}

Guest --> UC01
Guest --> UC05
Guest --> UC06
Customer --> UC02
Customer --> UC03
Customer --> UC04
Customer --> UC07
Customer --> UC08
Customer --> UC09
Staff --> UC02
Staff --> UC09
Staff --> UC10
Staff --> UC11
Staff --> UC12
Staff --> UC13
Admin --> UC14
Admin --> UC15
Admin --> UC16
Admin --> UC17
Admin --> UC18
Admin --> UC19
Sys --> UC20

UC07 ..> UC06 : <<include>>
UC19b ..> UC19 : <<extend>>
@enduml
```

## 8. Đặc tả các Use Case chính

### UC07 – Đặt sân online
| Mục | Nội dung |
|---|---|
| Actor | Khách hàng |
| Tiền điều kiện | Đã đăng nhập, tài khoản không bị khóa |
| Hậu điều kiện | Tạo đơn trạng thái *Chờ xác nhận*; các khung giờ được giữ chỗ; gửi email thông báo |
| Luồng chính | 1. Khách chọn ngày trên trang lịch trống. 2. Hệ thống hiển thị lưới Sân × Khung giờ (trống / đã đặt / đã qua). 3. Khách chọn sân và 1..n khung trống. 4. Hệ thống hiển thị tóm tắt: sân, ngày, khung, đơn giá, tổng tiền, thông tin chuyển khoản. 5. Khách nhập ghi chú (tùy chọn) và bấm *Xác nhận đặt*. 6. Hệ thống kiểm tra lại BR02–BR04 trong transaction, lưu đơn + chi tiết. 7. Hiển thị mã đơn, gửi email. |
| Luồng thay thế | 3a. Chưa đăng nhập → chuyển đến trang đăng nhập, quay lại sau khi đăng nhập. |
| Ngoại lệ | 6a. Khung vừa bị người khác đặt → báo lỗi, tải lại lịch. 6b. Ngày vượt quá N ngày / khung đã qua → báo lỗi. |

### UC09 – Hủy đặt sân
| Mục | Nội dung |
|---|---|
| Actor | Khách hàng, Nhân viên |
| Tiền điều kiện | Đơn ở trạng thái *Chờ xác nhận* hoặc *Đã xác nhận* |
| Hậu điều kiện | Đơn chuyển *Đã hủy*, giải phóng khung giờ, lưu lý do & người hủy, gửi email |
| Luồng chính | 1. Mở chi tiết đơn, bấm *Hủy*. 2. Nhập lý do. 3. Hệ thống kiểm tra quyền & BR07. 4. Cập nhật trạng thái, gửi email. |
| Ngoại lệ | 3a. Khách hủy khi còn < X giờ → từ chối, hiển thị SĐT liên hệ sân. 3b. Đơn đã nhận sân/hoàn thành → không cho hủy. |

### UC10 – Xác nhận / từ chối đơn
| Mục | Nội dung |
|---|---|
| Actor | Nhân viên |
| Tiền điều kiện | Đăng nhập vai trò Nhân viên/Admin; đơn ở *Chờ xác nhận* |
| Hậu điều kiện | Đơn chuyển *Đã xác nhận* (có/không cọc) hoặc *Đã hủy* (từ chối); gửi email |
| Luồng chính | 1. Mở danh sách đơn *Chờ xác nhận*. 2. Xem chi tiết (khách, SĐT, sân, khung). 3. Nhập tiền cọc (tùy chọn, BR06) và bấm *Xác nhận*. 4. Hệ thống lưu, gửi email xác nhận. |
| Luồng thay thế | 3a. Bấm *Từ chối*, nhập lý do → đơn *Đã hủy*, gửi email. |
| Ngoại lệ | 3b. Đơn đã quá giờ / đã bị hủy → báo lỗi. |

### UC11 – Đặt sân tại quầy
| Mục | Nội dung |
|---|---|
| Actor | Nhân viên |
| Tiền điều kiện | Đăng nhập vai trò Nhân viên/Admin |
| Hậu điều kiện | Tạo đơn *Đã xác nhận*, gắn tên + SĐT khách (liên kết tài khoản nếu SĐT trùng) |
| Luồng chính | 1. Mở lịch sân theo ngày, chọn khung trống. 2. Nhập tên, SĐT khách, tiền cọc (tùy chọn). 3. Hệ thống tìm tài khoản theo SĐT để liên kết. 4. Kiểm tra BR02–BR04, lưu đơn. |
| Ngoại lệ | 4a. Trùng lịch → báo lỗi. 2a. SĐT sai định dạng → báo lỗi validate. |

### UC13 – Thanh toán & lập hóa đơn
| Mục | Nội dung |
|---|---|
| Actor | Nhân viên |
| Tiền điều kiện | Đơn ở *Đã nhận sân* (hoặc *Đã xác nhận* – check-in và thanh toán cùng lúc) |
| Hậu điều kiện | Tạo hóa đơn, đơn chuyển *Hoàn thành*, ghi nhận doanh thu |
| Luồng chính | 1. Mở đơn, bấm *Thanh toán*. 2. Hệ thống hiển thị: tổng tiền sân, tiền cọc, còn phải trả. 3. Nhân viên chọn hình thức (tiền mặt/chuyển khoản), nhập ghi chú. 4. Xác nhận → lưu hóa đơn (người lập, thời gian). 5. Hiển thị hóa đơn, cho phép in. |
| Ngoại lệ | 4a. Đơn đã có hóa đơn → không cho lập lại. |

### UC19 – Thống kê doanh thu & xuất Excel
| Mục | Nội dung |
|---|---|
| Actor | Quản trị viên |
| Tiền điều kiện | Đăng nhập vai trò Admin |
| Hậu điều kiện | Hiển thị số liệu/biểu đồ; tải file .xlsx (nếu chọn) |
| Luồng chính | 1. Chọn khoảng thời gian (mặc định tháng hiện tại). 2. Hệ thống tính: tổng doanh thu (theo hóa đơn), số đơn theo trạng thái, doanh thu theo sân, theo ngày, tỷ lệ lấp đầy = số khung đã đặt / tổng khung khả dụng, top khung giờ. 3. Hiển thị thẻ số liệu + biểu đồ Chart.js. 4. (Extend) Bấm *Xuất Excel* → tải file. |
| Ngoại lệ | 1a. Ngày bắt đầu > ngày kết thúc → báo lỗi. |

## 9. Dữ liệu sơ bộ rút ra (đầu vào cho GĐ2 – Thiết kế CSDL)

`ApplicationUser` (Identity + HoTen, SoDienThoai, TrangThai) · `LoaiSan` · `San` (GiaThue, HinhAnh, TrangThai) · `KhungGio` (GioBatDau, GioKetThuc, KichHoat) · `DatSan` (MaDon, KhachHangId?, TenKhach, SoDienThoai, NgayDa, TongTien, TienCoc, TrangThai, NguonDat, LyDoHuy, NguoiXuLy…) · `ChiTietDatSan` (DatSanId, SanId, KhungGioId, NgayDa, DonGia, ConHieuLuc) · `HoaDon` (DatSanId, TongTien, TienCoc, ThanhToan, HinhThuc, NhanVienId, NgayLap) · `CauHinh` (khóa–giá trị).

> **Đã được thay thế bởi thiết kế chính thức ở [../02-thiet-ke/plan.md](../02-thiet-ke/plan.md) mục 3** (thêm KhachHang, HinhAnhSan, RefreshToken; thông tin khách chuyển từ DatSan sang KhachHang).
> So với kế hoạch tổng: bỏ `BangGia`, `DichVu`, `ChiTietHoaDon`, `ThanhToan` (gộp vào `HoaDon`), `KhuyenMai`, `DanhGia`; thêm `CauHinh`.

## 10. Công việc giai đoạn 1 (checklist)

- [x] Chốt phạm vi chức năng (mục 1)
- [x] Xác định actor, yêu cầu chức năng / phi chức năng, quy tắc nghiệp vụ
- [x] Danh sách use case + bản nháp sơ đồ Use Case
- [x] Đặc tả 6 use case chính

*Hoãn sang GĐ 6 (sau khi sản phẩm chốt, theo nguyên tắc "sản phẩm trước – tài liệu sau"):*
- Vẽ sơ đồ Use Case tổng quát chính thức (draw.io/PlantUML) và các sơ đồ phân rã theo actor
- Chuyển nội dung thành văn bản Chương 3.1 của báo cáo (cập nhật theo sản phẩm thực tế)

**Đầu ra chuyển sang GĐ 2:** danh sách thực thể (mục 9), quy tắc BR01–BR11, vòng đời đơn (→ state diagram), UC07/UC10/UC13 (→ sequence/activity diagram).
