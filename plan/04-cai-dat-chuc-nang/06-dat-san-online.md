# STEP 06 – ĐẶT SÂN ONLINE

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 05 · **UC:** UC07, UC08, UC09 (phía khách) · **Chức năng:** F08–F10, F25 · **Màn hình:** M04 (đặt), M05, M06, M07

**Mục tiêu:**
- Khách đặt sân online an toàn: **không bao giờ trùng lịch**, kể cả khi nhiều người bấm cùng lúc.
- Khách xem đơn của mình và tự hủy đơn theo quy định.
- Email báo "đã nhận đơn" và "đã hủy".

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR02 | Sân *Hoạt động*, khung đang bật, mọi khung có giờ bắt đầu > hiện tại |
| BR03 | `NgayDa` ≤ hôm nay + `SoNgayDatTruocToiDa` |
| BR04 | Một (Sân, Ngày, Khung) chỉ thuộc 1 đơn còn hiệu lực. Kiểm tra trong transaction; **chỉ mục `UX_ChiTietDatSan_ChongTrungLich` là chốt chặn cuối** |
| BR05 | `DonGia` = `San.GiaThue` lúc đặt; `TongTien = Σ DonGia` |
| BR07 | Khách tự hủy khi đơn *Chờ xác nhận* / *Đã xác nhận* **và** `BayGio ≤ BatDauSomNhat − SoGioDuocHuy giờ` |
| BR12 | Mọi mốc thời gian tính theo **khung sớm nhất** của đơn |
| BR13 | Khách đang có ≥ `SoDonChoToiDa` đơn *Chờ xác nhận* → 400 "Bạn đang có N đơn chờ xác nhận…" |
| BR15 | 1 ≤ số khung ≤ 6, không trùng id |
| D1 | Chỉ vai trò **KhachHang** gọi `POST /api/dat-san`. NV/AD dùng "Đặt tại quầy" (step 07) |
| D2 | `MaDon = "DS" + NgayTao:yyMMdd + Id:D4` (Id > 9999 thì tự dài ra), sinh trong cùng transaction |

## 1. Backend

### 1.1. Quy tắc dùng chung – `Services/DatSan/QuyTacDatSan.cs`

```csharp
static DateTime BatDauSomNhat(DateOnly ngayDa, IEnumerable<TimeOnly> gioBatDau);
static bool CoTheChuyen(TrangThaiDatSan tu, TrangThaiDatSan den);   // bảng chuyển trạng thái – thiết kế 4.1
static bool KhachCoTheHuy(DatSan don, DateTime batDauSomNhat, DateTime bayGio, int soGioDuocHuy);
```

Step 07, 08 và 10 dùng lại các hàm này. Mọi chuyển trạng thái đi qua `CoTheChuyen`; chuyển không hợp lệ → 400.

### 1.2. Endpoint – `DatSanController` (`api/dat-san`, `[Authorize(Roles = KhachHang)]`)

| Method | URL | Body / Query | Kết quả |
|---|---|---|---|
| POST | `/` | `{ sanId, ngayDa, khungGioIds: [..], ghiChu? (≤255) }` | 201 `DatSanResponse` + header `Location` |
| GET | `/cua-toi` | `trangThai?` (có thể nhiều giá trị: `trangThai=DaHuy&trangThai=KhongDen`), `trang`, `kichThuoc` | `KetQuaPhanTrang<DatSanTomTatResponse>` sắp theo `NgayTao` giảm dần |
| GET | `/cua-toi/{id}` | – | `DatSanResponse` (mẫu thiết kế 5.3) + `coTheHuy`, `hanHuy`, `lyDoHuy`, `hoaDon` (null đến step 08). Đơn của người khác → **404** (không tiết lộ đơn có tồn tại) |
| POST | `/cua-toi/{id}/huy` | `{ lyDo (3–255) }` | 200 `DatSanResponse`. Sai trạng thái / quá hạn → 400 kèm SĐT sân trong thông báo |

`DatSanTomTatResponse`: `{ id, maDon, tenSan, ngayDa, khungGio: ["17:30–19:00", ...], tongTien, trangThai, ngayTao }`.

