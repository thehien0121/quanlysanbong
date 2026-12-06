# STEP 07 – XỬ LÝ ĐƠN (NHÂN VIÊN)

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 06 · **UC:** UC09 (NV), UC10, UC11, UC12 · **Chức năng:** F11–F15, F17 · **Màn hình:** M20–M24, M26

**Mục tiêu:** nhân viên vận hành sân trong ngày trên một bộ màn hình:
- Xem tình hình hôm nay và lịch sân.
- Duyệt đơn online (xác nhận kèm cọc / từ chối), đặt tại quầy.
- Nhận sân, đánh dấu không đến, hủy đơn.
- Tra cứu khách hàng.

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR06 | `0 ≤ TienCoc ≤ TongTien`, bội số 1.000 |
| BR08 | Đơn tại quầy tạo thẳng ở trạng thái *Đã xác nhận* (`NguonDat = TaiQuay`, `NguoiXacNhanId` = nhân viên) |
| BR02–BR05, BR15 | Áp dụng cho đặt tại quầy giống đặt online. **BR13 không áp dụng** cho đặt tại quầy |
| BR14 | **Nhận sân**: trạng thái *Đã xác nhận*, `BayGio ≥ BatDauSomNhat − 30 phút` và `BayGio < KetThucMuonNhat`. **Không đến**: trạng thái *Đã xác nhận* và `BayGio ≥ BatDauSomNhat` |
| X1 | **Xác nhận**: chỉ đơn *Chờ xác nhận* và chưa tới giờ bắt đầu sớm nhất. **Từ chối**: đơn *Chờ xác nhận*, lý do bắt buộc |
| X2 | **NV hủy**: đơn *Chờ xác nhận* / *Đã xác nhận*, lý do bắt buộc, **không** bị giới hạn bởi `SoGioDuocHuy` (thiết kế 4.6) |
| X3 | Đặt tại quầy: tìm `KhachHang` theo SĐT. Có → dùng bản ghi đó (họ tên **giữ nguyên** trong DB; response có cờ `tenKhacVoiHoSo` để FE nhắc). Chưa có → tạo `KhachHang` mới, `NguoiDungId = null` |
| X4 | Mọi thao tác đổi trạng thái dùng cập nhật có điều kiện (step 06). Hai nhân viên bấm cùng lúc → người sau nhận 409 |
| X5 | Mỗi thao tác của nhân viên có email cho khách (nếu khách có email): xác nhận, từ chối, hủy bởi sân. Nhận sân và không đến **không** gửi mail |

## 1. Backend

### 1.1. Endpoint – `QuanLyDatSanController` (`api/quan-ly/dat-san`, NV + AD)

| Method | URL | Body / Query | Kết quả |
|---|---|---|---|
| GET | `/api/quan-ly/lich-san` | `ngay`, `loaiSanId?` | Lưới như step 05. Mỗi ô có thêm `datSanId`, `maDon`, `tenKhach`, `trangThaiDon`. **Không giới hạn BR03** khi xem (xem được ngày cũ) |
| GET | `/` | `ngay?`, `tuNgay?`, `denNgay?`, `trangThai?` (nhiều), `nguonDat?`, `sanId?`, `tuKhoa?` (mã đơn / SĐT / tên), `sapXep?` (`ngayDa` \| `ngayTao`), `trang`, `kichThuoc` | `KetQuaPhanTrang<DatSanQuanLyTomTatResponse>` |
| GET | `/{id}` | – | `DatSanQuanLyResponse` = `DatSanResponse` + khách (id, SĐT, email, có tài khoản?), tên người xác nhận/hủy, `hoaDon`, `thaoTacHopLe: ["XacNhan","TuChoi","Huy",...]` (FE dùng để hiện nút) |
| POST | `/` | `{ hoTen, soDienThoai, email?, sanId, ngayDa, khungGioIds, tienCoc, ghiChu? }` | 201 (BR08, X3) · 409 trùng lịch |
| POST | `/{id}/xac-nhan` | `{ tienCoc }` | 200 |
| POST | `/{id}/tu-choi` | `{ lyDo }` | 200 |
| POST | `/{id}/nhan-san` | – | 200 (ghi `ThoiGianNhanSan`) |
| POST | `/{id}/khong-den` | – | 200 |
| POST | `/{id}/huy` | `{ lyDo }` | 200 (`ConHieuLuc = null`) |

`thaoTacHopLe` được tính bằng chính các hàm kiểm tra của `QuyTacDatSan`, nên nút trên FE luôn khớp với điều server cho phép.

