# STEP 08 – THANH TOÁN & HÓA ĐƠN

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 07 · **UC:** UC13 · **Chức năng:** F16 · **Màn hình:** M25, bổ sung M07 / M23

**Mục tiêu:**
- Nhân viên thu tiền và lập hóa đơn, có trừ tiền cọc.
- In hóa đơn khổ K80.
- Khách xem hóa đơn trong chi tiết đơn của mình.

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR06 | `SoTienThanhToan = TongTien − TienCoc` |
| TT1 | Thanh toán khi đơn ở trạng thái *Đã xác nhận* hoặc *Đã nhận sân* và **chưa có hóa đơn**. Có hóa đơn rồi → 409 (thêm chốt chặn: unique `HoaDon.DatSanId`) |
| TT2 *(mặc định)* | Thanh toán đơn *Đã xác nhận* (chuyển thẳng sang *Hoàn thành*, tức nhận sân + thanh toán cùng lúc) phải thỏa mốc nhận sân của BR14 (từ 30 phút trước khung sớm nhất), và ghi luôn `ThoiGianNhanSan` |
| TT3 | `MaHoaDon = "HD" + NgayLap:yyMMdd + Id:D4`. `TongTien`, `TienCoc` được **sao chép** từ đơn lúc lập; `NgayLap = BayGio` (dùng cho thống kê doanh thu) |
| TT4 | Hóa đơn không sửa, không xóa (không có endpoint). Muốn điều chỉnh thì ghi vào "Hướng phát triển" |
| TT5 | Đơn đã *Hoàn thành* không hủy được (`CoTheChuyen` của step 06 đã chặn) |

## 1. Backend

### 1.1. Endpoint

| Method | URL | Quyền | Body | Kết quả |
|---|---|---|---|---|
| POST | `/api/quan-ly/dat-san/{id}/thanh-toan` | NV | `{ hinhThucThanhToan: TienMat\|ChuyenKhoan, ghiChu? (≤255) }` | 201 `HoaDonResponse` · 400 sai trạng thái/chưa tới giờ · 409 đã có hóa đơn |
| GET | `/api/quan-ly/hoa-don/{id}` | NV | – | `HoaDonResponse` (để in) |
| GET | `/api/quan-ly/hoa-don` | NV | `tuNgay?`, `denNgay?`, `hinhThuc?`, `tuKhoa?`, `trang` | Danh sách hóa đơn *(mặc định – nhỏ, giúp đối soát cuối ngày; step 09 dùng lại để xuất Excel)* |

```jsonc
// HoaDonResponse
{ "id": 12, "maHoaDon": "HD2612100012", "ngayLap": "2026-12-10T19:05:00",
  "datSan": { "id": 125, "maDon": "DS2612060125", "tenSan": "Sân A2", "loaiSan": "Sân 5 người", "ngayDa": "2026-12-10",
              "khungGio": [{ "gioBatDau": "17:30", "gioKetThuc": "19:00", "donGia": 300000 }] },
  "khachHang": { "hoTen": "Nguyễn Văn A", "soDienThoai": "0901234567" },
  "tongTien": 600000, "tienCoc": 100000, "soTienThanhToan": 500000,
  "hinhThucThanhToan": "TienMat", "ghiChu": null, "nhanVien": "Nhân viên 1",
  "coSo": { "tenCoSo": "Sân bóng TH", "diaChi": "...", "soDienThoai": "0909111222" } }
```

- `GET /quan-ly/dat-san/{id}` (step 07) và `GET /dat-san/cua-toi/{id}` (step 06) điền thêm trường `hoaDon`: `{ id, maHoaDon, ngayLap, soTienThanhToan, hinhThucThanhToan }`.
- `thaoTacHopLe` thêm `"ThanhToan"`.
- `thong-ke/hom-nay` tính `doanhThuHomNay = Σ HoaDon.TongTien` có `NgayLap` = hôm nay.

### 1.2. `HoaDonService.ThanhToanAsync` – trình tự

1. Tải đơn + chi tiết + khung → kiểm tra TT1, TT2.
2. `BeginTransaction`:
   - Cập nhật có điều kiện `DatSan.TrangThai → HoanThanh` (+ `ThoiGianNhanSan` nếu null). Nếu 0 dòng bị ảnh hưởng → 409.
   - Thêm `HoaDon` → `SaveChanges` → gán `MaHoaDon` → `SaveChanges` → `Commit`.
   - Lỗi 1062 (trùng `DatSanId`) → 409 "Đơn đã được thanh toán".
