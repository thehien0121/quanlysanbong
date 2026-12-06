# GIAI ĐOẠN 6 – BÁO CÁO ĐỒ ÁN (KẾ HOẠCH)

**Đề tài:** Xây dựng website quản lý sân bóng đá mini
**Sinh viên:** Lê Trần Thế Hiển · MSSV 170124592 · Lớp DT24TTC5
**GVHD:** TS. Nguyễn Nhứt Lam
**Kế hoạch tổng:** [../plan-tong-quan.md](../plan-tong-quan.md)
**Căn cứ:** [Huong_dan_do_an_asp_net_28.10.2026.pdf](../00-docs/Huong_dan_do_an_asp_net_28.10.2026.pdf) · [QUY_DINH_CHUNG_ASP.net.pdf](../00-docs/QUY_DINH_CHUNG_ASP.net.pdf) · [220064_MauBaoCao.doc](../00-docs/220064_MauBaoCao_v3.0/220064_MauBaoCao.doc) · [220064_MauBia.doc](../00-docs/220064_MauBaoCao_v3.0/220064_MauBia.doc)
**Ngày lập:** 06/12/2026

> Kế hoạch này **thay thế mục 8 của plan tổng quan** (cấu trúc báo cáo). Cấu trúc thư mục repo ở mục 6 của plan tổng quan cũng được thay bằng mục 7 dưới đây.

---

## 1. Các quyết định đã chốt

| # | Vấn đề | Quyết định |
|---|---|---|
| R1 | Cấu trúc báo cáo | **Kết hợp**: hình thức và các trang đầu theo file mẫu `.doc` + QUY_DINH_CHUNG (bìa phụ, nhận xét TVHĐ, tóm tắt); **Chương 1–5 theo file hướng dẫn 28.10.2026** (bản mới nhất của GV). Các mục của phần MỞ ĐẦU trong file mẫu (lý do, mục tiêu, đối tượng – phạm vi, phương pháp) đưa vào Chương 1 |
| R2 | Chuẩn trích dẫn | **IEEE**, đánh số [1], [2]… xếp theo thứ tự từ điển (QUY_DINH_CHUNG). Quản lý bằng Zotero (khuyến khích) hoặc Word *References → Style: IEEE* |
| R3 | Công cụ | **Viết thẳng trên Word**: mở file mẫu `.doc` → lưu thành `.docx` → viết. Xuất PDF từ Word |
| R4 | Độ dài | Nội dung chính **30–50 trang A4** (không tính trang bìa, lời cảm ơn, mục lục, tài liệu tham khảo, phụ lục). Mục tiêu **≈ 45 trang**; danh sách API, test case đầy đủ, mô tả bảng phụ đưa vào **Phụ lục** |
| R5 | Khảo sát | Khảo sát trực tiếp ngày 20/10/2026 tại một sân (ẩn danh), phỏng vấn nhân viên quầy: 5 sân (3 sân 5, 2 sân 7), 08:00–23:00, giá theo loại sân 300.000–500.000 đ, đặt qua điện thoại + ghi Excel/Google Sheets. Chi tiết: [noi-dung-nhap.md](noi-dung-nhap.md) mục 1 |
| R6 | Timeline | Đồ án trình bày theo tiến trình **18/10/2026 → 06/12/2026 (7 tuần)** (mục 5) |
| R7 | GitHub | Thực hiện các yêu cầu trong QUY_DINH_CHUNG mục 4: đổi tên repo, mời GV, thêm `progress-report/` và `thesis/` (mục 7) |
| R8 | Phân công viết | **Claude** chuẩn bị dàn ý, bảng biểu, sơ đồ, đoạn code minh họa, kiểm tra định dạng; theo yêu cầu của sinh viên, Claude **soạn nháp** lý do chọn đề tài, phương pháp, lời cam đoan, lời cảm ơn, đánh giá, kết luận ([noi-dung-nhap.md](noi-dung-nhap.md)). **Sinh viên** đọc lại, sửa theo cách diễn đạt riêng, tự viết phần còn lại và khai báo đầy đủ ở Phụ lục F (quy định: không dùng AI viết toàn bộ báo cáo) |

## 2. Quy định hình thức (cài đặt một lần trong Word)

