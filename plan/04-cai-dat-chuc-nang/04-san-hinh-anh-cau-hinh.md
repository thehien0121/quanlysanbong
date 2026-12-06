# STEP 04 – SÂN, HÌNH ẢNH & CẤU HÌNH

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 03 · **UC:** UC15, UC18 · **Chức năng:** F19, F22 · **Màn hình:** M28, M31

**Mục tiêu:**
- Admin quản lý sân (giá, trạng thái, mô tả) kèm thư viện ảnh.
- Admin chỉnh cấu hình hệ thống trên giao diện, không phải sửa DB.

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR05 | Đổi giá sân **không** ảnh hưởng đơn cũ, vì đơn giá đã lưu trong `ChiTietDatSan` |
| BR10 | Sân đã có đơn không được xóa cứng: 409 "Sân đã có N đơn, hãy chuyển sang Ngừng hoạt động" |
| S1 | Tên sân là duy nhất (409). `GiaThue` từ 0 đến 10.000.000, bội số 1.000 |
| S2 | Chuyển sân sang **Bảo trì / Ngừng hoạt động**: các đơn đã có vẫn giữ nguyên, chỉ chặn đặt mới. Response trả `soDonSapToi` để FE cảnh báo nhân viên liên hệ khách |
| S3 | Ảnh: JPG/PNG/WEBP, ≤ 2 MB/ảnh, ≤ 10 ảnh/sân. Kiểm tra **phần mở rộng + chữ ký file (magic bytes)**; tên lưu = GUID |
| S4 | Mỗi sân tối đa 1 ảnh đại diện. Ảnh đầu tiên upload tự thành đại diện; xóa ảnh đại diện → ảnh có `ThuTu` nhỏ nhất còn lại thay thế |
| CH1 | Cấu hình được kiểm tra kiểu theo từng khóa (bảng 1.3). `GioMoCua < GioDongCua`. Đổi giờ mở/đóng mà khung hiện có nằm ngoài khoảng → 400, nêu các khung vi phạm |

## 1. Backend

### 1.1. Sân – `QuanLySanController` (`api/quan-ly/san`, Admin)

| Method | URL | Body / Query | Kết quả |
|---|---|---|---|
| GET | `/` | `loaiSanId?`, `trangThai?`, `tuKhoa?` | `[{ id, tenSan, loaiSan, giaThue, trangThai, anhDaiDien, soAnh }]` (không phân trang; số sân ít) |
| GET | `/{id}` | – | `{ id, tenSan, loaiSanId, giaThue, moTa, trangThai, hinhAnh: [{ id, duongDan, laAnhDaiDien, thuTu }] }` |
| POST | `/` | `{ tenSan (2–50), loaiSanId, giaThue, moTa? (≤2000), trangThai }` | 201 |
| PUT | `/{id}` | như POST | 200 `{ ..., soDonSapToi }` · 404 · 409 |
| DELETE | `/{id}` | – | 204 (xóa cả thư mục ảnh) · 409 BR10 |
| POST | `/{id}/hinh-anh` | `multipart/form-data`, trường `tepAnh` (nhiều file) | 201 danh sách ảnh mới. Vi phạm S3 → 400 nêu tên file lỗi; **không lưu ảnh nào** nếu có một file lỗi |
| PUT | `/{id}/hinh-anh/{anhId}/dai-dien` | – | 204 |
| PUT | `/{id}/hinh-anh/thu-tu` | `{ anhIds: [..] }` | 204 sắp lại thứ tự *(mặc định – nhỏ, giúp trang chi tiết đẹp hơn)* |
| DELETE | `/{id}/hinh-anh/{anhId}` | – | 204 (xóa file vật lý) |

### 1.2. Lưu file – `Services/LuuTruAnhService.cs`

- Thư mục gốc `wwwroot/uploads/san/` (đã mount volume `uploads` từ GĐ 3), đường dẫn lưu DB `/uploads/san/{guid}.{ext}`.
- Magic bytes:
  - JPG `FF D8 FF`
  - PNG `89 50 4E 47`
  - WEBP `RIFF....WEBP`