### 1.3. `DatSanService.TaoDonOnlineAsync` – trình tự

1. Lấy `KhachHang` theo `NguoiDungId`. Không có → 400. Lấy các cấu hình N, `SoDonChoToiDa`.
2. Kiểm tra trước, ngoài transaction, chỉ đọc:
   - BR15.
   - Sân tồn tại và *HoatDong*.
   - Các khung tồn tại và đang bật.
   - BR03, BR02.
   - BR13 (đếm đơn `ChoXacNhan` của khách).
3. `BeginTransactionAsync()`:
   - Truy vấn các chi tiết `ConHieuLuc = true` trùng (SanId, NgayDa, KhungGioId). Có → 409 "Khung 17:30, 19:00 vừa có người đặt".
   - Tạo `DatSan` (`ChoXacNhan`, `Online`, `MaDon` tạm = GUID rút gọn) + các `ChiTietDatSan` (`DonGia`, `SanId`, `NgayDa`, `ConHieuLuc = true`).
   - `SaveChanges` → có Id → gán `MaDon` thật → `SaveChanges` → `Commit`.
   - `catch (DbUpdateException ex) when (ex.LaTrungKhoa())` → rollback → 409, cùng thông báo như trên.
4. Sau commit, đưa email `MauEmail.DonDaNhan` vào hàng đợi. Nội dung: mã đơn, sân, ngày, khung, tổng tiền, thông tin chuyển khoản cọc, hạn tự hủy.

**Hủy (khách):**
- Tải đơn kèm chi tiết + khung, kiểm tra quyền sở hữu, kiểm tra `CoTheChuyen(…, DaHuy)` và BR07.
- Cập nhật `TrangThai = DaHuy`, mọi `ChiTiet.ConHieuLuc = null`, `NguoiHuyId`, `ThoiGianHuy`, `LyDoHuy`.
- Email `MauEmail.DonDaHuy`.
- Chống hai thao tác cùng lúc: cập nhật có điều kiện `WHERE TrangThai = <trạng thái đã đọc>` (`ExecuteUpdateAsync`, kiểm tra số dòng = 1, nếu không → 409 "Đơn vừa được cập nhật, vui lòng tải lại"). Step 07 dùng lại cách này cho mọi thao tác của nhân viên.

### 1.4. Mẫu email – `Services/Email/MauEmail/`

`DonDaNhan.cs`, `DonDaHuy.cs` (dùng `KhungEmail` của step 01). Trong email có bảng thông tin đơn và nút "Xem đơn" → `{FrontendUrl}/tai-khoan/don-dat/{id}`.

## 2. Frontend

| Màn hình | Route | Nội dung |
|---|---|---|
| M04 (bổ sung) | `/dat-san` | Nút "Tiếp tục đặt sân" mở **Modal xác nhận**: sân, ngày, khung + đơn giá, tổng tiền, ô ghi chú, ghi chú quy định (hủy trước X giờ, nhân viên sẽ xác nhận, có thể chuyển cọc), nút "Xác nhận đặt" |
| M05 Đặt thành công | `/dat-san/thanh-cong/:id` | Icon ✓, **mã đơn lớn** + nút sao chép; tóm tắt đơn; khung "Chuyển khoản đặt cọc (không bắt buộc)": ngân hàng, số TK, chủ TK, nội dung = mã đơn, mỗi dòng có nút sao chép; dòng "Đơn tự hủy nếu chưa được xác nhận trước {giờ}"; nút "Xem đơn của tôi", "Đặt thêm" |
| M06 Đơn của tôi | `/tai-khoan/don-dat` | Tab: Tất cả · Chờ xác nhận · Đã xác nhận · Đã nhận sân · Hoàn thành · Đã hủy/Không đến (tab giữ trên URL). Thẻ đơn: mã, sân, ngày + khung, tổng tiền, badge. `PhanTrang`. Danh sách rỗng → nút "Đặt sân ngay" |
| M07 Chi tiết đơn | `/tai-khoan/don-dat/:id` | Thông tin đơn, bảng khung + đơn giá, tổng/cọc, **dòng thời gian** (đặt lúc, xác nhận lúc, nhận sân lúc, hủy lúc + lý do), ghi chú. Nút "Hủy đơn" chỉ hiện khi `coTheHuy`, kèm dòng "Được hủy trước {hanHuy}". Khi không còn hủy được thì hiện "Liên hệ {SĐT} để được hỗ trợ". Hủy → `HopThoaiXacNhan` có lý do |

