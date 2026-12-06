# Test case – Giai đoạn 4 (nguyên liệu cho Chương 5.1)

Kiểm thử API bằng curl qua proxy `/api` (giống trình duyệt) với tài khoản mẫu; script dùng chung: `scripts/lib-test.sh` (repo `main`).
Cột "Kết quả thực tế" ghi mã HTTP/hiện tượng quan sát được. Ngày kiểm thử: 06/12/2026.

## Step 01 – Nền tảng dùng chung

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|
| TC-01-01 | `GET /api/cau-hinh/cong-khai` không token | 200, đủ 12 trường, không có `batGuiEmail` | 200, đủ 12 trường | ✔ |
| TC-01-02 | Khóa `SoDonChoToiDa` trong bảng CauHinh sau khi API khởi động | Có đúng 1 dòng, giá trị 3 | `SoDonChoToiDa = 3` | ✔ |
| TC-01-03 | Sửa `TenCoSo` trực tiếp trong DB rồi gọi lại API | Còn giá trị cũ (cache); sau restart trả giá trị mới | Đúng như mong đợi | ✔ |
| TC-01-04 | `POST /api/xac-thuc/thu-email` (Admin) | Trả ngay (< 300 ms), mail được gửi ở nền | 200 sau 0,23 s; log "Đã gửi email" | ✔ |
| TC-01-05 | `BatGuiEmail = false`, gọi lại TC-01-04 | 200, log "Bỏ qua gửi email", không có mail | Đúng như mong đợi | ✔ |
| TC-01-06 | Đăng ký tài khoản, so `NgayTao` với giờ hiện tại | Trùng giờ VN (±1 phút) | 22:25:11 so với 22:25:12 | ✔ |

## Step 02 – Tài khoản

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|
| TC-02-01 | Quên mật khẩu, email tồn tại | 200, đưa mail vào hàng đợi | 200; log có liên kết đặt lại, mail được gửi | ✔ |
| TC-02-02 | Quên mật khẩu, email không tồn tại | 200, cùng thông báo, không gửi mail | 200, cùng thông báo | ✔ |
| TC-02-03 | Đặt lại với token đúng | 204; đăng nhập bằng mật khẩu mới được | 204; đăng nhập thành công | ✔ |
| TC-02-04 | Dùng lại token đã dùng / token rác | 400 "Liên kết không hợp lệ hoặc đã hết hạn" | 400 đúng thông báo | ✔ |
| TC-02-05 | Đặt lại với mật khẩu `abc` | 400, lỗi trường `matKhauMoi` tiếng Việt | 400 "Mật khẩu tối thiểu 8 ký tự" | ✔ |
| TC-02-06 | Đổi SĐT thành SĐT của tài khoản khác | 409 | 409 "Số điện thoại đã được sử dụng" | ✔ |
| TC-02-07 | Khách đổi họ tên | 200; `AspNetUsers.HoTen` và `KhachHang.HoTen` cùng đổi | Cả hai cột đổi | ✔ |
| TC-02-08 | Đổi mật khẩu, sai mật khẩu hiện tại | 400 | 400 "Mật khẩu hiện tại không đúng" | ✔ |
| TC-02-09 | Đổi mật khẩu đúng, rồi dùng refresh token cũ | 204; refresh cũ → 401 | 204; 401 | ✔ |
| TC-02-10 | `GET /quan-ly/tai-khoan` bằng nhân viên / khách / không token | 403 / 403 / 401 | 403 / 403 / 401 | ✔ |
| TC-02-11 | Admin tạo tài khoản NhanVien | 201; đăng nhập được | 201; có access token | ✔ |
| TC-02-12 | Tạo trùng email | 409 | 409 | ✔ |
| TC-02-13 | Khóa tài khoản rồi đăng nhập | 204; đăng nhập → 401 | 204; 401 "Tài khoản đang bị khóa…" | ✔ |
| TC-02-14 | Mở khóa rồi đăng nhập | 204; đăng nhập 200 | Đúng như mong đợi | ✔ |
| TC-02-15 | Admin tự khóa chính mình | 400 | 400 | ✔ |
| TC-02-16 | Đổi vai trò tài khoản khách hàng | 400 | 400 | ✔ |
| TC-02-17 | Admin tự hạ quyền chính mình | 400 | 400 "Bạn không thể tự hạ quyền…" | ✔ |
| TC-02-18 | Lọc `vaiTro=NhanVien&tuKhoa=0901` / `trangThai=BiKhoa` | Chỉ trả bản ghi khớp, `tongSo` đúng | 1 nhân viên / danh sách rỗng | ✔ |

