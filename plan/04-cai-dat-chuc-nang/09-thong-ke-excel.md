# STEP 09 – THỐNG KÊ & XUẤT EXCEL

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 08 · **UC:** UC19 · **Chức năng:** F23, F24 · **Màn hình:** M32

**Mục tiêu:**
- Admin xem doanh thu và hiệu suất sử dụng sân theo khoảng ngày, bằng thẻ số liệu và biểu đồ.
- Admin xuất file Excel để báo cáo.

## 0. Định nghĩa số liệu

Tất cả lọc theo khoảng `[tuNgay, denNgay]` (bao gồm hai đầu).

| Chỉ số | Công thức | Lọc theo |
|---|---|---|
| Doanh thu | Σ `HoaDon.TongTien` (gồm phần cọc đã thu trước) | `HoaDon.NgayLap` |
| Số đơn theo trạng thái | Đếm `DatSan` theo `TrangThai` | `DatSan.NgayDa` |
| Tỷ lệ hủy | (DaHuy + KhongDen) ÷ tổng đơn | `NgayDa` |
| Tỷ lệ lấp đầy | Số `ChiTietDatSan` có `ConHieuLuc = 1` ÷ (số sân HoatDong × số khung đang bật × số ngày) | `ChiTietDatSan.NgayDa` |
| Theo sân | Doanh thu (hóa đơn của đơn thuộc sân), số khung đã đặt, tỷ lệ lấp đầy = khung đã đặt ÷ (số khung bật × số ngày) | như trên |
| Theo khung giờ | Số lượt đặt mỗi khung (`ConHieuLuc = 1`) | `NgayDa` |
| Theo nguồn *(mặc định)* | Số đơn Online / TaiQuay | `NgayDa` |

- **Giới hạn đã biết** (ghi vào báo cáo): mẫu số của tỷ lệ lấp đầy dùng **số sân/khung hiện tại**, không theo lịch sử bật/tắt. Đây là đơn giản hóa hợp lý cho đồ án.
- Ràng buộc tham số: `tuNgay ≤ denNgay`, khoảng tối đa 366 ngày → nếu vi phạm trả 400. Mặc định là từ đầu tháng hiện tại đến hôm nay.

## 1. Backend

### 1.1. Endpoint – `ThongKeController` (`api/quan-ly/thong-ke`, các action dưới đây chỉ Admin)

| Method | URL | Kết quả |
|---|---|---|
| GET | `/tong-quan?tuNgay=&denNgay=` | `{ doanhThu, soDon, soDonTheoTrangThai: {..}, soDonTheoNguon: {..}, tyLeHuy, tyLeLapDay, soKhachMoi, soSanhKyTruoc: { doanhThu: +12.5 } }` |
| GET | `/doanh-thu-theo-ngay?tuNgay=&denNgay=` | `[{ ngay, doanhThu, soHoaDon }]`, **đủ mọi ngày** (ngày không có doanh thu = 0) |
| GET | `/theo-san?tuNgay=&denNgay=` | `[{ sanId, tenSan, loaiSan, doanhThu, soKhungDaDat, tyLeLapDay }]` sắp theo doanh thu giảm dần |
| GET | `/theo-khung-gio?tuNgay=&denNgay=` | `[{ khungGioId, gioBatDau, gioKetThuc, soLuotDat }]` theo giờ |
| GET | `/xuat-excel?tuNgay=&denNgay=` | File `.xlsx`, tên `ThongKe_yyyyMMdd_yyyyMMdd.xlsx` |

- `soKhachMoi` = số `KhachHang` có `NgayTao` trong khoảng.
- `soSanhKyTruoc` so với khoảng liền trước có cùng độ dài *(mặc định)*.
- Quyền: `thong-ke/hom-nay` (step 07) giữ NV + AD; 5 endpoint trên đặt `[Authorize(Roles = Admin)]` ở cấp action.

### 1.2. Service – `ThongKeService`