### 1.2. Khách hàng – `QuanLyKhachHangController` (`api/quan-ly/khach-hang`, NV + AD)

| Method | URL | Query | Kết quả |
|---|---|---|---|
| GET | `/` | `tuKhoa?` (SĐT/tên), `trang`, `kichThuoc` | `[{ id, hoTen, soDienThoai, email, coTaiKhoan, soDon, lanDatGanNhat }]` |
| GET | `/goi-y?sdt=` | ≥ 3 số | Tối đa 5 khách có SĐT bắt đầu bằng chuỗi nhập, dùng cho tự động điền ở M24 |
| GET | `/{id}` | `trang` | Thông tin khách + thống kê nhỏ (tổng đơn, hoàn thành, hủy, không đến) + danh sách đơn phân trang |

### 1.3. Thống kê hôm nay – `ThongKeController` (bắt đầu lớp, step 09 thêm phần Admin)

| Method | URL | Quyền | Kết quả |
|---|---|---|---|
| GET | `/api/quan-ly/thong-ke/hom-nay` | NV | `{ soDonTheoTrangThai: {...}, soDonChoXacNhan (mọi ngày), soKhungDaDatHomNay, tongKhungHomNay, doanhThuHomNay (0 cho tới step 08), donSapToi: [5 đơn DaXacNhan gần giờ nhất hôm nay] }` |

### 1.4. Service

- `DatSanService` (step 06) thêm `TaoDonTaiQuayAsync`. Nó dùng chung phần lõi với tạo online: hàm private `TaoDonAsync(khachHang, dto, nguon, trangThai)`.
- `XuLyDatSanService`: XacNhan, TuChoi, NhanSan, KhongDen, Huy. Mỗi hàm có cùng trình tự: tải đơn → kiểm tra quy tắc → cập nhật có điều kiện → email.
- Mẫu email: `DonDaXacNhan.cs` (kèm tiền cọc đã nhận), `DonBiTuChoi.cs`, `DonBiHuyBoiSan.cs`.

## 2. Frontend

| Màn hình | Route | Nội dung |
|---|---|---|
| M20 Bảng điều khiển | `/admin` | 4 thẻ số liệu (Chờ xác nhận, Đơn hôm nay, Khung đã đặt x/y, Doanh thu hôm nay). Danh sách **"Cần xử lý"**: đơn chờ xác nhận, gần giờ nhất lên đầu, nút xác nhận / từ chối nhanh ngay trên dòng. Danh sách **"Sắp tới giờ"**: đơn đã xác nhận hôm nay, nút "Nhận sân". Tự làm mới mỗi 60 giây |
| M21 Lịch sân | `/admin/lich-san` | Dùng lại `LuoiLich` với `cheDo="quanLy"`. Chọn ngày tự do (không giới hạn). Ô đã đặt tô màu theo trạng thái đơn, hiện mã đơn + tên khách; bấm → `/admin/dat-san/:id`. Ô trống trong tương lai: chọn được nhiều ô cùng sân → nút "Đặt tại quầy" mở M24 dạng modal, điền sẵn sân/ngày/khung |
| M22 Danh sách đơn | `/admin/dat-san` | Bộ lọc: khoảng ngày đá, trạng thái (chọn nhiều), nguồn, sân, ô tìm kiếm. Bộ lọc giữ trên URL. Bảng: Mã đơn, Khách (tên + SĐT), Sân, Ngày đá + khung, Tổng tiền, Cọc, Nguồn, Trạng thái, Ngày tạo. Bấm dòng → chi tiết. Nút "Đặt tại quầy" |
| M23 Chi tiết đơn | `/admin/dat-san/:id` | Cột trái: thông tin đơn, bảng khung, tiền (tổng/cọc/còn lại), dòng thời gian (dùng lại `DongThoiGianDon`). Cột phải: thẻ khách (link M26) và **thanh thao tác** theo `thaoTacHopLe`. **Xác nhận** mở modal nhập cọc (`OTien`, gợi ý nhanh 0 / 50% / 100%). **Từ chối** và **Hủy** mở `HopThoaiXacNhan` có lý do. **Nhận sân** và **Không đến** mở xác nhận đơn giản. Nút **Thanh toán** để chỗ cho step 08 |
| M24 Đặt tại quầy | `/admin/dat-san/tao-moi` + modal từ M21 | Bước 1 – khách: ô SĐT có gợi ý (debounce 300 ms); chọn gợi ý thì điền tên/email, nếu không thì nhập mới. Bước 2 – lịch: chọn ngày + lưới mini một sân (dùng lại `LuoiLich`). Bước 3: tiền cọc, ghi chú, tóm tắt → "Tạo đơn" → chuyển tới M23 |
| M26 Khách hàng | `/admin/khach-hang`, `/admin/khach-hang/:id` | Danh sách + tìm kiếm + phân trang. Chi tiết: thông tin, 4 số thống kê nhỏ, bảng lịch sử đơn |