## Step 03 – Loại sân & khung giờ

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|
| TC-03-01 | `GET /api/loai-san` không token | 200, 2 loại theo seed | 200, 2 loại | ✔ |
| TC-03-02 | Thêm loại "Sân 11 người", 11 | 201 | 201 | ✔ |
| TC-03-03 | Thêm loại trùng tên "Sân 5 người" | 409 | 409 "Tên loại sân đã tồn tại" | ✔ |
| TC-03-04 | Thêm loại `soNguoiMoiDoi = 0` | 400 lỗi trường | 400 "Số người mỗi đội từ 1 đến 20" | ✔ |
| TC-03-05 | Xóa loại đang có 3 sân | 409 | 409 "Còn 3 sân thuộc loại này" | ✔ |
| TC-03-06 | Xóa loại vừa thêm (chưa có sân) | 204 | 204 | ✔ |
| TC-03-07 | Thêm khung 21:00 (kết thúc 22:30 > giờ đóng 22:00) | 400 | 400 "nằm ngoài giờ mở cửa (05:30–22:00)" | ✔ |
| TC-03-08 | Thêm khung 06:00 (chồng 05:30–07:00) | 400 nêu khung bị chồng | 400 "chồng lấn với khung 05:30–07:00" | ✔ |
| TC-03-09 | Thêm khung 05:00 (trước giờ mở cửa) | 400 | 400 | ✔ |
| TC-03-09b | Thêm khung 05:32 (không là bội số 5 phút) | 400 | 400 | ✔ |
| TC-03-10 | Tắt khung 20:30 | 200; khung không còn trong danh sách công khai, còn trong danh sách quản trị (`kichHoat:false`) | Đúng như mong đợi | ✔ |
| TC-03-11 | Xóa khung 20:30 (chưa có đơn) rồi thêm lại | 204 rồi 201 | 204; 201, kết thúc 22:00 | ✔ |
| TC-03-12 | Gọi API quản trị bằng token nhân viên | 403 | 403 (khung giờ và loại sân) | ✔ |

## Step 04 – Sân, hình ảnh & cấu hình

Ảnh thử nghiệm là tệp nhị phân nhỏ có đúng chữ ký (magic bytes) JPG/PNG; ảnh thật được kiểm tra bằng giao diện.

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|
| TC-04-01 | Thêm sân "Sân C1", loại 7 người, 550.000 | 201 | 201 | ✔ |
| TC-04-02 | Thêm sân trùng tên "Sân A1" | 409 | 409 "Tên sân đã tồn tại" | ✔ |
| TC-04-03 | `giaThue = -1` / `loaiSanId` không tồn tại | 400 / 400 | 400 "Giá thuê từ 0 đến 10.000.000 đ" / 400 "Loại sân không tồn tại" | ✔ |
| TC-04-04 | Upload 2 ảnh (JPG, PNG) cho sân C1 | 201; ảnh 1 là đại diện; mở được `/uploads/san/…` qua proxy | 201; ảnh 1 đại diện; tải ảnh qua proxy 200 | ✔ |
| TC-04-05 | Upload tệp văn bản đổi đuôi `.jpg` kèm 1 ảnh hợp lệ | 400, không lưu tệp nào | 400 "Tệp “fake.jpg” không phải ảnh hợp lệ"; sân vẫn 2 ảnh | ✔ |
| TC-04-06 | Upload ảnh 3 MB | 400 vượt 2 MB | 400 "Tệp “big.jpg” vượt quá 2 MB" | ✔ |
| TC-04-07 | Upload 11 ảnh cùng lúc / vượt tổng 10 ảnh | 400 | 400 "Mỗi sân tối đa 10 ảnh" | ✔ |
| TC-04-08 | Đặt ảnh 2 làm đại diện | 204; chỉ ảnh 2 là đại diện | 204; false/true | ✔ |
| TC-04-08b | Đổi thứ tự ảnh | 204 | 204 | ✔ |
| TC-04-09 | Xóa ảnh đại diện | 204; ảnh còn lại thành đại diện; tệp vật lý bị xóa | 204; ảnh còn lại là đại diện; thư mục chỉ còn 1 tệp | ✔ |
| TC-04-10 | Xóa sân chưa có đơn | 204; thư mục ảnh bị xóa | 204; thư mục `uploads/san/6` không còn | ✔ |
| TC-04-11 | `PUT /quan-ly/cau-hinh` `{SoGioDuocHuy:"3"}` rồi gọi cấu hình công khai | Công khai trả 3 ngay (cache đã xóa) | `"soGioDuocHuy":3` | ✔ |
| TC-04-12 | `PUT` `{GioMoCua:"07:00"}` khi còn khung 05:30 | 400 nêu khung nằm ngoài giờ mở cửa | 400 "…nằm ngoài giờ mở cửa mới: 05:30–07:00" | ✔ |
| TC-04-13 | `{SoDienThoai:"123"}` / khóa lạ / `SoDonChoToiDa=99` | 400 / 400 / 400 | 400 đúng thông báo từng trường hợp | ✔ |
| TC-04-13b | `ChuTaiKhoan` nhập chữ thường | Lưu dạng viết hoa | "NGUYỄN VĂN A" | ✔ |
| TC-04-14 | Gọi API sân/cấu hình quản trị bằng token nhân viên | 403 | 403 / 403 | ✔ |
| TC-04-15 | Xóa sân đã có đơn *(chạy lại ở step 06)* | 409 | 409 "Sân đã có 2 đơn, hãy chuyển sang “Ngừng hoạt động” thay vì xóa" | ✔ |