| Hạng mục | Quy định | Cách làm trong Word |
|---|---|---|
| Khổ giấy, lề | A4; trên 2 cm, dưới 2 cm, **trái 3 cm**, phải 2 cm | Layout → Margins → Custom |
| Chữ | Times New Roman 13pt, Unicode | Sửa style **Normal** (không định dạng tay từng đoạn) |
| Đoạn | Giãn dòng 1.5 lines; Before/After 6pt; canh đều 2 bên | Style Normal → Paragraph |
| Số trang | Góc **phải dưới**. Phần đầu đánh số La Mã thường (i, ii…) *(đề xuất)*, từ Chương 1 đánh 1, 2, 3… | Section Break (Next Page) trước Chương 1, bỏ *Link to Previous* |
| Đánh số mục | Số Ả-rập: `CHƯƠNG 3` → `3.1.` → `3.1.1.` (không dùng số La Mã) | Multilevel List gắn vào Heading 1/2/3 |
| Hình, bảng | Đánh số theo chương: *Hình 3.1*, *Bảng 3.1*; chú thích hình **dưới** hình, chú thích bảng **trên** bảng | Insert Caption → Numbering → *Include chapter number* |
| Mục lục, danh mục | Tạo tự động | References → Table of Contents / Insert Table of Figures (hình và bảng riêng) |
| Từ viết tắt | Bảng xếp theo **thứ tự bảng chữ cái**; không lạm dụng viết tắt | Bảng 2 cột |
| Đoạn code | Consolas/Courier New 10–11pt, giãn dòng 1.0, khung viền nhạt, đặt tên *Hình 4.x* hoặc *Đoạn mã 4.x* *(đề xuất)*; mỗi đoạn ≤ 25 dòng | Tạo style riêng `Code` |
| Ảnh chụp giao diện | Chụp rõ, **thấy thanh địa chỉ** (theo file mẫu), cửa sổ trình duyệt cố định 1440×900 cho đồng đều | – |

## 3. Cấu trúc báo cáo chi tiết

Cột **Nguồn** chỉ ra nội dung lấy từ đâu. Cột **Trạng thái**: ✅ đã đủ nguyên liệu · ⏳ chờ sản phẩm (GĐ 4–5) · ✍ sinh viên cần cung cấp hoặc tự viết.

### 3.1. Phần đầu (không tính vào 30–50 trang)

| Thành phần | Nội dung | Trạng thái |
|---|---|---|
| Bìa chính | Theo `220064_MauBia.doc`: ĐẠI HỌC TRÀ VINH – TRƯỜNG KỸ THUẬT VÀ CÔNG NGHỆ; ĐỒ ÁN HỌC PHẦN: CHUYÊN ĐỀ ASP.NET; **XÂY DỰNG WEBSITE QUẢN LÝ SÂN BÓNG ĐÁ MINI**; GVHD: TS. Nguyễn Nhứt Lam; SV: Lê Trần Thế Hiển – 170124592 – DT24TTC5; *Vĩnh Long, tháng 12 năm 2026* | ✅ |
| Bìa phụ | Giống bìa chính (QUY_DINH_CHUNG yêu cầu) | ✅ |
| Nhận xét của GVHD | Trang mẫu để trống | ✅ |
| Nhận xét của Thành viên hội đồng | Trang mẫu để trống | ✅ |
| Lời cam đoan | Tự thực hiện; nội dung tham khảo đều được trích dẫn; có dùng AI hỗ trợ và đã khai báo ở Phụ lục | ✅ nháp (SV ký) |
| Lời cảm ơn | TS. Nguyễn Nhứt Lam; quý Thầy Cô Trường Kỹ thuật và Công nghệ | ✅ nháp |
| Mục lục | Tự động | – |
| Danh mục hình ảnh · Danh mục bảng biểu | Tự động | – |
| Danh mục từ viết tắt | API, CSDL, DI, DTO, EF, ERD, HTTP, JSON, JWT, ORM, REST, SPA, SQL, UC, UI, XSS… (xếp A→Z) | ✅ |
| Tóm tắt đồ án | ½–1 trang: vấn đề (quản lý đặt sân thủ công), cách tiếp cận (Web API + SPA, Docker), giải pháp chính (đặt online, chống trùng lịch, xử lý đơn, hóa đơn, thống kê), kết quả | ⏳ viết cuối cùng |

### 3.2. Nội dung chính (≈ 45 trang)

#### CHƯƠNG 1. GIỚI THIỆU TỔNG QUAN *(≈ 5 trang)*