**Luồng đăng nhập khi đang chọn ô:**
- Khách chưa đăng nhập bấm "Tiếp tục" → lưu lựa chọn `{ngay, sanId, khungGioIds}` vào `sessionStorage` → chuyển tới `/dang-nhap?quayLai=/dat-san?ngay=…`.
- Quay lại M04 → khôi phục lựa chọn, những ô không còn trống thì tự bỏ.

**Vai trò khác:** NV/AD mở M04 → nút "Tiếp tục" đổi thành link "Đặt tại quầy" (step 07).

**Lỗi 409:**
- Toast hiện thông báo của server, rồi tải lại lưới.
- Bỏ chọn các khung bị trùng, giữ các khung còn lại, mở lại khung tóm tắt.

**Lỗi 400 BR13:** toast kèm link "Xem đơn đang chờ".

Files:
- `src/api/datSanApi.ts`, `src/hooks/useDatSan.ts`.
- Bổ sung `src/types/datSan.ts`.
- `src/components/datSan/{ModalXacNhanDatSan,ThongTinChuyenKhoan,DongThoiGianDon,TheDon}.tsx`.
- `src/pages/{DatSanThanhCong,DonCuaToi,ChiTietDonCuaToi}.tsx`.
- Nút sao chép: `src/components/ui/NutSaoChep.tsx` (`navigator.clipboard` + toast).

## 3. Thứ tự làm

1. BE `QuyTacDatSan` (+ thử nhanh các hàm thời gian bằng vài trường hợp biên trong Swagger).
2. BE `TaoDonOnlineAsync` + controller POST.
3. Kiểm thử trùng và đồng thời ngay (TC-06-05 → 07) trước khi làm tiếp.
4. BE đơn của tôi (danh sách, chi tiết), hủy, mẫu email.
5. FE modal xác nhận ở M04 + luồng đăng nhập/sessionStorage + xử lý 409.
6. FE M05, M06, M07.
7. Chạy lại TC-03-13, TC-04-15 (chặn xóa khung/sân đã có đơn).
8. Ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-06-01 | Khách đặt A1, ngày mai, 2 khung (17:30, 19:00) | 201; `maDon` dạng `DS261206xxxx`; `tongTien = 600000`; `ChoXacNhan`; mail "Đã nhận đơn" |
| TC-06-02 | Đặt không đăng nhập / bằng token nhân viên | 401 / 403 |
| TC-06-03 | Khách khác đặt lại A1 ngày mai 17:30 | 409 "Khung 17:30 vừa có người đặt" |
| TC-06-04 | Xem lịch ngày mai (`GET /api/lich-san`) | 2 ô của TC-06-01 là `DaDat` |
| TC-06-05 | **Đồng thời:** 5 tài khoản khách gửi cùng lúc request đặt B1 ngày kia 19:00 (script bash `&` + `wait`) | Đúng **1** request 201, 4 request 409; DB chỉ có 1 chi tiết `ConHieuLuc = 1` cho ô đó |
| TC-06-06 | Đặt khung đã qua giờ hôm nay | 400 BR02 |
| TC-06-07 | Đặt `ngayDa` = hôm nay + 15 | 400 BR03 |
| TC-06-08 | Đặt 7 khung / `khungGioIds` trùng nhau / rỗng | 400 / 400 / 400 |
| TC-06-09 | Đặt sân đang BaoTri / khung đang tắt | 400 / 400 |
| TC-06-10 | Khách đã có 3 đơn ChoXacNhan đặt đơn thứ 4 | 400 BR13 |
| TC-06-11 | `GET /dat-san/cua-toi?trangThai=ChoXacNhan` | Chỉ đơn của chính khách đó, đúng trạng thái, phân trang đúng |
| TC-06-12 | `GET /dat-san/cua-toi/{id}` với id đơn của khách khác | 404 |
| TC-06-13 | Hủy đơn còn > X giờ, lý do "Bận việc" | 200 `DaHuy`; ô trở lại `Trong`; mail "Đã hủy" |
| TC-06-14 | Đặt lại đúng ô vừa hủy (TC-06-13) | 201 (chỉ mục unique cho phép vì `ConHieuLuc = NULL`) |
| TC-06-15 | Hủy đơn còn < X giờ (đặt `SoGioDuocHuy` = 48 ở trang cấu hình rồi thử với đơn ngày mai) | 400 quá hạn hủy, thông báo có SĐT sân; `coTheHuy = false` |
| TC-06-16 | Hủy đơn đã hủy | 400 không thể hủy ở trạng thái này |
| TC-06-17 | Hủy đơn của người khác | 404 |
| TC-06-18 | Đổi giá A1 sau TC-06-01, xem lại đơn | `donGia` vẫn 300000 (BR05) |