## Step 05 – Trang khách & lịch trống

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-05-01 | `GET /api/san` | 200; không có sân Ngừng hoạt động; có `anhDaiDien` | 200, danh sách 5 sân, có trường `anhDaiDien` (null nếu chưa có ảnh) | ✔ |
| TC-05-02 | `GET /api/san?loaiSanId=2` | Chỉ B1, B2 | "Sân B1", "Sân B2" | ✔ |
| TC-05-03 | `GET /api/san/{id}` sân Ngừng hoạt động / id không tồn tại | 404 / 404 | 404 "Không tìm thấy sân" / 404 | ✔ |
| TC-05-04 | `GET /api/lich-san` không truyền ngày | 200, `ngay` = hôm nay; khung đã qua giờ là `DaQua` | `ngay` = 2026-12-06, 22:42 → các khung đã bắt đầu là `DaQua` | ✔ |
| TC-05-05 | `ngay` = quá khứ | 400 | 400 "Không thể xem lịch của ngày đã qua" | ✔ |
| TC-05-06 | `ngay` = hôm nay + 15 (N = 14) | 400 | 400 "Chỉ xem được lịch đến ngày 20/12/2026" | ✔ |
| TC-05-07 | Đặt sân A3 sang Bảo trì, xem lịch ngày mai | Mọi ô của sân là `BaoTri` | Mọi ô `BaoTri`; đã khôi phục sân | ✔ |
| TC-05-07b | Chuyển sân sang Ngừng hoạt động | Biến mất khỏi `/api/san`, `/api/san/{id}` = 404 | 404; không còn trong danh sách | ✔ |
| TC-05-08 | Tắt khung 20:30 rồi xem lịch / bật lại | Mất cột 20:30 / có lại | 0 lần xuất hiện / 1 lần xuất hiện | ✔ |
| TC-05-09 | Ô có đơn hiệu lực *(kiểm lại bằng đơn thật ở step 06)* | Ô `DaDat`, JSON không có tên khách/mã đơn | Ô 17:30 và 19:00 của A1 là `DaDat`; mỗi ô chỉ có `khungGioId`, `trangThai` | ✔ |
| TC-05-10 | `ngay=abc` | 400 | 400 "Dữ liệu không hợp lệ" | ✔ |

## Step 03 (chạy lại ở step 06)

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-03-13 | Xóa / đổi giờ khung đã có đơn | 409 | Xóa: 409 "Khung đã có 2 đơn, hãy tắt thay vì xóa"; đổi giờ: 409 "…không thể đổi giờ" | ✔ |