| Mục | Nội dung | Nguồn | Trạng thái |
|---|---|---|---|
| 1.1. Lý do chọn đề tài | Thực trạng tại sân đã khảo sát (đặt qua điện thoại, ghi Excel/Google Sheets, khó kiểm soát lịch, khó nắm tổng quan); nhu cầu xem lịch trống và đặt online | Khảo sát | ✅ nháp |
| 1.2. Mục tiêu của đồ án | Mục tiêu nghiệp vụ (khách đặt online, nhân viên xử lý đơn và thu tiền, chủ sân quản lý và thống kê) và mục tiêu học tập (áp dụng ASP.NET Core) | `plan-tong-quan` mục 1 | ✅ |
| 1.3. Đối tượng và phạm vi | Đối tượng: quy trình đặt và quản lý sân bóng mini, công nghệ ASP.NET Core. Phạm vi: 1 cơ sở, nhiều sân; khung 90 phút; giá theo sân; thanh toán ghi nhận thủ công. **Ngoài phạm vi**: cổng thanh toán, đặt định kỳ, dịch vụ đi kèm, khuyến mãi, đánh giá, nhiều cơ sở | `01-phan-tich` mục 1 (Q1–Q11) | ✅ |
| 1.4. Phương pháp nghiên cứu | Nghiên cứu tài liệu; **khảo sát, phỏng vấn trực tiếp nhân viên quầy**; phân tích – thiết kế theo UML; thực nghiệm, kiểm thử theo test case | Khảo sát + plan | ✅ nháp |
| 1.5. Tóm tắt công nghệ sử dụng | Bảng công nghệ: ASP.NET Core Web API (.NET 9), EF Core 9 + Pomelo, MySQL 8.4, Identity + JWT, React 19 + TypeScript + Vite + Tailwind, Docker Compose | README, `plan-tong-quan` mục 2 | ✅ |
| 1.6. Kế hoạch thực hiện | Bảng tiến độ 7 tuần (mục 5 của file này) | Mục 5 | ✅ |
| 1.7. Bố cục báo cáo | Mỗi chương 1–2 câu | – | ✅ |

#### CHƯƠNG 2. CƠ SỞ LÝ THUYẾT *(≈ 7 trang)*

Chỉ trình bày **lý thuyết thực sự dùng**. Mỗi mục: khái niệm → vai trò trong đồ án → trích dẫn tài liệu.

| Mục | Nội dung | Ghi chú |
|---|---|---|
| 2.1. Khái quát về ASP.NET Core | Phiên bản (.NET 9), đa nền tảng, mã nguồn mở, hiệu năng cao; kiến trúc: Kestrel, **middleware pipeline**, cấu hình, hosting | 1 hình pipeline middleware |
| 2.2. Các mô hình lập trình | So sánh ngắn MVC, Razor Pages, Blazor, Web API/Minimal API, Web Forms (1 bảng) → **lý do chọn Web API kiểu Controller + SPA React**: tách frontend và backend, API dùng lại được, phân quyền tập trung | Bắt buộc có vì hướng dẫn liệt kê các mô hình này |
| 2.3. Kiến trúc REST và SPA | Nguyên tắc REST (tài nguyên, phương thức HTTP, mã trạng thái, JSON); SPA: React, TypeScript, Vite, Tailwind CSS (ngắn gọn) | |
| 2.4. Cơ sở dữ liệu và ORM | MySQL 8; EF Core: Code First, Migrations, Fluent API, transaction; LINQ; provider Pomelo. **Giải thích lý do dùng MySQL thay cho SQL Server** (hướng dẫn nêu SQL Server): mã nguồn mở, image Docker nhẹ, EF Core hỗ trợ đầy đủ | |
| 2.5. Dependency Injection | IoC container trong ASP.NET Core, vòng đời Singleton/Scoped/Transient; ví dụ đăng ký Service | |
| 2.6. Xác thực và phân quyền | ASP.NET Core Identity (băm mật khẩu, khóa tài khoản, vai trò); **JWT** (cấu trúc header.payload.signature, ký HS256); refresh token xoay vòng qua cookie HttpOnly; `[Authorize(Roles)]` | 1 hình cấu trúc JWT |
| 2.7. Docker và Docker Compose | Container, image, volume; compose nhiều dịch vụ | Phục vụ mục 4.7 |

#### CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG *(≈ 15 trang, chương quan trọng nhất)*