- Sidebar: mục "Đơn đặt sân" có **badge số đơn chờ xác nhận**, lấy từ `thong-ke/hom-nay` và làm mới mỗi 60 giây.
- Sau mỗi thao tác: invalidate `['dat-san']`, `['lich-san-quan-ly']`, `['thong-ke','hom-nay']`.
- Files:
  - `src/api/quanLyDatSanApi.ts`, `src/api/khachHangApi.ts`.
  - `src/hooks/{useQuanLyDatSan,useKhachHang,useThongKeHomNay}.ts`.
  - `src/components/datSan/{ThanhThaoTacDon,ModalXacNhanCoc,FormDatTaiQuay,OGoiYKhach}.tsx`.
  - `src/pages/admin/{BangDieuKhien (sửa),LichSanQuanLy,DanhSachDon,ChiTietDon,DatTaiQuay,DanhSachKhachHang,ChiTietKhachHang}.tsx`.

## 3. Thứ tự làm

1. BE `QuyTacDatSan` bổ sung BR14 + `thaoTacHopLe`.
2. BE danh sách/chi tiết đơn quản lý, lịch quản lý.
3. BE 5 thao tác + email.
4. BE đặt tại quầy + khách hàng + `thong-ke/hom-nay`.
5. FE M22 → M23 (thao tác) → M21 → M24 → M26 → M20 → badge sidebar.
6. Kiểm thử, ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-07-01 | Gọi các API `/quan-ly/dat-san` bằng token khách / không token | 403 / 401 |
| TC-07-02 | `GET /quan-ly/dat-san?trangThai=ChoXacNhan&tuKhoa=<SĐT khách>` | Đúng đơn của khách, đúng trạng thái |
| TC-07-03 | Xác nhận đơn chờ, `tienCoc = 100000` | 200 `DaXacNhan`, `TienCoc` lưu, `NguoiXacNhanId` = NV; mail "Đã xác nhận" |
| TC-07-04 | Xác nhận với `tienCoc` > tổng tiền / số âm | 400 / 400 |
| TC-07-05 | Xác nhận lại đơn vừa xác nhận | 400 sai trạng thái |
| TC-07-06 | Hai request xác nhận cùng lúc cho một đơn | Một request 200, request còn lại 409 hoặc 400 |
| TC-07-07 | Từ chối đơn chờ, không có lý do / có lý do | 400 / 200 `DaHuy`, ô được giải phóng, mail "Bị từ chối" |
| TC-07-08 | Nhận sân đơn ngày mai | 400 chưa tới giờ nhận sân (BR14) |
| TC-07-09 | Nhận sân đơn hôm nay, khung bắt đầu trong ≤ 30 phút | 200 `DaNhanSan`, có `ThoiGianNhanSan` |
| TC-07-10 | Không đến với đơn chưa tới giờ bắt đầu / đã qua giờ bắt đầu | 400 / 200 `KhongDen`; ô vẫn là `DaDat` (khung đã bị chiếm) |
| TC-07-11 | NV hủy đơn đã xác nhận ngày mai (dù < X giờ) | 200 `DaHuy`; mail "Bị hủy bởi sân" |
| TC-07-12 | Đặt tại quầy SĐT mới `0987000111` | 201 `DaXacNhan`, `NguonDat = TaiQuay`; có `KhachHang` mới `NguoiDungId = null` |
| TC-07-13 | Đặt tại quầy bằng SĐT của `khach@sanbong.local`, tên khác | 201; đơn gắn với khách cũ; `tenKhacVoiHoSo = true`; khách thấy đơn này trong "Đơn của tôi" |
| TC-07-14 | Đặt tại quầy trùng ô đã đặt | 409 |
| TC-07-15 | Đặt tại quầy cho khách đã có 3 đơn chờ | 201 (BR13 không áp dụng) |
| TC-07-16 | `GET /quan-ly/lich-san?ngay=<ngày mai>` | Ô đã đặt có `maDon`, `tenKhach`, `trangThaiDon` |
| TC-07-17 | `GET /quan-ly/khach-hang/goi-y?sdt=0901` | ≤ 5 khách, SĐT bắt đầu bằng `0901` |
| TC-07-18 | `GET /quan-ly/thong-ke/hom-nay` | Số liệu khớp với truy vấn SQL kiểm chứng |
| TC-07-19 | `thaoTacHopLe` của đơn `ChoXacNhan` ngày mai | `["XacNhan","TuChoi","Huy"]` |