## Step 06 – Đặt sân online

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-06-01 | Khách đặt A1 ngày mai 2 khung (17:30, 19:00) | 201; mã `DSyyMMddNNNN`; tổng 600.000; ChoXacNhan; có mail | 201, `DS2612060001`, `tongTien` 600000, `ChoXacNhan`; log "Đã gửi email 'Đã nhận đơn đặt sân'" | ✔ |
| TC-06-02 | Không đăng nhập / token nhân viên | 401 / 403 | 401 / 403 | ✔ |
| TC-06-03 | Khách khác đặt lại 17:30 | 409 | 409 "Khung 17:30 vừa có người đặt" | ✔ |
| TC-06-04 | Xem lịch ngày mai | 2 ô là `DaDat` | `DaDat`, `DaDat` | ✔ |
| TC-06-05 | 5 tài khoản đặt cùng lúc B1 ngày kia 19:00 | 1 × 201, 4 × 409; DB 1 chi tiết `ConHieuLuc=1` | 1 × 201, 4 × 409 "Khung 19:00 vừa có người đặt"; DB đúng 1 dòng (`ConHieuLuc`=1) | ✔ |
| TC-06-06 | Đặt khung đã qua giờ hôm nay | 400 | 400 "Khung 05:30 đã qua giờ bắt đầu, không thể đặt" | ✔ |
| TC-06-07 | `ngayDa` = hôm nay + 15 | 400 | 400 "Chỉ được đặt trước tối đa 14 ngày" | ✔ |
| TC-06-08 | 7 khung / trùng id / rỗng | 400 / 400 / 400 | 400 "tối đa 6 khung" / 400 "bị trùng nhau" / 400 "chọn ít nhất một khung" | ✔ |
| TC-06-09 | Sân bảo trì / khung tắt / sân không tồn tại | 400 / 400 / 400 | 400 "Sân A2 hiện không nhận đặt" / 400 "Khung giờ 20:30 hiện không nhận đặt" / 400 "Sân không tồn tại" | ✔ |
| TC-06-10 | Khách có 3 đơn chờ đặt đơn thứ 4 | 400 BR13 | 400 "Bạn đang có 3 đơn chờ xác nhận…" | ✔ |
| TC-06-11 | `GET /dat-san/cua-toi?trangThai=ChoXacNhan` | Chỉ đơn của khách, đúng trạng thái, phân trang | `tongSo` 3, trả 2 đơn khi `kichThuoc=2`; lọc nhiều trạng thái trả rỗng đúng; khách khác thấy 0 đơn | ✔ |
| TC-06-12 | Xem đơn của khách khác | 404 | 404 | ✔ |
| TC-06-13 | Hủy đơn còn > X giờ | 200 `DaHuy`; ô trống lại; có mail | `DaHuy`, `lyDoHuy` "Bận việc", `nguoiHuy` tên khách, `coTheHuy` false; ô 17:30/19:00 trở lại `Trong` | ✔ |
| TC-06-14 | Đặt lại đúng ô vừa hủy | 201 | 201 (chi tiết cũ `ConHieuLuc`=NULL, chi tiết mới =1) | ✔ |
| TC-06-15 | Hủy khi `SoGioDuocHuy`=48 | 400 quá hạn, có SĐT | 400 "Đã quá hạn hủy (… 48 giờ). Vui lòng liên hệ 0909111222…"; `coTheHuy` false | ✔ |
| TC-06-16 | Hủy đơn đã hủy | 400 | 400 "Không thể hủy đơn ở trạng thái hiện tại…" | ✔ |
| TC-06-17 | Hủy đơn của người khác | 404 | 404 | ✔ |
| TC-06-18 | Đổi giá A1 sau khi đặt | `donGia` giữ nguyên | `donGia` 300000, `tongTien` 600000 sau khi đổi giá sang 350000 (đã khôi phục) | ✔ |
| TC-06-19 | Lý do hủy 1 ký tự | 400 | 400 "Lý do hủy từ 3 đến 255 ký tự" | ✔ |