| Mục | Nội dung | Nguồn | Trạng thái |
|---|---|---|---|
| 3.1. Khảo sát và mô tả bài toán | Thông tin sân đã khảo sát; **quy trình nghiệp vụ hiện tại** (1 sơ đồ hoạt động); bảng vấn đề → yêu cầu | Khảo sát | ✅ nháp + ⏳ ảnh |
| 3.2.1. Tác nhân | Bảng 5 tác nhân A1–A5, quan hệ kế thừa | `01-phan-tich` mục 2 | ✅ |
| 3.2.2. Yêu cầu chức năng | Bảng F01–F26 gom theo nhóm (chung, khách, nhân viên, quản trị, hệ thống) | `01-phan-tich` mục 3 | ✅ |
| 3.2.3. Yêu cầu phi chức năng | NF01–NF07 | `01-phan-tich` mục 4 | ✅ |
| 3.2.4. Quy tắc nghiệp vụ | BR01–BR15 | `01-phan-tich` mục 5 + `04-cai-dat-chuc-nang/plan.md` mục 1.1 | ✅ |
| 3.2.5. Sơ đồ Use Case | Sơ đồ tổng quát + 3 sơ đồ phân rã (khách hàng, nhân viên, quản trị viên) | `01-phan-tich` mục 6–7 | ✅ vẽ lại |
| 3.2.6. Đặc tả use case chính | Trong chương: **UC07 Đặt sân online, UC10 Xác nhận/từ chối, UC13 Thanh toán**. UC09, UC11, UC19 → Phụ lục D | `01-phan-tich` mục 8 | ✅ |
| 3.3.1. Sơ đồ ERD | Ảnh chụp **EER Diagram từ MySQL Workbench** (Database → Reverse Engineer từ CSDL thật; file mẫu yêu cầu chụp đầy đủ Diagram) | CSDL sau GĐ 4 | ⏳ |
| 3.3.2. Lược đồ quan hệ | Dạng `DatSan(Id, MaDon, KhachHangId, …)`, gạch chân khóa chính, in nghiêng khóa ngoại | `02-thiet-ke` mục 3.2 | ✅ |
| 3.3.3. Mô tả bảng | Trong chương: **DatSan, ChiTietDatSan, HoaDon, San, KhungGio, KhachHang** (cột, kiểu, khóa, ràng buộc). Bảng Identity, RefreshToken, LoaiSan, HinhAnhSan, CauHinh → Phụ lục B. **Nhấn mạnh chỉ mục chống trùng** `UNIQUE (SanId, NgayDa, KhungGioId, ConHieuLuc)` | `02-thiet-ke` mục 3.2 | ✅ (cập nhật theo migration cuối) |
| 3.4.1. Sơ đồ trạng thái đơn đặt sân | 6 trạng thái và các chuyển đổi | `02-thiet-ke` mục 4.1 | ✅ |
| 3.4.2. Sơ đồ tuần tự | Đăng nhập + làm mới token; đặt sân online; xác nhận đơn; thanh toán | `02-thiet-ke` mục 4.2–4.5 | ✅ |
| 3.4.3. Sơ đồ hoạt động | Hủy đơn; tự hủy đơn quá hạn | `02-thiet-ke` mục 4.6–4.7 | ✅ |
| 3.5.1. Kiến trúc tổng thể | Client – Server: React SPA ↔ REST API ↔ MySQL trong Docker Compose | `02-thiet-ke` mục 2 | ✅ |
| 3.5.2. Kiến trúc phân lớp backend | Controller → Service → DbContext; middleware lỗi; tác vụ nền | `02-thiet-ke` mục 2.1 | ✅ |
| 3.5.3. Thiết kế API | Quy ước (route, JSON, mã lỗi, ProblemDetails) + **bảng tóm tắt theo nhóm** (≈ 10 dòng). Danh sách đầy đủ ≈ 52 endpoint → Phụ lục A | `02-thiet-ke` mục 5 | ✅ |
| 3.5.4. Wireframe màn hình chính | 6 wireframe đen trắng: M01 Trang chủ, **M04 Lịch trống & đặt sân**, M06 Đơn của tôi, **M21 Lịch sân (NV)**, **M23 Chi tiết đơn (NV)**, M32 Thống kê. Danh sách 32 màn hình → bảng ngắn | `02-thiet-ke` mục 6 | ⏳ cần vẽ (thiết kế D8 chưa có wireframe) |

#### CHƯƠNG 4. CÀI ĐẶT VÀ TRIỂN KHAI *(≈ 12 trang)*