3. Không gửi email *(mặc định: tránh spam; có thể bổ sung "email cảm ơn" ở hướng phát triển)*.

## 2. Frontend

| Màn hình | Route | Nội dung |
|---|---|---|
| M23 (bổ sung) | `/admin/dat-san/:id` | Nút **Thanh toán** (theo `thaoTacHopLe`) mở modal. Modal: tổng tiền, đã cọc, **còn phải trả** (chữ lớn), chọn hình thức (2 nút lớn: Tiền mặt / Chuyển khoản; chọn Chuyển khoản thì hiện số TK của sân), ghi chú, nút "Xác nhận thanh toán". Xong → chuyển tới M25 kèm `?in=1`. Đơn đã có hóa đơn: thẻ "Hóa đơn HD…" + nút "Xem / In lại" |
| M25 Hóa đơn | `/admin/hoa-don/:id` | Trang **riêng, không dùng AdminLayout**, vẫn nằm trong ProtectedRoute NV/AD. Thanh công cụ (ẩn khi in): ← Quay lại đơn, 🖨 In. Có `?in=1` thì tự gọi `window.print()` sau khi tải xong |
| M07 (bổ sung) | `/tai-khoan/don-dat/:id` | Thẻ "Đã thanh toán": mã hóa đơn, ngày, số tiền, hình thức. Khách không có trang in |
| Danh sách hóa đơn | `/admin/hoa-don` | Bảng: Mã HĐ, Mã đơn, Khách, Ngày lập, Tổng, Cọc, Đã thu, Hình thức, NV lập. Lọc khoảng ngày + hình thức; tổng cộng ở chân bảng. Thêm mục menu "Hóa đơn" (nhóm Nghiệp vụ) |

### 2.1. Mẫu in K80 – `src/components/hoaDon/HoaDonK80.tsx` + `src/styles/in-k80.css`

```css
@page { size: 80mm auto; margin: 3mm; }
@media print { body * { visibility: hidden } .vung-in, .vung-in * { visibility: visible } .vung-in { position: absolute; left: 0; top: 0; width: 74mm } }
```

- Màn hình: khối rộng 80mm căn giữa, có bóng đổ, nhìn giống tờ hóa đơn.
- Font in: system mono hoặc sans 11–12px, đen trắng, ngăn cách bằng đường gạch `- - -`.
- Nội dung từ trên xuống:
  - Tên cơ sở (đậm, căn giữa), địa chỉ, SĐT.
  - **HÓA ĐƠN THANH TOÁN**, mã HĐ, ngày giờ lập, NV lập.
  - Khách + SĐT.
  - Sân + ngày đá, bảng khung (giờ · đơn giá).
  - Tổng tiền, đã cọc, **CÒN PHẢI TRẢ**, hình thức.
  - Ghi chú; "Cảm ơn quý khách – hẹn gặp lại!".
- Tiền dùng `dinhDangTien` (step 03 GĐ 3).

Files:
- `src/api/hoaDonApi.ts`, `src/hooks/useHoaDon.ts`, `src/types/hoaDon.ts`.
- `src/components/hoaDon/{ModalThanhToan,HoaDonK80}.tsx`.
- `src/pages/admin/{InHoaDon,DanhSachHoaDon}.tsx`.

## 3. Thứ tự làm

