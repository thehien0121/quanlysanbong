# STEP 03 – LOẠI SÂN & KHUNG GIỜ

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 01 · **UC:** UC14, UC16 · **Chức năng:** F18, F20 · **Màn hình:** M27, M29

**Mục tiêu:** Admin quản lý danh mục loại sân và khung giờ. Lịch trống và đặt sân ở các step sau dựa trên hai danh mục này.

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR01 | Mỗi khung dài đúng 90 phút, nằm trong `[GioMoCua, GioDongCua]` và không chồng lấn khung khác (kể cả khung đang tắt) |
| BR10 | Không xóa cứng khung giờ đã phát sinh đơn: chỉ được **tắt** |
| DM1 | Tên loại sân là duy nhất (409). Xóa loại sân còn sân → 409 "Còn N sân thuộc loại này" |
| DM2 *(mặc định)* | Khung đã có đơn: **không được đổi giờ bắt đầu** (409), chỉ được bật/tắt. Lý do: đổi giờ sẽ làm sai lịch sử đơn |
| DM3 | Tắt khung: các đơn đã đặt vào khung đó vẫn giữ nguyên; chỉ chặn đặt mới (BR02). Response trả thêm `soDonSapToi` để FE cảnh báo |

Kiểm tra chồng lấn: `a.GioBatDau < b.GioKetThuc && b.GioBatDau < a.GioKetThuc`. Mọi khung nằm gọn trong ngày (giờ đóng cửa ≤ 23:59), nên không có trường hợp vắt qua nửa đêm.

## 1. Backend

### 1.1. Endpoint

**Công khai** – `DanhMucController`

| Method | URL | Kết quả |
|---|---|---|
| GET | `/api/loai-san` | `[{ id, tenLoai, soNguoiMoiDoi, moTa }]` sắp theo `SoNguoiMoiDoi` |
| GET | `/api/khung-gio` | Khung **đang bật**: `[{ id, gioBatDau, gioKetThuc }]` sắp theo giờ |

**Quản trị** – `QuanLyLoaiSanController` (`api/quan-ly/loai-san`), `QuanLyKhungGioController` (`api/quan-ly/khung-gio`), `[Authorize(Roles = Admin)]`

| Method | URL | Body | Kết quả |
|---|---|---|---|
| GET | `/quan-ly/loai-san` | – | `[{ id, tenLoai, soNguoiMoiDoi, moTa, soSan }]` |
| POST | `/quan-ly/loai-san` | `{ tenLoai (2–50), soNguoiMoiDoi (1–20), moTa? (≤255) }` | 201 |
| PUT | `/quan-ly/loai-san/{id}` | như POST | 200 · 404 · 409 trùng tên |
| DELETE | `/quan-ly/loai-san/{id}` | – | 204 · 409 còn sân |
| GET | `/quan-ly/khung-gio` | – | `[{ id, gioBatDau, gioKetThuc, kichHoat, soDon, soDonSapToi }]` (cả khung tắt) |
| POST | `/quan-ly/khung-gio` | `{ gioBatDau: "HH:mm", kichHoat = true }` | 201; server tự tính `gioKetThuc = +90 phút`. Vi phạm BR01 → 400 (nêu khung bị chồng) |
| PUT | `/quan-ly/khung-gio/{id}` | `{ gioBatDau, kichHoat }` | 200 · vi phạm DM2 → 409 · BR01 → 400 |
| DELETE | `/quan-ly/khung-gio/{id}` | – | 204 · đã có đơn → 409 "Khung đã có N đơn, hãy tắt thay vì xóa" |

- `soDon` = số `ChiTietDatSan` của khung.
- `soDonSapToi` = số chi tiết có `ConHieuLuc = 1` và `NgayDa ≥ hôm nay`.

### 1.2. Service

- `LoaiSanService`, `KhungGioService` (interface + class).
- Giờ mở/đóng cửa lấy qua `ICauHinhService.LayGioAsync`.
- `gioBatDau` phải là bội số 5 phút (mặc định), để lưới lịch gọn.
- Hằng `KhungGio.SoPhut = 90` đã có từ GĐ 3.

## 2. Frontend