## Step 07 – Xử lý đơn (nhân viên)

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-07-01 | Gọi `/quan-ly/dat-san` bằng token khách / không token | 403 / 401 | 403 / 401 | ✔ |
| TC-07-02 | `?trangThai=ChoXacNhan&tuKhoa=0933000011` | Đúng đơn của khách, đúng trạng thái | Chỉ đơn `ChoXacNhan` của khách 0933000011 | ✔ |
| TC-07-03 | Xác nhận đơn chờ, `tienCoc = 100000` | 200 `DaXacNhan`, lưu cọc, người xác nhận = NV; có mail | 200, `tienCoc` 100000, `nguoiXacNhan` "Nhân viên Quầy"; `thaoTacHopLe` = `["Huy"]` | ✔ |
| TC-07-04 | Cọc > tổng / số âm / không chia hết 1.000 | 400 / 400 / 400 | 400 "Tiền cọc phải từ 0 đến tổng tiền" / 400 "Tiền cọc không hợp lệ" / 400 "bội số của 1.000 đ" | ✔ |
| TC-07-05 | Xác nhận lại đơn đã xác nhận | 400 | 400 "Không thể thực hiện thao tác này với đơn ở trạng thái “Đã xác nhận”" | ✔ |
| TC-07-06 | 2 request xác nhận cùng lúc (NV và Admin) | 1 × 200, 1 × 409/400 | 200 / 400 (trạng thái đã đổi) | ✔ |
| TC-07-07 | Từ chối không lý do / có lý do | 400 / 200 `DaHuy`, ô được giải phóng, có mail | 400 / 200; ô B1 ngày kia 19:00 không còn `DaDat` | ✔ |
| TC-07-08 | Nhận sân đơn ngày mai | 400 chưa tới giờ | 400 "Chưa tới giờ nhận sân (nhận sân từ 17:00 07/12/2026)" | ✔ |
| TC-07-09 | Nhận sân đơn hôm nay, đang trong cửa sổ nhận sân | 200 `DaNhanSan`, có `thoiGianNhanSan` | 200, `thoiGianNhanSan` "2026-12-06T22:56:06"; `thaoTacHopLe` = `[]`. *(Dùng khung tạm 22:00–23:30 + đơn chèn bằng SQL, đã dọn sau test)* | ✔ |
| TC-07-09b | Nhận sân đơn đã qua hết khung | 400 | 400 "Đã quá giờ của đơn, không thể nhận sân" | ✔ |
| TC-07-10 | Không đến: chưa tới giờ / đã qua giờ bắt đầu | 400 / 200 `KhongDen`; ô vẫn bị chiếm | 400 "Chưa tới giờ bắt đầu…" / 200; lịch quản lý vẫn thấy ô `DaDat` (`trangThaiDon` = `KhongDen`) | ✔ |
| TC-07-11 | NV hủy đơn đã xác nhận ngày mai (< X giờ) | 200 `DaHuy`; có mail | 200 `DaHuy`, `nguoiHuy` "Nhân viên Quầy" | ✔ |
| TC-07-12 | Đặt tại quầy SĐT mới `0987000111` | 201 `DaXacNhan`, `TaiQuay`, khách mới không có tài khoản | 201, `DaXacNhan`, `TaiQuay`, cọc 200000; DB `KhachHang` Id 9, `NguoiDungId` NULL | ✔ |
| TC-07-13 | Đặt tại quầy bằng SĐT của khách demo, tên khác | 201; gắn khách cũ; `tenKhacVoiHoSo = true` | 201, `hoTen` giữ "Nguyễn Văn Khách", `tenKhacVoiHoSo` true; khách thấy 1 đơn "Đã xác nhận" trong Đơn của tôi | ✔ |
| TC-07-14 | Đặt tại quầy trùng ô | 409 | 409 "Khung 10:00 vừa có người đặt" | ✔ |
| TC-07-14b | Đặt trùng ô với khách mới | 409, không tạo khách | 409; `KhachHang` SĐT 0987000222 = 0 bản ghi (transaction rollback) | ✔ |
| TC-07-15 | Đặt tại quầy cho khách đã có 3 đơn chờ | 201 (BR13 không áp dụng) | 201 | ✔ |
| TC-07-16 | `GET /quan-ly/lich-san?ngay=` | Ô đã đặt có mã đơn, tên khách, trạng thái đơn | `maDon`, `tenKhach`, `trangThaiDon`, `datSanId` đủ | ✔ |
| TC-07-17 | `goi-y?sdt=0901` / `sdt=09` | ≤ 5 khách có SĐT bắt đầu bằng chuỗi / 400 | 1 khách 0901000003 / 400 "Nhập ít nhất 3 chữ số" | ✔ |
| TC-07-18 | `GET /quan-ly/thong-ke/hom-nay` | Khớp SQL | `soDonChoXacNhan` 0 (SQL: 0 đơn ChoXacNhan), `tongKhungHomNay` 55 = 5 sân × 11 khung, đơn hôm nay 0 | ✔ |
| TC-07-18b | Gọi `hom-nay` bằng token khách | 403 | 403 | ✔ |
| TC-07-19 | `thaoTacHopLe` đơn `ChoXacNhan` ngày mai | `["XacNhan","TuChoi","Huy"]` | `["XacNhan","TuChoi","Huy"]` | ✔ |