- Gom nhóm bằng LINQ (`GroupBy` → `Select`) để EF dịch sang SQL `GROUP BY`. Chỉ truy vấn `AsNoTracking`.
- Điền đủ ngày trống làm trong bộ nhớ.
- Kiểm chứng: mỗi chỉ số có một câu SQL thuần tương ứng, chạy bằng `docker compose exec mysql mysql ...` để đối chiếu. Các câu SQL này được ghi vào phụ lục test case.

### 1.3. Xuất Excel – `Services/XuatExcelService.cs` (ClosedXML)

| Sheet | Nội dung |
|---|---|
| Tổng quan | Tên cơ sở, khoảng ngày, thời điểm xuất, người xuất; bảng chỉ số chính |
| Theo ngày | Ngày · Số hóa đơn · Doanh thu; dòng tổng |
| Theo sân | Sân · Loại · Doanh thu · Số khung · Tỷ lệ lấp đầy (%) |
| Hóa đơn | Mã HĐ · Mã đơn · Ngày lập · Khách · SĐT · Sân · Ngày đá · Tổng · Cọc · Đã thu · Hình thức · NV lập |

Định dạng:
- Hàng tiêu đề đậm, nền brand nhạt, cố định (freeze) hàng đầu.
- Cột tiền `#,##0`, cột tỷ lệ `0.0%`, ngày `dd/MM/yyyy`.
- `AdjustToContents()`; có AutoFilter ở sheet Hóa đơn.

Controller trả `File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", tenFile)`. CORS cần `WithExposedHeaders("Content-Disposition")` để FE đọc được tên file (bản dev qua proxy không cần, nhưng thêm cho chắc).

## 2. Frontend – M32 Thống kê (`/admin/thong-ke`)

> Trước khi viết biểu đồ: đọc skill **dataviz** để chọn dạng biểu đồ, bảng màu và trình bày thẻ KPI thống nhất.

- **Thanh bộ lọc:** chọn nhanh (Hôm nay · 7 ngày · Tháng này · Tháng trước · 30 ngày · Năm nay) + 2 ô ngày tùy chọn; nút **Xuất Excel**. Khoảng ngày giữ trên URL.
- **Hàng thẻ KPI:** Doanh thu (kèm % so với kỳ trước, mũi tên ↑↓), Số đơn, Tỷ lệ lấp đầy, Tỷ lệ hủy.
- **Biểu đồ (Recharts):**

| Biểu đồ | Loại | Ghi chú |
|---|---|---|
| Doanh thu theo ngày | `AreaChart`/`LineChart` | Trục Y rút gọn (`1,2tr`), tooltip đầy đủ `1.200.000 ₫` |
| Doanh thu theo sân | `BarChart` ngang | Kèm bảng nhỏ: số khung, tỷ lệ lấp đầy |
| Khung giờ đông khách | `BarChart` dọc | Tô đậm 3 khung cao nhất |
| Đơn theo trạng thái | Thanh xếp chồng 100% hoặc donut | Màu theo `trangThai.ts` (step 01) |

- Mỗi biểu đồ có trạng thái đang tải và trạng thái rỗng ("Chưa có dữ liệu trong khoảng này").
- **Xuất Excel:** `api.get(..., { responseType: 'blob' })` → tạo link tải. Không dùng `<a href>` trực tiếp, vì cần header Authorization. Trong lúc tải nút ở trạng thái đang xử lý.
- Dữ liệu kiểm thử: đơn và hóa đơn sinh ra từ step 06–08. Dữ liệu demo nhiều (150–200 đơn trong 2 tháng) làm ở **GĐ 5** để biểu đồ đẹp khi quay video.

Files:
- `src/api/thongKeApi.ts`, `src/hooks/useThongKe.ts`, `src/types/thongKe.ts`.
- `src/components/thongKe/{BoLocKhoangNgay,TheKpi,BieuDoDoanhThu,BieuDoTheoSan,BieuDoKhungGio,BieuDoTrangThai}.tsx`.
- `src/pages/admin/ThongKe.tsx`, `src/utils/taiFile.ts`.

## 3. Thứ tự làm