| Màn hình | Route | Nội dung |
|---|---|---|
| M27 Loại sân | `/admin/loai-san` | `BangDuLieu`: Tên loại, Số người/đội, Mô tả, Số sân, Thao tác (Sửa, Xóa). Modal thêm/sửa. Nút Xóa bị vô hiệu kèm tooltip khi `soSan > 0` |
| M29 Khung giờ | `/admin/khung-gio` | Thanh "Giờ mở cửa 05:30 – 22:00" (từ cấu hình). Bảng: Khung (05:30 – 07:00), Trạng thái (công tắc bật/tắt), Số đơn, Thao tác. Modal thêm/sửa chỉ có **ô giờ bắt đầu** (`<input type="time" step="300">`) và dòng xem trước "Kết thúc lúc 07:00". Tắt khung có `soDonSapToi > 0` → hộp thoại cảnh báo trước khi tắt |

Files: `src/api/danhMucApi.ts`, `src/hooks/{useLoaiSan,useKhungGio}.ts`, `src/types/danhMuc.ts`. Phía FE kiểm tra sơ bộ (chồng lấn, giờ mở cửa) chỉ để báo sớm; server luôn kiểm tra lại.

## 3. Thứ tự làm

1. BE loại sân (công khai + quản trị).
2. BE khung giờ + kiểm tra BR01/DM2/BR10.
3. FE M27.
4. FE M29.
5. Kiểm thử, ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-03-01 | `GET /api/loai-san` không token | 200, 2 loại theo seed |
| TC-03-02 | Thêm loại "Sân 11 người", 11 | 201 |
| TC-03-03 | Thêm loại trùng tên "Sân 5 người" | 409 |
| TC-03-04 | Thêm loại `soNguoiMoiDoi = 0` | 400 lỗi trường |
| TC-03-05 | Xóa loại "Sân 5 người" (đang có 3 sân) | 409 "Còn 3 sân thuộc loại này" |
| TC-03-06 | Xóa loại của TC-03-02 | 204 |
| TC-03-07 | Thêm khung 21:00 (kết thúc 22:30 > giờ đóng 22:00) | 400 vượt giờ đóng cửa |
| TC-03-08 | Thêm khung 06:00 (chồng 05:30–07:00) | 400 nêu khung bị chồng |
| TC-03-09 | Thêm khung 05:00 (trước giờ mở 05:30) | 400 |
| TC-03-10 | Tắt khung 20:30 → `GET /api/khung-gio` | 200 cho thao tác tắt; danh sách công khai không còn 20:30; danh sách quản trị vẫn có (`kichHoat: false`) |
| TC-03-11 | Xóa khung 20:30 (chưa có đơn), rồi thêm lại khung 20:30 | Xóa 204; thêm lại 201, kết thúc 22:00 |
| TC-03-12 | Gọi API quản trị bằng token nhân viên | 403 |
| TC-03-13 | *(chạy lại ở step 06)* Đổi giờ / xóa khung đã có đơn | 409 (DM2 / BR10) |

## 5. Checklist giao diện

- [ ] M27: thêm/sửa/xóa có toast; lỗi trùng tên hiện dưới ô tên; nút xóa bị vô hiệu khi còn sân
- [ ] M29: nhập giờ bắt đầu → xem trước giờ kết thúc; lỗi chồng lấn hiện rõ khung bị chồng
- [ ] M29: công tắc bật/tắt đổi ngay (optimistic) và trả lại trạng thái cũ nếu API lỗi
- [ ] Nhân viên không thấy 2 mục menu này; gõ URL thì bị chuyển tới `/403`

## 6. Khác với thiết kế

- Thêm `GET /api/khung-gio` dạng công khai (thiết kế đã có).
- `soDon`/`soDonSapToi` trong DTO quản trị để FE cảnh báo.
- DM2 và quy tắc bội số 5 phút là bổ sung.

## 7. File thay đổi dự kiến

```
backend: Controllers/{DanhMuc,QuanLyLoaiSan,QuanLyKhungGio}Controller.cs, Services/{LoaiSan,KhungGio}Service.cs,
         Models/Dtos/DanhMuc/*.cs (mới), Program.cs (DI)
frontend: src/pages/admin/{LoaiSan,KhungGio}.tsx, src/api/danhMucApi.ts, src/hooks/{useLoaiSan,useKhungGio}.ts,
          src/types/danhMuc.ts (mới), src/routes/router.tsx (sửa)
```

## 8. Gợi ý commit

```
danh-muc: quản lý loại sân và khung giờ

- API công khai loại sân, khung giờ đang bật
- Admin CRUD loại sân (chặn trùng tên, chặn xóa khi còn sân)
- Admin CRUD khung giờ 90 phút: kiểm tra giờ mở cửa, chồng lấn,
  chặn đổi giờ/xóa khung đã có đơn (chỉ cho tắt)
```
