# GIAI ĐOẠN 4 – CÀI ĐẶT CHỨC NĂNG (TỔNG QUAN)

**Đề tài:** Xây dựng website quản lý sân bóng đá mini
**Kế hoạch tổng:** [../plan-tong-quan.md](../plan-tong-quan.md) · **Phân tích:** [../01-phan-tich/plan.md](../01-phan-tich/plan.md) · **Thiết kế:** [../02-thiet-ke/plan.md](../02-thiet-ke/plan.md) · **Khởi tạo:** [../03-khoi-tao-du-an/plan.md](../03-khoi-tao-du-an/plan.md)
**Tương ứng báo cáo:** Chương 4.4 – 4.6 (module chính, bảo mật, giao diện)
**Ngày lập:** 06/12/2026

**Mục tiêu giai đoạn:** cài đặt toàn bộ chức năng F01–F26 / UC01–UC20 trên nền khung GĐ 3. Mỗi chức năng có đủ API và giao diện, chạy được trong Docker và đã kiểm thử.

**Trạng thái:** tổng quan **đã duyệt** (06/12/2026); đã lập đủ 10 file step chi tiết, chờ duyệt từng step.

**Cách dùng tài liệu này:** đây là bản **tổng quan** để review. Sau khi bạn duyệt, mỗi step sẽ có một file chi tiết riêng `NN-ten-step.md` trong thư mục này, liệt kê endpoint, DTO, màn hình, quy tắc, test case và thứ tự làm. Step nào được duyệt thì mới làm step đó.

---

## 1. Các quyết định đã chốt cho GĐ 4

| # | Vấn đề | Quyết định |
|---|---|---|
| G1 | Tổ chức step | **10 step**, file chi tiết đặt tên `01-ten-step.md` … `10-ten-step.md` |
| G2 | Nhiều khung trong 1 đơn | **Không bắt buộc liên tiếp**: chọn bất kỳ khung nào, miễn cùng sân, cùng ngày |
| G3 | Thư viện UI | **Tailwind tự viết component** và thêm 3 thư viện nhỏ: `lucide-react` (icon), `sonner` (toast thông báo), `date-fns` (xử lý ngày). Chọn ngày dùng `<input type="date">` gốc |
| G4 | Git | **Bạn tự commit/push.** Cuối mỗi step tôi đưa danh sách file thay đổi và gợi ý thông điệp commit; tôi không chạy `git commit`/`push` |
| G5 | Thông tin cọc | **Chỉ hiển thị dạng chữ**: ngân hàng, số TK, chủ TK, nội dung chuyển khoản = mã đơn, có nút sao chép. **Bỏ ảnh VietQR** khỏi thiết kế M05 |
| G6 | Chống giữ chỗ ảo | Mỗi khách **tối đa 3 đơn *Chờ xác nhận*** cùng lúc. Thêm cấu hình `SoDonChoToiDa = 3`. Chỉ áp dụng cho đơn online |
| G7 | Mẫu in hóa đơn | **Khổ K80** (giấy nhiệt 80 mm), in bằng `window.print()` + CSS `@page { size: 80mm auto }` |
| G8 | Responsive | Phần khách hàng responsive đầy đủ. Phần quản trị **ưu tiên máy tính**: trên điện thoại có menu thu gọn, bảng cuộn ngang |

### 1.1. Quy tắc nghiệp vụ bổ sung (phát sinh từ G2, G6)

| Mã | Quy tắc |
|---|---|
| BR12 | Các mốc thời gian của đơn tính theo **khung sớm nhất** trong đơn: hạn tự hủy (BR07), tự hủy khi quá hạn (BR09), mốc "không đến" |
| BR13 | Khách có ≥ `SoDonChoToiDa` đơn *Chờ xác nhận* thì không tạo được đơn online mới (400). Đơn tại quầy không bị giới hạn |
| BR14 *(mặc định)* | **Nhận sân** được phép từ 30 phút trước khung sớm nhất, trong ngày đá. **Không đến** chỉ được đánh dấu sau giờ bắt đầu khung sớm nhất |
| BR15 *(mặc định)* | Mỗi đơn tối đa **6 khung** (chặn thao tác bất thường), kiểm tra ở cả client và server |

> Các mục *(mặc định)* là đề xuất của tôi để quy tắc đủ chặt khi code, có thể đổi khi review.

### 1.2. Thay đổi so với thiết kế GĐ 2

- M05 (Đặt thành công): bỏ ảnh VietQR, chỉ hiển thị thông tin dạng chữ (G5).
- M25 (Hóa đơn): chỉ khổ K80 (G7).
- `CauHinh` thêm khóa `SoDonChoToiDa` (G6). Seed bổ sung, không cần migration vì đây là dữ liệu.
- Email gửi qua **hàng đợi nền** (`Channel` + `BackgroundService`), để request không phải chờ Gmail (thường mất 1–3 giây).

