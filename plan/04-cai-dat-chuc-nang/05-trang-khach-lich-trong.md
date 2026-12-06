# STEP 05 – TRANG KHÁCH & LỊCH TRỐNG

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 04 · **UC:** UC05, UC06 · **Chức năng:** F05–F07 · **Màn hình:** M01–M04 (phần xem)

**Mục tiêu:**
- Khách (chưa cần đăng nhập) xem giới thiệu cơ sở, danh sách và chi tiết sân.
- Khách xem **lưới lịch trống** theo ngày và chọn được các ô.
- Nút gửi đơn để step 06 làm.

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR02 | Chỉ ô của sân *Hoạt động*, khung đang bật, giờ bắt đầu > hiện tại mới chọn được |
| BR03 | Ngày xem: từ **hôm nay** đến **hôm nay + SoNgayDatTruocToiDa**; ngoài khoảng → 400 |
| BR15 | Chọn tối đa 6 khung (kiểm tra ở client từ step này, server kiểm tra ở step 06) |
| L1 | Trạng thái ô được xét theo thứ tự ưu tiên: **DaQua** (giờ bắt đầu ≤ bây giờ) → **BaoTri** (sân bảo trì) → **DaDat** (có chi tiết `ConHieuLuc = 1`) → **Trong** |
| L2 | API công khai **không trả** thông tin khách hay mã đơn |
| L3 *(mặc định)* | Một lần đặt chỉ chọn ô của **một sân** (một đơn = một sân, theo D3). Chọn ô sân khác → bỏ lựa chọn cũ, kèm toast giải thích |
| L4 | Sân *Ngừng hoạt động* không hiện ở trang khách; `GET /api/san/{id}` của sân đó → 404 |

## 1. Backend

### 1.1. Endpoint – `SanController`, `LichSanController` (công khai)

| Method | URL | Kết quả |
|---|---|---|
| GET | `/api/san?loaiSanId=` | `[{ id, tenSan, loaiSan: { id, tenLoai, soNguoiMoiDoi }, giaThue, trangThai, anhDaiDien }]` (HoatDong + BaoTri, sắp theo tên) |
| GET | `/api/san/{id}` | `{ ..., moTa, hinhAnh: [{ duongDan, laAnhDaiDien }] }` sắp theo `ThuTu` |
| GET | `/api/lich-san?ngay=yyyy-MM-dd&loaiSanId=` | `LichSanResponse` (mẫu ở thiết kế 5.3) thêm `ngayToiDa`, `gioHienTai`; mỗi sân có `trangThai`, `loaiSan`, `anhDaiDien` |

`ngay` để trống thì mặc định hôm nay.

### 1.2. Service – `LichSanService`

- 3 truy vấn `AsNoTracking`:
  - Sân (lọc loại, bỏ NgungHoatDong).
  - Khung đang bật.
  - `ChiTietDatSan` có `NgayDa = ngay` và `ConHieuLuc = true`, chỉ lấy `(SanId, KhungGioId)`.
- Dựng lưới trong bộ nhớ: `HashSet<(int,int)>` các ô đã đặt.
- Hàm dựng lưới viết dạng `LayLuoiAsync(ngay, loaiSanId, baoGomThongTinDon: bool)`, để step 07 dùng lại cho lịch quản lý (lúc đó mới join thêm mã đơn, tên khách).
- Thời điểm so sánh lấy từ `IDongHo` (`ngay.ToDateTime(gioBatDau) <= BayGio` → DaQua).

## 2. Frontend

### 2.1. Màn hình