1. BE: cài `ClosedXML`; viết `ThongKeService` (4 truy vấn), đối chiếu bằng SQL.
2. BE: `XuatExcelService` + endpoint xuất.
3. FE: đọc skill dataviz → bộ lọc + KPI → 4 biểu đồ → xuất Excel.
4. Kiểm thử, ghi test case (kèm SQL đối chiếu).

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-09-01 | `tong-quan` tháng này | `doanhThu` = SQL `SELECT SUM(TongTien) FROM HoaDon WHERE DATE(NgayLap) BETWEEN …` |
| TC-09-02 | `soDonTheoTrangThai` | Khớp SQL `GROUP BY TrangThai` theo `NgayDa` |
| TC-09-03 | `tyLeLapDay` cho khoảng 1 ngày có 3 khung đã đặt, 5 sân × 11 khung | = 3/55 ≈ 0.0545 |
| TC-09-04 | `doanh-thu-theo-ngay` khoảng 7 ngày | Đúng 7 phần tử, ngày không có doanh thu = 0 |
| TC-09-05 | `theo-san` | Tổng doanh thu các sân = `doanhThu` tổng quan |
| TC-09-06 | `theo-khung-gio` | Tổng `soLuotDat` = số chi tiết `ConHieuLuc = 1` trong khoảng |
| TC-09-07 | `tuNgay > denNgay` / khoảng 400 ngày / ngày sai định dạng | 400 / 400 / 400 |
| TC-09-08 | Gọi bằng token nhân viên (`tong-quan`, `xuat-excel`) | 403; `hom-nay` vẫn 200 |
| TC-09-09 | `xuat-excel` | 200, content-type xlsx; mở bằng Excel có đủ 4 sheet; số liệu khớp với API |
| TC-09-10 | Khoảng không có dữ liệu | Các chỉ số = 0, không lỗi chia cho 0; Excel vẫn tạo được |

## 5. Checklist giao diện

- [ ] Chọn nhanh các khoảng ngày → số liệu và biểu đồ cập nhật; URL giữ khoảng ngày
- [ ] Thẻ KPI có % so với kỳ trước, màu xanh/đỏ theo tăng/giảm
- [ ] Tooltip biểu đồ định dạng tiền Việt; trục không bị chữ đè
- [ ] Khoảng không có dữ liệu hiển thị trạng thái rỗng gọn gàng
- [ ] Xuất Excel tải đúng tên file; mở trong Excel đúng định dạng tiền/ngày/%
- [ ] Nhân viên không thấy mục Thống kê; gõ URL thì bị chuyển tới `/403`

## 6. Khác với thiết kế

- Thêm thống kê theo nguồn đặt, số khách mới, so sánh với kỳ trước.
- Excel có thêm sheet "Hóa đơn" (thiết kế ghi "Danh sách hóa đơn", trùng ý).

## 7. File thay đổi dự kiến

```
backend: QuanLySanBong.Api.csproj (+ClosedXML), Services/{ThongKe (sửa),XuatExcel}Service.cs,
         Controllers/ThongKeController.cs (sửa), Models/Dtos/ThongKe/*.cs, Program.cs (CORS exposed header)
frontend: src/pages/admin/ThongKe.tsx, src/components/thongKe/*.tsx, src/api/thongKeApi.ts,
          src/hooks/useThongKe.ts, src/types/thongKe.ts, src/utils/taiFile.ts (mới); src/routes/router.tsx (sửa)
```

## 8. Gợi ý commit

```
thong-ke: thống kê doanh thu, lấp đầy và xuất Excel

- API tổng quan (doanh thu, đơn theo trạng thái/nguồn, tỷ lệ hủy, tỷ lệ lấp đầy,
  so sánh kỳ trước), doanh thu theo ngày, theo sân, theo khung giờ
- Xuất Excel 4 sheet bằng ClosedXML (định dạng tiền, %, ngày, freeze, filter)
- Trang thống kê: bộ lọc khoảng ngày, thẻ KPI, 4 biểu đồ Recharts, tải file Excel
```