## 2. Danh sách step

| Step | File chi tiết | Nội dung chính | UC / Chức năng | Màn hình | Phụ thuộc |
|---|---|---|---|---|---|
| 01 | `01-nen-tang-dung-chung.md` | Bộ component dùng chung, layout admin đầy đủ (menu theo vai trò, thu gọn trên điện thoại), toast, `IDongHo`, `CauHinhService` + API cấu hình công khai, **hàng đợi email nền**, footer/header lấy dữ liệu từ API | (nền tảng) | M01 (một phần), khung M20 | GĐ 3 |
| 02 | `02-tai-khoan.md` | Quên/đặt lại mật khẩu qua email, hồ sơ cá nhân, đổi mật khẩu; Admin quản lý tài khoản (tạo nhân viên, khóa/mở, đổi vai trò) | UC03, UC04, UC17 · F03, F04, F21 | M08, M11, M12, M30 | 01 |
| 03 | `03-loai-san-khung-gio.md` | CRUD loại sân; CRUD khung giờ (90 phút, không chồng lấn, nằm trong giờ mở cửa, bật/tắt, chặn xóa khi đã có đơn) | UC14, UC16 · F18, F20 | M27, M29 | 01 |
| 04 | `04-san-hinh-anh-cau-hinh.md` | CRUD sân (trạng thái, giá), upload nhiều ảnh / đặt ảnh đại diện / xóa ảnh; trang cấu hình hệ thống | UC15, UC18 · F19, F22 | M28, M31 | 03 |
| 05 | `05-trang-khach-lich-trong.md` | Trang chủ, danh sách sân, chi tiết sân lấy dữ liệu thật; API + lưới **lịch trống** theo ngày (Trống / Đã đặt / Đã qua / Bảo trì) | UC05, UC06 · F05–F07 | M01–M04 (xem) | 04 |
| 06 | `06-dat-san-online.md` | Tạo đơn online (transaction + chỉ mục chống trùng → 409), sinh `MaDon`; đặt thành công, đơn của tôi, chi tiết, **khách hủy đơn**; mẫu email đơn | UC07, UC08, UC09 (khách) · F08–F10, F25 | M04 (đặt), M05–M07 | 05 |
| 07 | `07-xu-ly-don-nhan-vien.md` | Bảng điều khiển hôm nay, lịch sân quản lý, danh sách/chi tiết đơn, **xác nhận (cọc) / từ chối / nhận sân / không đến / hủy**, đặt tại quầy, tra cứu khách hàng | UC09 (NV), UC10–UC12 · F11–F15, F17 | M20–M24, M26 | 06 |
| 08 | `08-thanh-toan-hoa-don.md` | Thanh toán, lập hóa đơn (sinh `MaHoaDon`, trừ cọc), trang hóa đơn in K80; hiển thị hóa đơn ở chi tiết đơn (khách + NV) | UC13 · F16 | M25, M07/M23 (bổ sung) | 07 |
| 09 | `09-thong-ke-excel.md` | API thống kê (tổng quan, theo ngày, theo sân, theo khung giờ, tỷ lệ lấp đầy), trang thống kê Recharts, xuất Excel (ClosedXML) | UC19 · F23, F24 | M32 | 08 |
| 10 | `10-tac-vu-nen-hoan-thien.md` | Tác vụ nền **tự hủy đơn quá hạn** (5 phút/lần); rà soát phân quyền toàn bộ API; chia nhỏ bundle (lazy load trang admin); dọn code, cập nhật README | UC20 · F26 | – | 06–09 |

**Thứ tự bắt buộc:** 01 → 02 → … → 10. Step 02 có thể làm song song với 03–04 vì không phụ thuộc nhau.

### 2.1. Ánh xạ kiểm tra độ phủ

- Tất cả **F01–F26**, **UC01–UC20**, **M01–M32** của GĐ 1–2 đều nằm trong ít nhất một step. Riêng UC01/UC02 (đăng ký, đăng nhập) đã xong ở GĐ 3.
- Endpoint trong thiết kế mục 5.2 được phân về step tương ứng. File step sẽ liệt kê chính xác từng endpoint.

## 3. Quy trình thực hiện mỗi step

```
Bạn duyệt file NN-ten-step.md
   → Tôi cài đặt backend (DTO → Service → Controller) → dotnet build
   → Tôi cài đặt frontend (api → hook → page/component) → npm run build + lint
   → Docker dev tự nạp lại → tôi kiểm thử API (curl/Swagger) theo test case của step
   → Bạn kiểm thử giao diện theo checklist của step
   → Tôi ghi test case + kết quả vào report/assets/test-cases.md
   → Tôi đưa danh sách file thay đổi + gợi ý commit message → BẠN commit & push
```