- Giới hạn request: `[RequestSizeLimit(25 MB)]` trên action.
- Nginx prod: thêm `client_max_body_size 25m;` vào `nginx.conf`.
- Ghi DB trước, rồi lưu file. Lỗi lưu file → rollback và xóa các file đã ghi.

### 1.3. Cấu hình – `QuanLyCauHinhController` (`api/quan-ly/cau-hinh`, Admin)

| Method | URL | Body | Kết quả |
|---|---|---|---|
| GET | `/` | – | `[{ khoa, giaTri, moTa, nhom }]` |
| PUT | `/` | `{ "TenCoSo": "...", "SoGioDuocHuy": "2", ... }` (chỉ các khóa muốn đổi) | 200 danh sách mới; gọi `ICauHinhService.XoaCache()` |

| Nhóm | Khóa | Kiểu / ràng buộc |
|---|---|---|
| Thông tin cơ sở | `TenCoSo` (1–100), `DiaChi` (≤255), `SoDienThoai` (`^0\d{9}$`), `EmailLienHe` (email) | chuỗi |
| Giờ hoạt động | `GioMoCua`, `GioDongCua` | `HH:mm`, mở < đóng, chứa trọn mọi khung (CH1) |
| Quy định đặt/hủy | `SoGioDuocHuy` (0–72), `SoNgayDatTruocToiDa` (1–60), `SoDonChoToiDa` (1–10) | số nguyên |
| Chuyển khoản | `NganHang` (≤50), `SoTaiKhoan` (`^\d{6,20}$`), `ChuTaiKhoan` (≤100, tự viết hoa) | chuỗi |
| Email | `BatGuiEmail` | `true`/`false` |

- `nhom` và quy tắc kiểm tra của từng khóa khai báo một lần trong `Common/KhoaCauHinh.cs` (mở rộng từ step 01).
- Khóa lạ → 400.

## 2. Frontend

| Màn hình | Route | Nội dung |
|---|---|---|
| M28a Danh sách sân | `/admin/san` | Bộ lọc loại/trạng thái + tìm kiếm; bảng: ảnh nhỏ, Tên, Loại, Giá/khung, Trạng thái (badge), Số ảnh, Thao tác; nút "Thêm sân" |
| M28b Form sân | `/admin/san/tao-moi`, `/admin/san/:id` | Cột trái: form (tên, loại, giá – ô số định dạng `300.000`, trạng thái, mô tả). Cột phải (chỉ khi sửa): **quản lý ảnh**: khu kéo-thả / chọn nhiều file, xem trước + kiểm tra dung lượng/định dạng phía client, lưới ảnh có nút "Đặt đại diện" (huy hiệu ★), "Xóa", mũi tên ← → đổi thứ tự. Đổi trạng thái khi `soDonSapToi > 0` → toast cảnh báo kèm số đơn |
| M31 Cấu hình | `/admin/cau-hinh` | Form chia 5 thẻ theo nhóm. Mỗi thẻ có nút "Lưu" riêng, chỉ gửi các khóa đã đổi (`dirtyFields`). Lưu xong → invalidate `['cau-hinh']` để header/footer khách cập nhật |

Files:
- `src/api/sanApi.ts`, `src/api/cauHinhApi.ts`.
- `src/hooks/{useSan,useCauHinh}.ts`.
- `src/components/san/QuanLyAnhSan.tsx`, `src/components/ui/OTien.tsx` (ô nhập tiền dùng lại ở step 07–08).
- Upload dùng `FormData` qua axios, kèm thanh tiến trình (`onUploadProgress`).

## 3. Thứ tự làm