| Mục | Nội dung | Nguồn | Trạng thái |
|---|---|---|---|
| 4.1. Môi trường phát triển | Bảng: Windows 11, Docker Desktop (WSL2), .NET SDK 9, Node.js 22, MySQL 8.4, VS Code, HeidiSQL/Workbench, Git/GitHub; danh sách gói NuGet/npm chính và phiên bản | `03-khoi-tao-du-an` mục 2, `.csproj`, `package.json` | ⏳ chốt phiên bản cuối |
| 4.2. Cấu trúc dự án | Cây thư mục backend, frontend, docker (rút gọn); vai trò từng lớp | Repo | ⏳ |
| 4.3. Cấu hình | `appsettings.json`, chuỗi kết nối MySQL, JWT, CORS, biến môi trường `.env` (che giá trị bí mật), cấu hình Vite proxy | Repo | ✅/⏳ |
| 4.4. Các module chính | Mỗi module: mô tả ngắn + **1 đoạn code ≤ 25 dòng** + giải thích: (1) Đăng nhập JWT + làm mới token; (2) CRUD sân + upload ảnh; (3) **Đặt sân: transaction + bắt lỗi trùng khóa 1062 → 409**; (4) Xác nhận/hủy theo vòng đời trạng thái; (5) Thanh toán & hóa đơn (trừ cọc, sinh mã); (6) Thống kê + xuất Excel; (7) Tác vụ nền tự hủy đơn + hàng đợi email. Ảnh Swagger | Code GĐ 4 | ⏳ |
| 4.5. Bảo mật | **Ma trận phân quyền** (vai trò × nhóm API); băm mật khẩu và khóa tài khoản; JWT + refresh token xoay vòng; chống SQL Injection (EF tham số hóa), XSS, CORS; kiểm tra file upload; giới hạn tần suất | `02-thiet-ke` mục 7, step 10 | ⏳ |
| 4.6. Giao diện theo module | Ảnh chụp có thanh địa chỉ + 2–3 câu mô tả mỗi ảnh. **Khách** (≈ 6 ảnh): trang chủ, danh sách sân, lịch trống & đặt sân, đặt thành công, đơn của tôi, giao diện điện thoại. **Nhân viên** (≈ 5): bảng điều khiển, lịch sân, chi tiết đơn, đặt tại quầy, hóa đơn K80. **Quản trị** (≈ 4): sân và ảnh, khung giờ, tài khoản, thống kê. **Email** (1) | Sản phẩm | ⏳ |
| 4.7. Triển khai bằng Docker | Sơ đồ 3 container (mysql, api, web); môi trường dev và prod; lệnh chạy | `plan-tong-quan` mục 2.1, README | ✅ |

#### CHƯƠNG 5. KIỂM THỬ, KẾT QUẢ VÀ ĐÁNH GIÁ *(≈ 5 trang)*

| Mục | Nội dung | Nguồn | Trạng thái |
|---|---|---|---|
| 5.1. Kiểm thử | Phương pháp (API qua Swagger/curl, giao diện thủ công, kiểm thử đồng thời). **Bảng ≈ 20 test case tiêu biểu** theo mẫu hướng dẫn (Mã · Chức năng/Đầu vào · Kết quả mong đợi · Kết quả thực tế · Đạt?) gồm TC01 Đăng nhập sai mật khẩu, đặt trùng khung → 409, đặt đồng thời, hủy khi còn < X giờ, khách vào `/admin`, token hết hạn… Toàn bộ test case → Phụ lục C | `report/assets/test-cases.md` | ⏳ |
| 5.2. Kết quả | Bảng chức năng đã hoàn thành (F01–F26: Đạt/Một phần); kịch bản demo (theo `plan-tong-quan` mục 10) | GĐ 5 | ⏳ |
| 5.3. Đánh giá | So sánh với mục tiêu 1.2 (bảng mục tiêu → kết quả); đáp ứng NF03 (thời gian phản hồi đo được) | GĐ 5 | ⏳ |
| 5.4. Hạn chế và hướng phát triển | Hạn chế: chưa có cổng thanh toán, .NET 9 đã hết hỗ trợ, 1 cơ sở… Hướng phát triển: VNPay/MoMo, đặt định kỳ, dịch vụ đi kèm, nhiều cơ sở, ứng dụng di động, nâng lên .NET 10 | `01-phan-tich` mục 1 (phần bị loại bỏ) | ✅ |

#### KẾT LUẬN *(≈ 1 trang)*
Tóm tắt kết quả và đóng góp chính. Ngắn gọn, **không bàn luận thêm** (QUY_DINH_CHUNG). ✍