**Định nghĩa hoàn thành (DoD) của một step:**
- [ ] `dotnet build` không lỗi, không cảnh báo mới; `npm run build` + `npm run lint` sạch
- [ ] Migration mới (nếu có) đã tạo và tự áp dụng khi API khởi động
- [ ] Toàn bộ test case API của step đạt (gồm trường hợp lỗi: 400/401/403/404/409)
- [ ] Checklist giao diện của step đạt; có trạng thái đang tải, danh sách rỗng và thông báo lỗi
- [ ] Phân quyền đúng ở **API** (không chỉ ẩn nút ở React)
- [ ] Test case đã ghi vào `report/assets/test-cases.md` (nguyên liệu cho Chương 5.1)
- [ ] Bạn đã commit

## 4. Quy ước cài đặt

### 4.1. Backend

| Hạng mục | Quy ước |
|---|---|
| Tổ chức theo module | `Models/Dtos/<Module>/`, `Services/<Module>Service.cs` (interface + class), `Controllers/<Module>Controller.cs`. Controller quản trị đặt route `api/quan-ly/...` |
| Phân quyền | `[Authorize(Roles = TenVaiTro.Admin)]` hoặc `TenVaiTro.NhanVienHoacAdmin` đặt ở cấp class; quyền sở hữu (đơn của tôi) kiểm tra trong Service |
| Validate | DataAnnotations (thông báo tiếng Việt) cho dữ liệu vào; quy tắc nghiệp vụ (BR..) kiểm tra trong Service và ném `LoiNghiepVuException` / `XungDotException`… |
| Truy vấn | `AsNoTracking()` cho truy vấn chỉ đọc; chiếu (`Select`) thẳng sang DTO; phân trang bằng `ThamSoPhanTrang` → `KetQuaPhanTrang<T>` |
| Giao dịch | Thao tác nhiều bảng (tạo đơn, thanh toán) dùng `BeginTransactionAsync`. Lỗi trùng chỉ mục (`MySqlException` 1062) chuyển thành 409 |
| Cấu hình động | Đọc qua `ICauHinhService` (cache trong bộ nhớ, xóa cache khi Admin cập nhật) – không đọc thẳng bảng `CauHinh` rải rác |
| Thời gian | Một chỗ duy nhất lấy "bây giờ": `IDongHo` (`UtcNow + 7h` = giờ VN), dễ giả lập khi kiểm thử các quy tắc theo giờ |
| Email | `IHangDoiEmail.Them(...)` → `BackgroundService` gửi qua `IEmailService`; mẫu email HTML trong `Services/MauEmail/` |
| Migration | Chỉ tạo khi đổi entity; đặt tên tiếng Việt có ý nghĩa (`ThemCotX`) |

### 4.2. Frontend

| Hạng mục | Quy ước |
|---|---|
| Gọi API | `src/api/<module>Api.ts` (hàm thuần gọi `api`) + `src/hooks/use<Module>.ts` (TanStack Query: `useQuery` / `useMutation`, invalidate theo `queryKey`) |
| Query key | Dạng mảng có tiền tố module: `['san', 'danh-sach', boLoc]`, `['dat-san', id]` |
| Form | React Hook Form + Zod. Quy tắc validate khớp với DTO phía API |
| Thông báo | `sonner`: thành công → `toast.success`, lỗi API → `toast.error(layThongBaoLoi(e))` |
| Trang | `src/pages/` (khách) và `src/pages/admin/` (quản trị); route thêm vào `router.tsx`; trang admin **lazy load** (step 10) |
| Rà soát UI | Skill **ui-ux-pro-max**: chốt design tokens ở step 01, review toàn bộ màn hình ở step 10. Skill **dataviz** trước khi vẽ biểu đồ ở step 09 |
| Kiểu dữ liệu | `src/types/<module>.ts` khớp DTO; trạng thái dùng union type + bảng nhãn tiếng Việt và màu badge dùng chung |
| Component dùng chung (step 01) | `BangDuLieu`, `PhanTrang`, `Modal`, `HopThoaiXacNhan`, `Select`, `Textarea`, `NhanTrangThai` (badge), `TrangThaiRong`, `ODangTai`, `TieuDeTrang` |

## 5. Kiểm thử trong GĐ 4