> Quy tắc theo giờ (TC-07-09, 07-10) cần đơn hôm nay ở khung gần giờ hiện tại. Nếu không có khung phù hợp, tạo khung giờ tạm ở trang M29 rồi tắt/xóa sau khi thử.

## 5. Checklist giao diện

- [ ] M20: số liệu đúng; xác nhận nhanh từ danh sách "Cần xử lý" xong thì đơn biến khỏi danh sách
- [ ] Badge số đơn chờ ở sidebar cập nhật sau khi xác nhận/từ chối
- [ ] M21: đổi ngày; ô có màu theo trạng thái, hiện mã đơn + tên; bấm ô đã đặt mở chi tiết; chọn ô trống → đặt tại quầy (đã điền sẵn)
- [ ] M22: lọc kết hợp nhiều điều kiện, tìm theo mã/SĐT/tên; reload trang vẫn giữ bộ lọc
- [ ] M23: chỉ hiện nút hợp lệ; modal cọc có gợi ý 0/50%/100%; thao tác xong badge và dòng thời gian cập nhật
- [ ] M24: gõ SĐT hiện gợi ý; chọn gợi ý thì điền tên; tạo đơn chuyển tới chi tiết
- [ ] M26: tìm khách; chi tiết có lịch sử đơn, bấm được sang đơn
- [ ] Màn hình 1366×768: bảng không vỡ; thu nhỏ thì bảng cuộn ngang

## 6. Khác với thiết kế

- Thêm `GET /quan-ly/khach-hang/goi-y`, trường `thaoTacHopLe`, các bộ lọc `nguonDat`/`sanId`/`sapXep`.
- Lịch quản lý xem được ngày quá khứ.
- Bỏ chuyển "DaXacNhan → HoanThanh" trực tiếp ở step này; step 08 xử lý qua thanh toán.

## 7. File thay đổi dự kiến

```
backend: Controllers/{QuanLyDatSan,QuanLyKhachHang,ThongKe}Controller.cs, Services/DatSan/XuLyDatSanService.cs,
         Services/{KhachHang,ThongKe}Service.cs, Models/Dtos/{DatSan,KhachHang,ThongKe}/*.cs,
         Services/Email/MauEmail/{DonDaXacNhan,DonBiTuChoi,DonBiHuyBoiSan}.cs (mới);
         Services/DatSan/{QuyTacDatSan,DatSanService}.cs, Services/LichSanService.cs, Program.cs (sửa)
frontend: src/pages/admin/{LichSanQuanLy,DanhSachDon,ChiTietDon,DatTaiQuay,DanhSachKhachHang,ChiTietKhachHang}.tsx,
          src/components/datSan/{ThanhThaoTacDon,ModalXacNhanCoc,FormDatTaiQuay,OGoiYKhach}.tsx,
          src/api/{quanLyDatSanApi,khachHangApi}.ts, src/hooks/{useQuanLyDatSan,useKhachHang,useThongKeHomNay}.ts (mới);
          src/pages/admin/BangDieuKhien.tsx, src/components/lich/*.tsx, src/layouts/AdminLayout.tsx, src/routes/router.tsx (sửa)
```

## 8. Gợi ý commit

```
xu-ly-don: nghiệp vụ nhân viên – duyệt đơn, đặt tại quầy, nhận sân

- Lịch sân quản lý (mã đơn, tên khách từng ô), danh sách đơn lọc/tìm kiếm, chi tiết đơn
- Xác nhận (kèm cọc) / từ chối / nhận sân / không đến / hủy, kiểm tra bảng
  chuyển trạng thái + quy tắc giờ, cập nhật có điều kiện chống thao tác trùng
- Đặt tại quầy: gợi ý khách theo SĐT, tạo khách mới, đơn ở trạng thái Đã xác nhận
- Bảng điều khiển hôm nay, badge đơn chờ, tra cứu khách hàng + lịch sử đơn
- Email xác nhận / từ chối / hủy bởi sân
```