1. BE CRUD sân.
2. BE upload/xóa/đại diện/thứ tự ảnh + `LuuTruAnhService` + giới hạn kích thước.
3. BE cấu hình (kiểm tra theo khóa, CH1, xóa cache).
4. FE M28a, M28b (form trước, ảnh sau).
5. FE M31.
6. Cập nhật `nginx.conf`.
7. Kiểm thử, ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-04-01 | Thêm sân "Sân C1", loại 7 người, 550.000 | 201 |
| TC-04-02 | Thêm sân trùng tên "Sân A1" | 409 |
| TC-04-03 | Thêm sân `giaThue = -1` / `loaiSanId` không tồn tại | 400 / 400 |
| TC-04-04 | Upload 2 ảnh JPG hợp lệ cho C1 | 201; ảnh 1 là đại diện; file tồn tại trong volume; mở `/uploads/san/...` được qua proxy |
| TC-04-05 | Upload file `.txt` đổi đuôi thành `.jpg` | 400 sai định dạng (magic bytes); không lưu file nào |
| TC-04-06 | Upload ảnh 3 MB | 400 vượt 2 MB |
| TC-04-07 | Upload khi sân đã có 10 ảnh | 400 |
| TC-04-08 | Đặt ảnh 2 làm đại diện | 204; chỉ ảnh 2 có `laAnhDaiDien = true` |
| TC-04-09 | Xóa ảnh đại diện | 204; ảnh còn lại thành đại diện; file vật lý bị xóa |
| TC-04-10 | Xóa sân C1 (chưa có đơn) | 204; thư mục ảnh của sân bị xóa |
| TC-04-11 | `PUT /quan-ly/cau-hinh` `{ "SoGioDuocHuy": "3" }` rồi `GET /api/cau-hinh/cong-khai` | 200; công khai trả `soGioDuocHuy: 3` ngay (đã xóa cache) |
| TC-04-12 | `PUT` `{ "GioMoCua": "07:00" }` (khung 05:30 đang tồn tại) | 400 nêu khung 05:30 nằm ngoài giờ mở cửa |
| TC-04-13 | `PUT` `{ "SoDienThoai": "123" }` / `{ "KhoaLa": "x" }` | 400 / 400 |
| TC-04-14 | Gọi API sân/cấu hình quản trị bằng token nhân viên | 403 |
| TC-04-15 | *(chạy lại ở step 06)* Xóa sân đã có đơn | 409 BR10 |

## 5. Checklist giao diện

- [ ] Danh sách sân có ảnh thu nhỏ; lọc theo loại và trạng thái
- [ ] Thêm sân → chuyển tới trang sửa để upload ảnh
- [ ] Kéo-thả nhiều ảnh, thấy tiến trình; file sai/to bị chặn ngay ở client kèm lý do
- [ ] Đặt đại diện, xóa, đổi thứ tự cập nhật ngay; xóa ảnh có hộp thoại xác nhận
- [ ] Ô giá hiển thị phân cách nghìn, nhập phím số bình thường
- [ ] M31: sửa tên cơ sở → lưu → header trang khách đổi tên (mở tab khác, reload)
- [ ] M31: nhập giờ mở cửa sai → lỗi hiện dưới ô

## 6. Khác với thiết kế

- Thêm endpoint đổi thứ tự ảnh.
- `PUT cau-hinh` nhận từng phần (chỉ khóa đã đổi), thay vì gửi "toàn bộ cấu hình".
- Bỏ phần VietQR khỏi nhóm chuyển khoản (G5).

## 7. File thay đổi dự kiến

```
backend: Controllers/{QuanLySan,QuanLyCauHinh}Controller.cs, Services/{San,LuuTruAnh,QuanLyCauHinh}Service.cs,
         Models/Dtos/San/*.cs, Models/Dtos/CauHinh/*.cs (mới); Common/KhoaCauHinh.cs, Program.cs (sửa)
frontend: src/pages/admin/{DanhSachSan,FormSan,CauHinh}.tsx, src/components/san/QuanLyAnhSan.tsx,
          src/components/ui/OTien.tsx, src/api/{sanApi,cauHinhApi}.ts, src/hooks/{useSan,useCauHinh}.ts (mới);
          src/routes/router.tsx (sửa)
frontend/quanlysanbong-web/nginx.conf (sửa: client_max_body_size)
```

## 8. Gợi ý commit

```
san-cau-hinh: quản lý sân, thư viện ảnh và cấu hình hệ thống

- Admin CRUD sân (trạng thái, giá), chặn xóa sân đã có đơn
- Upload nhiều ảnh (kiểm tra định dạng bằng magic bytes, ≤ 2 MB, ≤ 10 ảnh),
  đặt ảnh đại diện, đổi thứ tự, xóa ảnh kèm file
- Trang cấu hình hệ thống theo nhóm, kiểm tra kiểu từng khóa, xóa cache khi lưu
```