| Màn hình | Route | Nội dung |
|---|---|---|
| M01 Trang chủ | `/` | **Hero**: tên cơ sở, khẩu hiệu, nút "Đặt sân ngay" → `/dat-san`, "Xem sân". **Sân nổi bật**: 4 thẻ sân đầu. **Đặt sân 3 bước**: chọn ngày & khung → xác nhận → nhân viên duyệt. **Giờ mở cửa & quy định**: hủy trước X giờ, đặt trước tối đa N ngày. **Liên hệ**: địa chỉ, SĐT, nút gọi |
| M02 Danh sách sân | `/san` | Tab lọc theo loại (Tất cả / Sân 5 / Sân 7); lưới thẻ: ảnh đại diện (ảnh giữ chỗ nếu chưa có), tên, loại, giá/khung 90', badge Bảo trì; nút "Xem lịch" → `/dat-san?sanId=` |
| M03 Chi tiết sân | `/san/:id` | Thư viện ảnh (ảnh lớn + dải ảnh nhỏ, bấm để đổi), tên, loại, giá, mô tả, nút "Xem lịch & đặt sân". 404 → trang không tìm thấy |
| M04 Lịch trống | `/dat-san?ngay=&loaiSanId=&sanId=` | Xem mục 2.2 |

### 2.2. M04 – lưới lịch trống

- **Chọn ngày**:
  - Dải 7 ngày dạng chip ("Hôm nay", "T5 10/12", …; dùng `date-fns` + locale `vi`), có nút ← → để trượt tuần.
  - Thêm `<input type="date">` có `min` / `max` theo BR03.
  - Ngày được giữ trên URL (`useSearchParams`) để có thể chia sẻ link.
- **Lọc loại sân** (Select). Có `sanId` trên URL thì cuộn tới và tô sáng hàng của sân đó.
- **Desktop (≥ md)**:
  - Bảng hàng = sân (tên, loại, giá), cột = khung (05:30…).
  - Cột tên sân dính trái (`sticky left-0`), bảng cuộn ngang.
- **Điện thoại**: mỗi sân là một thẻ, các khung là lưới nút 3 cột (`05:30`).
- **Kiểu ô** (lấy từ token của step 01):

| Trạng thái | Kiểu ô | Có chọn được? |
|---|---|---|
| Trong | Nền trắng, viền brand | Có |
| Đang chọn | Nền brand, chữ trắng, icon ✓ | Bấm lại để bỏ chọn |
| DaDat | Nền xám, chữ "Đã đặt" | Không |
| DaQua | Nền gạch chéo nhạt | Không |
| BaoTri | Nền cam nhạt, cả hàng ghi "Bảo trì" | Không |

- Có **chú thích màu** phía trên lưới.
- **Khung tóm tắt** (điện thoại: thanh dính đáy, desktop: cột phải hoặc hộp dưới lưới):
  - Sân, ngày, các khung đã chọn kèm nút ✕ từng khung, tổng tiền.
  - Nút "Tiếp tục đặt sân": ở step 05 nút này bị vô hiệu kèm ghi chú; step 06 sẽ nối chức năng.
- Dữ liệu tự làm mới mỗi 60 giây và khi quay lại tab. Ô đang chọn bị người khác đặt mất → tự bỏ chọn, kèm toast.
- Lựa chọn lưu trong state cục bộ của trang (hook `useLuaChonLich`); step 06 thêm lưu `sessionStorage` cho luồng đăng nhập.

Files:
- `src/api/congKhaiApi.ts` (thêm san, lichSan).
- `src/hooks/{useSanCongKhai,useLichSan,useLuaChonLich}.ts`.
- `src/components/lich/{ChonNgay,LuoiLich,OLich,TomTatDatSan,ChuThichLich}.tsx`.
- `src/components/san/TheSan.tsx`, `src/pages/{TrangChu,DanhSachSan,ChiTietSan,LichTrong}.tsx`.

`LuoiLich` nhận prop `cheDo: 'khach' | 'quanLy'` để step 07 dùng lại.

## 3. Thứ tự làm