## Step 08 – Thanh toán & hóa đơn

> Các đơn "hôm nay" trong nhóm này được chèn bằng SQL kèm một khung giờ tạm 22:00–23:30 (đã xóa sau khi thử) vì lúc kiểm thử đã quá giờ đóng cửa.

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-08-01 | Thanh toán đơn `DaNhanSan` (tổng 600k, cọc 100k), Tiền mặt | 201; thu 500000; đơn `HoanThanh`; mã `HD…` | 201 `HD2612060001`, `soTienThanhToan` 500000; `thaoTacHopLe` = `["ThanhToan"]` trước đó | ✔ |
| TC-08-02 | Thanh toán lại đơn đó | 409 hoặc 400 | 409 "Đơn đã được thanh toán" | ✔ |
| TC-08-03 | 2 request thanh toán đồng thời (NV + Admin) | Đúng 1 hóa đơn; request còn lại 409 | 1 × 201, 1 × 409; DB `COUNT(HoaDon WHERE DatSanId)` = 1 | ✔ |
| TC-08-04 | Thanh toán đơn `DaXacNhan` hôm nay trong mốc nhận sân, Chuyển khoản | 201; `HoanThanh`; có `ThoiGianNhanSan` | 201 `HD2612060003`, thu 600000, `HoanThanh`, `thoiGianNhanSan` được ghi | ✔ |
| TC-08-05 | Thanh toán đơn `DaXacNhan` ngày khác (chưa tới giờ) | 400 | 400 "Chưa tới giờ nhận sân và thanh toán (từ 06:30 09/12/2026)" | ✔ |
| TC-08-06 | Thanh toán đơn `DaHuy` / `KhongDen` / `ChoXacNhan` | 400 | 400 "Chỉ thanh toán được đơn đã xác nhận hoặc đã nhận sân" ×3 | ✔ |
| TC-08-07 | `hinhThucThanhToan = "Momo"` | 400 | 400 "Dữ liệu không hợp lệ" (giá trị enum không hợp lệ) | ✔ |
| TC-08-08 | Token khách | 403 | 403 | ✔ |
| TC-08-09 | `GET /quan-ly/hoa-don/{id}` / id không tồn tại | Đủ thông tin / 404 | Đủ cơ sở, khung, tiền, NV lập / 404 | ✔ |
| TC-08-10 | Khách xem đơn đã thanh toán | Có `hoaDon`, không lộ tên nhân viên | `hoaDon` có mã, số tiền, hình thức; không có chuỗi "Nhân viên" trong JSON | ✔ |
| TC-08-11 | Hủy đơn `HoanThanh` (khách và NV) | 400 | 400 / 400 | ✔ |
| TC-08-12 | `doanhThuHomNay` sau các hóa đơn | = Σ `TongTien` hóa đơn hôm nay (gồm cọc) | API 2.400.000 = SQL `SUM(TongTien)` 2400000 | ✔ |
| TC-08-13 | Cọc = tổng tiền | `soTienThanhToan = 0`, vẫn lập được | 201; `tongTien` 600000, `tienCoc` 600000, `soTienThanhToan` 0 | ✔ |
| TC-08-14 | Danh sách hóa đơn: lọc hình thức / từ khóa / khoảng ngày; tổng cộng; token khách | Đúng bộ lọc, tổng đúng; 403 | `ChuyenKhoan` → 1 hóa đơn, tổng đã thu 600000; khoảng 2020 → 0; khách 403 | ✔ |