### 3.3. Phần cuối (không tính trang)

| Thành phần | Nội dung |
|---|---|
| Danh mục tài liệu tham khảo | IEEE, xếp theo thứ tự từ điển; **chỉ gồm tài liệu có trích dẫn trong bài** (xem mục 6) |
| Phụ lục A | Danh sách đầy đủ API endpoint |
| Phụ lục B | Mô tả các bảng còn lại |
| Phụ lục C | Bảng test case đầy đủ (TC-01 → TC-10) + ma trận phân quyền |
| Phụ lục D | Đặc tả UC09, UC11, UC19 |
| Phụ lục E | Hướng dẫn cài đặt và chạy; tài khoản demo; link GitHub, Google Drive (shortlink) |
| Phụ lục F | **Khai báo sử dụng AI**: công cụ (Claude Code), dùng vào việc gì (lập kế hoạch, gợi ý thiết kế, sinh/review code, dàn ý báo cáo), phần sinh viên tự làm, cách kiểm chứng |

## 4. Danh mục hình và bảng dự kiến

**Hình (≈ 40):**

| Chương | Hình | Công cụ |
|---|---|---|
| 2 | Pipeline middleware ASP.NET Core; cấu trúc JWT; mô hình REST – SPA | draw.io |
| 3 | Quy trình nghiệp vụ hiện tại (khảo sát); Use Case tổng quát + 3 phân rã; ERD; sơ đồ trạng thái; 4 sơ đồ tuần tự; 2 sơ đồ hoạt động; kiến trúc tổng thể; kiến trúc phân lớp; 6 wireframe | PlantUML (Use Case), Mermaid CLI → PNG (sequence/state/activity), MySQL Workbench (ERD), draw.io (kiến trúc), Excalidraw/draw.io (wireframe) |
| 4 | Cây thư mục; ảnh Swagger; ≈ 16 ảnh giao diện; sơ đồ triển khai Docker | Chụp màn hình |
| 5 | Kết quả kiểm thử đồng thời; file Excel xuất ra | Chụp màn hình |

**Bảng (≈ 25):** công nghệ; kế hoạch thực hiện; so sánh mô hình lập trình; tác nhân; yêu cầu chức năng (5 nhóm); phi chức năng; quy tắc nghiệp vụ; 3 đặc tả UC; 6 mô tả bảng; tóm tắt API; danh sách màn hình; môi trường; ma trận phân quyền; test case; đánh giá mục tiêu.

> Mọi sơ đồ được **vẽ lại theo sản phẩm cuối** (không dùng bản nháp GĐ 1–2 nếu đã khác). Xuất PNG ≥ 150 dpi, lưu ở `thesis/doc/hinh/` theo tên `H3-05-erd.png`.

## 5. Kế hoạch thực hiện đồ án (đưa vào mục 1.6)

Tiến trình 7 tuần, **18/10/2026 → 06/12/2026**:

| Tuần | Thời gian | Công việc | Kết quả |
|---|---|---|---|
| 1 | 18/10 – 24/10 | Chọn đề tài; **khảo sát sân bóng**; xác định phạm vi, tác nhân, yêu cầu | Phạm vi, danh sách yêu cầu |
| 2 | 25/10 – 31/10 | Use Case, đặc tả; thiết kế CSDL, API, luồng xử lý, màn hình | Hồ sơ phân tích – thiết kế |
| 3 | 01/11 – 07/11 | Khởi tạo dự án (Web API, React, Docker, Identity + JWT); nền tảng dùng chung; module tài khoản | Khung dự án chạy được, đăng nhập end-to-end |
| 4 | 08/11 – 14/11 | Loại sân, khung giờ, sân + hình ảnh, cấu hình; trang khách và lịch trống | Quản trị danh mục, xem lịch trống |
| 5 | 15/11 – 21/11 | Đặt sân online; xử lý đơn của nhân viên; thanh toán và hóa đơn | Luồng nghiệp vụ chính |
| 6 | 22/11 – 28/11 | Thống kê, xuất Excel; tác vụ nền; kiểm thử, sửa lỗi; chốt phiên bản `v1.0` | Sản phẩm hoàn chỉnh |
| 7 | 29/11 – 06/12 | Viết báo cáo; slide và ghi âm; video demo; đóng gói và nộp | Hồ sơ nộp bài |