> Kiểm thử đồng thời dùng các tài khoản `thunghiem1..5@example.com`, tạo bằng API đăng ký ở đầu step. Sau giai đoạn 4 sẽ xóa bằng `docker compose down -v` hoặc giữ làm dữ liệu demo.

## 5. Checklist giao diện

- [ ] Chọn ô → "Tiếp tục" → modal tóm tắt đúng → "Xác nhận đặt" → M05 có mã đơn
- [ ] Chưa đăng nhập: chọn ô → "Tiếp tục" → đăng nhập → quay lại M04 với lựa chọn được khôi phục
- [ ] Mở 2 trình duyệt, cùng chọn 1 ô và bấm gần nhau: người sau thấy toast trùng, lưới tự cập nhật
- [ ] M05: các nút sao chép hoạt động (thử dán); có dòng hạn tự hủy
- [ ] M06: các tab lọc đúng; phân trang; danh sách rỗng có nút đặt sân
- [ ] M07: dòng thời gian đúng; nút hủy chỉ hiện khi được hủy; hủy cần nhập lý do; sau khi hủy, badge đổi ngay
- [ ] Tài khoản nhân viên mở `/dat-san` thấy nút "Đặt tại quầy" thay vì nút đặt online
- [ ] Hộp thư nhận mail "Đã nhận đơn" và "Đã hủy" hiển thị đẹp trên Gmail (cả điện thoại)

## 6. Khác với thiết kế

- Danh sách đơn của tôi lọc được nhiều trạng thái một lúc.
- Đơn của người khác trả **404** thay vì 403 (thiết kế 4.6 ghi 403), để không tiết lộ đơn có tồn tại hay không.
- Cập nhật trạng thái có điều kiện để chống hai thao tác ghi đè nhau.

## 7. File thay đổi dự kiến

```
backend: Services/DatSan/{QuyTacDatSan,DatSanService}.cs, Controllers/DatSanController.cs,
         Models/Dtos/DatSan/*.cs, Services/Email/MauEmail/{DonDaNhan,DonDaHuy}.cs (mới); Program.cs (sửa)
frontend: src/pages/{DatSanThanhCong,DonCuaToi,ChiTietDonCuaToi}.tsx, src/components/datSan/*.tsx,
          src/components/ui/NutSaoChep.tsx, src/api/datSanApi.ts, src/hooks/useDatSan.ts (mới);
          src/pages/LichTrong.tsx, src/components/lich/TomTatDatSan.tsx, src/types/datSan.ts, src/routes/router.tsx (sửa)
```

## 8. Gợi ý commit

```
dat-san: đặt sân online, đơn của tôi, khách hủy đơn

- Tạo đơn trong transaction, chỉ mục unique chống trùng lịch (lỗi 1062 → 409),
  đã kiểm thử 5 request đồng thời chỉ 1 thành công
- Kiểm tra BR02/03/13/15, sinh mã đơn DSyyMMddNNNN, lưu đơn giá tại thời điểm đặt
- Đơn của tôi (lọc trạng thái, phân trang), chi tiết + dòng thời gian,
  khách hủy đơn theo hạn SoGioDuocHuy
- Trang đặt thành công có thông tin chuyển khoản cọc + nút sao chép;
  email đã nhận đơn / đã hủy qua hàng đợi
```