## Step 09 – Thống kê & xuất Excel

> Dữ liệu kiểm thử: 3 đơn chèn bằng SQL (2 hoàn thành có hóa đơn 600k + 300k, 1 đơn hủy) trong 3 ngày gần nhất, đã xóa sau khi thử.

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-09-01 | `tong-quan` 4 ngày | `doanhThu` = SQL `SUM(HoaDon.TongTien)` | API 900000 = SQL 900000 | ✔ |
| TC-09-02 | `soDonTheoTrangThai` | Khớp SQL `GROUP BY TrangThai` | HoanThanh 2, DaHuy 1 (SQL: 2 / 1) | ✔ |
| TC-09-03 | `tyLeLapDay` 1 ngày có 2 khung đã đặt, 5 sân × 11 khung | 2/55 ≈ 0.0364 | 0.0364 | ✔ |
| TC-09-04 | `doanh-thu-theo-ngay` 7 ngày | Đúng 7 phần tử, ngày trống = 0 | 7 phần tử; ngày không có hóa đơn `doanhThu` 0 | ✔ |
| TC-09-05 | `theo-san` | Tổng doanh thu các sân = tổng quan | A1 600000 + A2 300000 = 900000; sắp giảm dần | ✔ |
| TC-09-06 | `theo-khung-gio` | Tổng lượt = số chi tiết `ConHieuLuc=1` trong khoảng | 05:30: 2, 07:00: 1 → 3 (SQL: 3 chi tiết hiệu lực; chi tiết đơn hủy không tính) | ✔ |
| TC-09-07 | `tuNgay > denNgay` / khoảng > 366 ngày / ngày sai định dạng | 400 ×3 | 400 "Từ ngày phải nhỏ hơn…" / 400 "tối đa 366 ngày" / 400 "Dữ liệu không hợp lệ" | ✔ |
| TC-09-08 | Token nhân viên: `tong-quan`, `xuat-excel`, `hom-nay` | 403, 403, 200 | 403, 403, 200 | ✔ |
| TC-09-09 | `xuat-excel` | 200, xlsx, đủ 4 sheet | content-type `…spreadsheetml.sheet`, tên `ThongKe_20261204_20261206.xlsx`; 4 sheet: Tổng quan, Theo ngày, Theo sân, Hóa đơn | ✔ |
| TC-09-10 | Khoảng không có dữ liệu | Chỉ số = 0, không chia cho 0 | Mọi chỉ số 0, `soSanhKyTruoc` null | ✔ |
| TC-09-11 | So sánh kỳ trước (D-1…hôm nay vs 2 ngày liền trước) | % thay đổi đúng | doanh thu 300000 vs 600000 → −50.0% | ✔ |

## Step 10 – Tác vụ nền & hoàn thiện