> **Lưu ý trung thực:** bảng trên dùng để trình bày trong báo cáo. Lịch sử commit và các file trong `progress-report/` là tiêu chí chấm điểm tiến độ, nên **không chỉnh ngày commit hoặc tạo báo cáo tiến độ lùi ngày**. Nếu repo không thể hiện đúng tiến trình, nên trao đổi trực tiếp với GVHD.

## 6. Tài liệu tham khảo dự kiến (IEEE)

Chỉ giữ những tài liệu thật sự trích dẫn. Ghi URL + ngày truy cập cho tài liệu web. Ví dụ định dạng:

```
[1] Microsoft, "Overview of ASP.NET Core," Microsoft Learn. [Online]. Available: https://learn.microsoft.com/aspnet/core/introduction-to-aspnet-core. [Accessed: Nov. 20, 2026].
[2] M. Jones, J. Bradley, and N. Sakimura, "JSON Web Token (JWT)," RFC 7519, IETF, May 2015.
```

| Nhóm | Tài liệu |
|---|---|
| Tài liệu học phần | Bài giảng / tài liệu học tập học phần Chuyên đề ASP.NET (220064), Đại học Trà Vinh |
| Microsoft Learn | ASP.NET Core overview; Middleware; Dependency injection; Web API controllers; Identity; JWT bearer authentication; EF Core (Code First, Migrations, Transactions); LINQ; Background tasks with hosted services |
| Chuẩn và bảo mật | RFC 7519 (JWT); OWASP Top 10 (2021); OWASP Cheat Sheet (XSS, SQL Injection) |
| CSDL | MySQL 8.4 Reference Manual (unique index, NULL); Pomelo.EntityFrameworkCore.MySql (GitHub) |
| Frontend | React docs (react.dev); TypeScript Handbook; Vite; Tailwind CSS; TanStack Query |
| Khác | Docker docs (Compose); MailKit; ClosedXML; Swashbuckle |
| UML, công nghệ phần mềm | M. Fowler, *UML Distilled*, 3rd ed., Addison-Wesley, 2004 (đề xuất); I. Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (nếu trích dẫn yêu cầu/kiểm thử) |

## 7. Yêu cầu GitHub theo QUY_DINH_CHUNG

| # | Việc | Ghi chú |
|---|---|---|
| G1 | Đổi tên repo thành **`ASPNET-DT24TTC5-letranthehien-QLSanBong`** (shortname có thể đổi) | GitHub → Settings → Rename; link cũ tự chuyển hướng. Sau đó cập nhật `git remote set-url` ở cả 2 thư mục làm việc và link trong README, plan |
| G2 | Mời GV làm **Collaborator**: `antonio86doan@gmail.com` | Settings → Collaborators. Nên làm ngay |
| G3 | Thêm thư mục **`progress-report/`** (bắt buộc) | Mỗi tuần 1 file `tuan-NN.md`: việc đã làm, kết quả, khó khăn, kế hoạch tuần sau. Ghi đúng ngày thực tế |
| G4 | Thêm thư mục **`thesis/`** (bắt buộc): `doc/` (báo cáo `.docx` + `hinh/`), `pdf/`, `html/` (để README dẫn link hoặc bỏ trống kèm `.gitkeep`), `abs/` (slide `.pptx`, video – nếu file lớn thì để link Drive), `refs/` (tài liệu tham khảo, đặt tên theo quy ước) | `.gitignore` thêm `~$*.docx`, `~$*.pptx` (file tạm của Office) |
| G5 | `setup/` (script SQL `quanlysanbong.sql`, dữ liệu thử, hướng dẫn cài đặt) | Có thể dùng thay `database/` trong plan cũ |
| G6 | `src/` | Quy định ghi "có thể là". **Đề xuất giữ `backend/`, `frontend/` ở gốc** để không phải sửa đường dẫn Docker Compose, và giải thích trong README |
| G7 | README bổ sung **thông tin liên hệ** (họ tên, email trường, SĐT), danh sách chức năng, mô tả cây thư mục | |
| G8 | **Commit ít nhất 1 lần/tuần**, thông điệp rõ ràng | Tiêu chí chấm điểm tiến độ |

## 8. Nguyên liệu cần chuẩn bị