- **API:** mỗi step có danh sách test case dạng `TC-<step>-<số>` (VD `TC-06-03`: đặt trùng khung → 409). Tôi chạy bằng curl qua proxy `/api` (giống trình duyệt), lấy token bằng tài khoản mẫu, và đọc mật khẩu từ biến môi trường của container nên không cần mở `.env`.
- **Đồng thời:** step 06 có kịch bản bắn nhiều request đặt cùng một khung cùng lúc → chỉ 1 đơn thành công, còn lại 409.
- **Quy tắc theo giờ** (hủy trước X giờ, tự hủy, không đến): kiểm thử bằng dữ liệu có `NgayDa`/khung giờ gần thời điểm hiện tại. Có thể chỉnh tạm `SoGioDuocHuy` qua trang cấu hình.
- **Giao diện:** mỗi step có checklist thao tác để bạn tự thử trên trình duyệt (desktop + thu nhỏ cửa sổ cho phần khách hàng).
- Kết quả ghi vào `report/assets/test-cases.md` theo mẫu bảng của hướng dẫn (Mã · Chức năng/Đầu vào · Kết quả mong đợi · Kết quả thực tế · Đạt?), để dùng cho Chương 5.1.

## 6. Thư viện bổ sung trong GĐ 4

| Thư viện | Phía | Step | Dùng cho |
|---|---|---|---|
| `lucide-react` | FE | 01 | Icon |
| `sonner` | FE | 01 | Toast thông báo |
| `date-fns` (+ locale `vi`) | FE | 01 | Cộng/trừ ngày, định dạng thứ trong tuần ở lịch |
| `ClosedXML` | BE | 09 | Xuất file Excel |

Recharts, React Hook Form, Zod, TanStack Query, Zustand đã cài từ GĐ 3.

## 7. Rủi ro & cách xử lý

| Rủi ro | Xử lý |
|---|---|
| Đặt trùng khi nhiều người đặt cùng lúc | Kiểm tra trong transaction + chỉ mục duy nhất là chốt chặn cuối; bắt lỗi 1062 → 409; có test đồng thời (step 06) |
| Logic thời gian sai (hủy, tự hủy, không đến) | Gom về `IDongHo` + hàm `ThoiDiemBatDauSomNhat(don)` dùng chung; test case biên (đúng X giờ, trước/sau 1 phút) |
| Gmail chậm/lỗi làm chậm request | Hàng đợi email nền; lỗi gửi chỉ ghi log, không làm hỏng nghiệp vụ |
| Ảnh upload lớn / sai định dạng | Giới hạn 2 MB, kiểm tra phần mở rộng + chữ ký file (magic bytes), đổi tên GUID |
| Bundle JS lớn (> 500 KB) | Lazy load trang admin + Recharts (step 10) |
| Step kéo dài, khó review | Mỗi step giới hạn phạm vi theo bảng mục 2; phát sinh ngoài phạm vi thì ghi vào "Hướng phát triển", không làm thêm |
| Lệch giữa code và thiết kế | Mỗi file step ghi rõ "Khác với thiết kế" nếu có; cập nhật lại thiết kế GĐ 2 khi cần |

## 8. Theo dõi tiến độ

| Step | File chi tiết | Duyệt | Cài đặt | Kiểm thử | Commit |
|---|---|---|---|---|---|
| 01 | [`01-nen-tang-dung-chung.md`](01-nen-tang-dung-chung.md) | ☐ | ☐ | ☐ | ☐ |
| 02 | [`02-tai-khoan.md`](02-tai-khoan.md) | ☐ | ☐ | ☐ | ☐ |
| 03 | [`03-loai-san-khung-gio.md`](03-loai-san-khung-gio.md) | ☐ | ☐ | ☐ | ☐ |
| 04 | [`04-san-hinh-anh-cau-hinh.md`](04-san-hinh-anh-cau-hinh.md) | ☐ | ☐ | ☐ | ☐ |
| 05 | [`05-trang-khach-lich-trong.md`](05-trang-khach-lich-trong.md) | ☐ | ☐ | ☐ | ☐ |
| 06 | [`06-dat-san-online.md`](06-dat-san-online.md) | ☐ | ☐ | ☐ | ☐ |
| 07 | [`07-xu-ly-don-nhan-vien.md`](07-xu-ly-don-nhan-vien.md) | ☐ | ☐ | ☐ | ☐ |
| 08 | [`08-thanh-toan-hoa-don.md`](08-thanh-toan-hoa-don.md) | ☐ | ☐ | ☐ | ☐ |
| 09 | [`09-thong-ke-excel.md`](09-thong-ke-excel.md) | ☐ | ☐ | ☐ | ☐ |
| 10 | [`10-tac-vu-nen-hoan-thien.md`](10-tac-vu-nen-hoan-thien.md) | ☐ | ☐ | ☐ | ☐ |

**Đầu ra chuyển sang GĐ 5:** website đủ chức năng theo phạm vi, `report/assets/test-cases.md` có test case của từng step, mã nguồn đã commit đầy đủ.