| Mã | Chức năng / Đầu vào | Kết quả mong đợi | Kết quả thực tế | Đạt |
|---|---|---|---|---|
| TC-10-01 | Đơn `ChoXacNhan` hôm nay đã qua giờ bắt đầu khung | `DaHuy`, lý do "Tự hủy do quá hạn xác nhận", `NguoiHuyId` null, ô giải phóng (`ConHieuLuc` NULL) | Đúng; log "Tự hủy 2 đơn quá hạn: TTEST10A, TTEST10D" (kiểm thử qua lần chạy khi khởi động; chu kỳ 5 phút dùng chung `ChayMotLanAsync`) | ✔ |
| TC-10-02 | Đơn `DaXacNhan` đã qua giờ | Không bị đụng tới | Vẫn `DaXacNhan`, `ConHieuLuc` = 1 | ✔ |
| TC-10-03 | Đơn `ChoXacNhan` ngày mai | Không bị hủy | Vẫn `ChoXacNhan` | ✔ |
| TC-10-04 | Khởi động lại API khi có đơn quá hạn | Hủy ngay ở lần chạy đầu | Hủy ngay sau khi container khởi động | ✔ |
| TC-10-05 | Đơn 2 khung không liền, tính theo khung sớm nhất (BR12) | Bị hủy | Đơn 16:00 + 20:30 bị hủy. **Hạn chế:** lúc kiểm thử đã 23:16 nên cả hai khung đều đã qua; ca "khung sau chưa tới nhưng khung đầu đã qua" chỉ được bảo đảm bằng `QuyTacDatSan.BatDauSomNhat` (dùng chung với BR12 ở step 06–07) | ✔ (một phần) |
| TC-10-06 | Gọi `quen-mat-khau` 4 lần/phút (giới hạn 3) | 3 lần 200, lần 4 → 429 | 200, 200, 200, 429 | ✔ |
| TC-10-07 | Gọi `dang-ky` 8 lần/phút (giới hạn 5) | 5 lần đầu xử lý, từ lần 6 → 429 | 400×5 rồi 429×3; thân: "Bạn thao tác quá nhiều lần…" | ✔ |
| TC-10-08 | Tài khoản bị khóa: làm mới token / đăng nhập | 401 | Trước khóa refresh 200; sau khóa refresh 401, đăng nhập 401 | ✔ |
| TC-10-09 | Bản prod (cổng 8080): header bảo mật | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` | Có cả 3 | ✔ |
| TC-10-10 | Bản prod: đặt → xác nhận → thống kê → xuất Excel | 201 → 200 → 200 → 200 xlsx | Đúng. Bước nhận sân/thanh toán phụ thuộc giờ nên không lặp lại trên prod (đã kiểm thử ở TC-07/08) | ✔ |
| TC-10-11 | `npm run build` | Không cảnh báo chunk > 500 KB | Không cảnh báo. Trước: 1 chunk 1.235 KB (364 KB gzip). Sau: `index` 49 KB + `react` 98 KB + `date-fns` 8 KB (gzip) ≈ 155 KB cho trang khách (+ vài trang nhỏ); `recharts` 125 KB gzip chỉ tải ở trang Thống kê | ✔ |

## Phân quyền (ma trận endpoint × vai trò)

Chạy: `bash scripts/kiem-tra-phan-quyen.sh`. Quy ước: "được phép" = mã khác 401/403 (dữ liệu giả `999999`/body rỗng nên không đổi dữ liệu); chưa đăng nhập → 401; sai vai trò → 403.

| Nhóm endpoint | Không token | KhachHang | NhanVien | Admin |
|---|---|---|---|---|
| Công khai (`cau-hinh/cong-khai`, `loai-san`, `khung-gio`, `san`, `lich-san`, `dang-xuat`) | cho phép | cho phép | cho phép | cho phép |
| `tai-khoan/toi` (xem, sửa, đổi mật khẩu) | 401 | cho phép | cho phép | cho phép |
| `dat-san/*` (đặt, đơn của tôi, hủy) | 401 | cho phép | 403 | 403 |
| `quan-ly/{lich-san,dat-san,hoa-don,khach-hang}`, `thong-ke/hom-nay`, thanh toán | 401 | 403 | cho phép | cho phép |
| `quan-ly/thong-ke/*` (5 endpoint) | 401 | 403 | 403 | cho phép |
| `quan-ly/{cau-hinh,khung-gio,loai-san,san,tai-khoan}` (kể cả ảnh sân) | 401 | 403 | 403 | cho phép |

Kết quả chạy: **236/236 ô đúng** (59 endpoint × 4 vai trò). Kiểm tra bổ sung:

| Mã | Nội dung | Kết quả | Đạt |
|---|---|---|---|
| PQ-01 | Khách xem đơn của người khác | 404 | ✔ |
| PQ-02 | Khách hủy đơn của người khác | 404 | ✔ |
| PQ-03 | Nhân viên gọi API Admin (`tong-quan`, `tai-khoan`) | 403 | ✔ |
| PQ-04 | Khách gọi API nhân viên | 403 | ✔ |
| PQ-05 | Làm mới token khi không có cookie | 401 | ✔ |
| PQ-06 | Tài khoản bị khóa không refresh được token (xem TC-10-08) | 401 | ✔ |

Ghi chú: route upload ảnh dùng `[Consumes(multipart)]` nên gửi sai Content-Type sẽ ra 415 trước bước phân quyền; không lộ dữ liệu, script đã gửi đúng multipart.