1. BE `HoaDonService` + endpoint thanh toán.
2. BE GET hóa đơn + danh sách.
3. BE thêm `hoaDon` vào 2 DTO chi tiết đơn, `thaoTacHopLe`, doanh thu hôm nay.
4. FE modal thanh toán ở M23.
5. FE M25 + CSS in (thử in ra PDF bằng "Microsoft Print to PDF" với khổ tùy chỉnh 80mm).
6. FE M07 bổ sung, danh sách hóa đơn.
7. Kiểm thử, ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-08-01 | Thanh toán đơn `DaNhanSan` (tổng 600k, cọc 100k), Tiền mặt | 201; `soTienThanhToan = 500000`; đơn `HoanThanh`; `maHoaDon` dạng `HD…` |
| TC-08-02 | Thanh toán lại đơn TC-08-01 | 409 hoặc 400 (đơn đã hoàn thành) |
| TC-08-03 | Hai request thanh toán đồng thời cho cùng một đơn | Đúng 1 hóa đơn được tạo; request còn lại 409 |
| TC-08-04 | Thanh toán đơn `DaXacNhan` hôm nay, trong mốc nhận sân, Chuyển khoản | 201; đơn `HoanThanh`, `ThoiGianNhanSan` được ghi |
| TC-08-05 | Thanh toán đơn `DaXacNhan` ngày mai | 400 chưa tới giờ (TT2) |
| TC-08-06 | Thanh toán đơn `ChoXacNhan` / `DaHuy` / `KhongDen` | 400 sai trạng thái |
| TC-08-07 | `hinhThucThanhToan = "Momo"` | 400 |
| TC-08-08 | Gọi thanh toán bằng token khách | 403 |
| TC-08-09 | `GET /quan-ly/hoa-don/{id}` | Đủ thông tin cơ sở, khung, tiền, NV lập |
| TC-08-10 | Khách `GET /dat-san/cua-toi/{id}` đơn đã thanh toán | Có `hoaDon` (không lộ tên nhân viên) |
| TC-08-11 | Hủy đơn `HoanThanh` (khách và NV) | 400 |
| TC-08-12 | `GET /quan-ly/thong-ke/hom-nay` sau TC-08-01 | `doanhThuHomNay` tăng đúng `TongTien` của hóa đơn (gồm cả cọc) |
| TC-08-13 | Đơn có cọc = tổng tiền | `soTienThanhToan = 0`, vẫn lập được hóa đơn |

## 5. Checklist giao diện

- [ ] M23: nút Thanh toán chỉ hiện đúng trạng thái/thời điểm; modal hiện "Còn phải trả" lớn, đúng số
- [ ] Chọn Chuyển khoản → hiện số tài khoản sân
- [ ] Thanh toán xong → trang hóa đơn tự mở hộp thoại in; bản in chỉ có hóa đơn (không có menu, nút)
- [ ] In ra PDF khổ 80mm: chữ không tràn lề, dài vừa đủ nội dung
- [ ] Đơn đã thanh toán: M23 có thẻ hóa đơn + "In lại"; M07 phía khách có thẻ "Đã thanh toán"
- [ ] Danh sách hóa đơn lọc theo ngày/hình thức, tổng cộng ở chân bảng đúng
- [ ] Bảng điều khiển: doanh thu hôm nay tăng sau khi thanh toán

## 6. Khác với thiết kế

- Chỉ khổ K80 (G7), bỏ A5.
- Thêm danh sách hóa đơn `/admin/hoa-don` và `GET /api/quan-ly/hoa-don`.
- TT2 quy định thời điểm được thanh toán đơn chưa nhận sân.

## 7. File thay đổi dự kiến

```
backend: Services/HoaDonService.cs, Controllers/QuanLyHoaDonController.cs, Models/Dtos/HoaDon/*.cs (mới);
         Controllers/QuanLyDatSanController.cs, Services/DatSan/*.cs, Services/ThongKeService.cs,
         Models/Dtos/DatSan/*.cs, Program.cs (sửa)
frontend: src/pages/admin/{InHoaDon,DanhSachHoaDon}.tsx, src/components/hoaDon/{ModalThanhToan,HoaDonK80}.tsx,
          src/styles/in-k80.css, src/api/hoaDonApi.ts, src/hooks/useHoaDon.ts, src/types/hoaDon.ts (mới);
          src/pages/admin/ChiTietDon.tsx, src/pages/ChiTietDonCuaToi.tsx, src/layouts/menuAdmin.ts, src/routes/router.tsx (sửa)
```

## 8. Gợi ý commit

```
thanh-toan: thanh toán, lập hóa đơn và in khổ K80

- Thanh toán đơn đã xác nhận/đã nhận sân: trừ cọc, sinh mã HDyyMMddNNNN,
  chuyển Hoàn thành trong transaction, chống thanh toán trùng (409)
- Trang in hóa đơn K80 (window.print, @page 80mm), tự in sau khi thanh toán
- Hiển thị hóa đơn ở chi tiết đơn (nhân viên + khách), danh sách hóa đơn có lọc,
  doanh thu hôm nay trên bảng điều khiển
```