**Sinh viên cung cấp (✍):**
- [x] Kết quả khảo sát → [noi-dung-nhap.md](noi-dung-nhap.md) mục 1
- [ ] Ảnh khảo sát (sẽ cung cấp sau; cần chủ sân đồng ý)
- [x] Nháp lý do, phương pháp, lời cam đoan, lời cảm ơn, đánh giá, kết luận → [noi-dung-nhap.md](noi-dung-nhap.md) (SV duyệt, sửa; đánh giá và kết luận hoàn thiện sau GĐ 5)
- [x] Giáo trình UML: Fowler (đề xuất) → [noi-dung-nhap.md](noi-dung-nhap.md) mục 9
- [ ] Quyết định giờ mở cửa trong dữ liệu mẫu (giữ 05:30–22:00 hay đổi theo khảo sát 08:00–23:00) → [noi-dung-nhap.md](noi-dung-nhap.md) mục 1

**Từ sản phẩm (⏳, có sau GĐ 4–5):**
- [ ] CSDL cuối → ERD MySQL Workbench, cập nhật mô tả bảng
- [ ] Mục "Thay đổi trong quá trình cài đặt" (step 10) → cập nhật sơ đồ và API
- [ ] Đoạn code minh họa cho 7 module (mục 4.4)
- [ ] Ảnh giao diện (≈ 16), ảnh Swagger, email, file Excel
- [ ] `report/assets/test-cases.md` + ma trận phân quyền + kết quả kiểm thử đồng thời
- [ ] Ghi chú khó khăn – cách giải quyết; nhật ký sử dụng AI
- [ ] Tag `v1.0`, script SQL, link Google Drive (shortlink, chế độ "Bất kỳ ai có đường liên kết")

## 9. Thứ tự thực hiện GĐ 6

0. ✅ *(06/12/2026)* Đã tạo bản đầu [`thesis/doc/170124592_LeTranTheHien_BaoCao_QuanLySanBongMini.docx`](../../thesis/doc/170124592_LeTranTheHien_BaoCao_QuanLySanBongMini.docx) từ mẫu bìa của Trường: định dạng theo mục 2, đủ phần đầu, Chương 1–3, 4.1/4.7, 5.4, Kết luận, 23 tài liệu tham khảo; chỗ chờ sản phẩm có ô **[CẦN BỔ SUNG]** tô vàng và khung **[Chèn hình]**. Giờ mở cửa: giữ dữ liệu mẫu 05:30–22:00 (đã chốt).
1. **Ngay bây giờ (không phụ thuộc sản phẩm):** G1, G2, G3, G7 ở mục 7; tạo `thesis/` và file `.docx` từ mẫu, cài style theo mục 2; viết sẵn phần đầu, Chương 1 (trừ ảnh), Chương 2.
2. Sinh viên gửi kết quả khảo sát → viết 1.1, 1.4, 3.1.
3. Viết 3.2 (phân tích) từ `01-phan-tich`; vẽ Use Case.
4. Sau khi sản phẩm chốt `v1.0`: ERD, mô tả bảng, sơ đồ tuần tự/trạng thái/hoạt động theo code thật, wireframe → hoàn thành Chương 3.
5. Code minh họa, ảnh giao diện, Swagger, Docker → Chương 4.
6. Test case, kết quả, đánh giá → Chương 5; Kết luận; Tóm tắt.
7. Phụ lục, tài liệu tham khảo; cập nhật mục lục và danh mục tự động.
8. Rà soát: số trang nội dung 30–50; định dạng (mục 2); mọi hình/bảng đều được nhắc trong bài; mọi trích dẫn [n] có trong danh mục và ngược lại; chính tả.
9. Xuất PDF → `thesis/pdf/`; in 01 bản đóng bìa; chèn link GitHub/Drive; đóng gói `170124592_LeTranTheHien_QuanLySanBongMini.zip`.

## 10. Tiêu chí hoàn thành

- [ ] Đủ các thành phần của mục 3, đúng thứ tự
- [ ] Nội dung chính 30–50 trang; định dạng đúng mục 2
- [ ] Chương 3 có đủ: tác nhân, yêu cầu, Use Case, đặc tả, ERD, lược đồ quan hệ, mô tả bảng, sơ đồ tuần tự/trạng thái/hoạt động, kiến trúc, wireframe
- [ ] Ảnh, code, test case khớp với phiên bản `v1.0`
- [ ] Tài liệu tham khảo IEEE; khai báo AI ở Phụ lục F
- [ ] `thesis/doc`, `thesis/pdf` có trên GitHub; `progress-report/` đủ các tuần
- [ ] Sinh viên giải thích được mọi đoạn code và mọi sơ đồ trong báo cáo