1. BE `SanController` công khai.
2. BE `LichSanService` + `LichSanController`.
3. FE M02 + `TheSan`, M03.
4. FE M01.
5. FE M04: chọn ngày → lưới desktop → lưới điện thoại → tóm tắt → tự làm mới.
6. Kiểm thử, ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-05-01 | `GET /api/san` | 200; không có sân NgungHoatDong; có `anhDaiDien` |
| TC-05-02 | `GET /api/san?loaiSanId=<sân 7>` | Chỉ trả B1, B2 |
| TC-05-03 | `GET /api/san/{id}` sân NgungHoatDong / id không tồn tại | 404 / 404 |
| TC-05-04 | `GET /api/lich-san` không truyền ngày | 200, `ngay` = hôm nay; các khung có giờ bắt đầu ≤ giờ hiện tại là `DaQua` |
| TC-05-05 | `GET /api/lich-san?ngay=<hôm qua>` | 400 |
| TC-05-06 | `GET /api/lich-san?ngay=<hôm nay + 15>` (N = 14) | 400 |
| TC-05-07 | Đặt sân A2 sang BaoTri rồi xem lịch ngày mai | Mọi ô của A2 là `BaoTri` |
| TC-05-08 | Tắt khung 20:30 rồi xem lịch | Không còn cột 20:30 |
| TC-05-09 | Thêm tay 1 `ChiTietDatSan` (ConHieuLuc = 1) bằng SQL, rồi xem lịch | Ô tương ứng là `DaDat`; JSON không có tên khách/mã đơn. *(Ở step 06 kiểm lại bằng đơn thật)* |
| TC-05-10 | `ngay=abc` | 400 lỗi định dạng ngày |

## 5. Checklist giao diện

- [ ] Trang chủ hiển thị dữ liệu thật (tên cơ sở, sân, giờ mở cửa, quy định hủy), đẹp ở cả desktop và điện thoại
- [ ] `/san` lọc theo loại; thẻ sân bảo trì có badge; ảnh lỗi/thiếu dùng ảnh giữ chỗ
- [ ] Chi tiết sân: bấm ảnh nhỏ đổi ảnh lớn; nút xem lịch mở `/dat-san?sanId=` và tô sáng đúng sân
- [ ] M04: chip ngày đổi lịch, không chọn được ngày quá hạn; URL đổi theo ngày
- [ ] Chọn/bỏ chọn ô; tổng tiền đúng; chọn ô sân khác → bỏ chọn cũ + toast; ô thứ 7 → toast giới hạn 6
- [ ] Ô đã đặt/đã qua/bảo trì không bấm được; có chú thích màu
- [ ] Điện thoại (DevTools 375px): dạng thẻ, thanh tóm tắt dính đáy, vùng bấm đủ lớn
- [ ] Bàn phím: Tab qua các ô trống, Enter/Space để chọn

## 6. Khác với thiết kế

- `LichSanResponse` thêm `ngayToiDa`, `gioHienTai`, `trangThai` sân.
- L3 (một lần đặt một sân) thể hiện rõ trên giao diện.

## 7. File thay đổi dự kiến

```
backend: Controllers/{San,LichSan}Controller.cs, Services/{SanCongKhai,LichSan}Service.cs,
         Models/Dtos/LichSan/*.cs, Models/Dtos/San/SanCongKhaiResponse.cs (mới); Program.cs (sửa)
frontend: src/pages/{TrangChu (sửa),DanhSachSan,ChiTietSan,LichTrong}.tsx, src/components/lich/*.tsx,
          src/components/san/TheSan.tsx, src/hooks/{useSanCongKhai,useLichSan,useLuaChonLich}.ts,
          src/api/congKhaiApi.ts (sửa), src/types/lichSan.ts (mới), src/routes/router.tsx (sửa),
          public/anh-giu-cho.svg (mới)
```

## 8. Gợi ý commit

```
trang-khach: trang chủ, danh sách/chi tiết sân và lịch trống

- API công khai danh sách sân, chi tiết sân, lưới lịch sân × khung theo ngày
  (Trống / Đã đặt / Đã qua / Bảo trì, không lộ thông tin khách)
- Trang chủ lấy dữ liệu thật, danh sách sân lọc theo loại, thư viện ảnh
- Lịch trống: chọn ngày, lưới responsive (bảng/thẻ), chọn nhiều khung cùng sân,
  tóm tắt tổng tiền, tự làm mới
```
