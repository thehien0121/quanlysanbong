# STEP 02 – TÀI KHOẢN

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 01 · **UC:** UC03, UC04, UC17 · **Chức năng:** F03, F04, F21 · **Màn hình:** M08, M11, M12, M30

**Mục tiêu:**
- Người dùng tự lấy lại mật khẩu qua email, sửa hồ sơ và đổi mật khẩu.
- Admin quản lý tài khoản: tạo tài khoản nhân viên/admin, khóa/mở khóa, đổi vai trò.

## 0. Quy tắc áp dụng

| Mã | Quy tắc |
|---|---|
| BR11 | Tài khoản bị khóa không đăng nhập được |
| TK1 *(mặc định)* | Quên mật khẩu **luôn trả 200** với cùng một thông báo, kể cả khi email không tồn tại, để không lộ email nào đã đăng ký |
| TK2 *(mặc định)* | Link đặt lại có hiệu lực **30 phút**, dùng một lần (Identity đổi security stamp sau khi đặt lại) |
| TK3 | Đặt lại hoặc đổi mật khẩu → **thu hồi mọi refresh token**: các thiết bị khác bị đăng xuất. Sau khi đổi mật khẩu, FE yêu cầu đăng nhập lại |
| TK4 | SĐT là duy nhất (bảng `KhachHang` + `AspNetUsers.PhoneNumber`). Trùng → 409 |
| TK5 *(mặc định)* | Admin chỉ đổi vai trò giữa **NhanVien ↔ Admin**. Tài khoản KhachHang giữ nguyên vai trò, vì nó gắn với bản ghi `KhachHang` và lịch sử đơn |
| TK6 | Admin **không tự khóa / tự hạ quyền** chính mình. Hệ thống luôn còn ≥ 1 Admin chưa bị khóa |
| TK7 | Khóa = `LockoutEnd = DateTimeOffset.MaxValue` + thu hồi refresh token. Access token hiện tại vẫn sống tối đa 15 phút (chấp nhận, ghi vào hạn chế) |

## 1. Backend

### 1.1. Cấu hình

- `Program.cs`: `services.Configure<DataProtectionTokenProviderOptions>(o => o.TokenLifespan = TimeSpan.FromMinutes(30))`. `AddDefaultTokenProviders()` đã có từ GĐ 3.
- Link đặt lại: `{FrontendUrl}/dat-lai-mat-khau?email={email}&token={token}`, với token mã hóa bằng `WebEncoders.Base64UrlEncode`.

### 1.2. Endpoint

**XacThucController** (thêm)

| Method | URL | Quyền | Body | Kết quả |
|---|---|---|---|---|
| POST | `/api/xac-thuc/quen-mat-khau` | Công khai | `{ email }` | 200 `{ thongBao }`. Nếu email tồn tại và tài khoản chưa khóa → đưa mail `MauEmail.DatLaiMatKhau` vào hàng đợi |
| POST | `/api/xac-thuc/dat-lai-mat-khau` | Công khai | `{ email, token, matKhauMoi }` | 204. Token sai/hết hạn → 400 "Liên kết không hợp lệ hoặc đã hết hạn" |

**TaiKhoanCuaToiController** (thêm)

| Method | URL | Quyền | Body | Kết quả |
|---|---|---|---|---|
| PUT | `/api/tai-khoan/toi` | ĐN | `{ hoTen, soDienThoai }` | 200 hồ sơ mới. Với khách hàng: cập nhật luôn `KhachHang.HoTen/SoDienThoai` (trong transaction) |
| PUT | `/api/tai-khoan/toi/mat-khau` | ĐN | `{ matKhauHienTai, matKhauMoi }` | 204. Sai mật khẩu hiện tại → 400 |

**QuanLyTaiKhoanController** – `api/quan-ly/tai-khoan`, `[Authorize(Roles = Admin)]`

| Method | URL | Body / Query | Kết quả |
|---|---|---|---|
| GET | `/` | `vaiTro?`, `tuKhoa?` (email/tên/SĐT), `trangThai?` (`HoatDong`/`BiKhoa`), `trang`, `kichThuoc` | `KetQuaPhanTrang<TaiKhoanResponse>` |
| POST | `/` | `{ hoTen, email, soDienThoai, matKhau, vaiTro: NhanVien\|Admin }` | 201. Trùng email/SĐT → 409 |
| PUT | `/{id}/vai-tro` | `{ vaiTro: NhanVien\|Admin }` | 200. Vi phạm TK5/TK6 → 400 |
| POST | `/{id}/khoa` | – | 204. Vi phạm TK6 → 400 |
| POST | `/{id}/mo-khoa` | – | 204 (đồng thời reset số lần đăng nhập sai) |

```jsonc
// TaiKhoanResponse
{ "id": 2, "hoTen": "Nhân viên 1", "email": "nhanvien@sanbong.local", "soDienThoai": "0901000002",
  "vaiTro": "NhanVien", "biKhoa": false, "ngayTao": "2026-12-06T14:29:35" }
```

### 1.3. Service

- `AuthService` thêm `QuenMatKhauAsync`, `DatLaiMatKhauAsync`, `DoiMatKhauAsync`, `CapNhatHoSoAsync`.
- Tách hàm `ThuHoiTatCaPhienAsync(nguoiDungId)` để dùng lại ở TK3/TK7.
- `QuanLyTaiKhoanService` mới: danh sách (join `AspNetUserRoles`, chiếu thẳng DTO), tạo, đổi vai trò, khóa, mở khóa.
- Mẫu email `MauEmail/DatLaiMatKhau.cs`: lời chào, nút "Đặt lại mật khẩu", ghi chú "hết hạn sau 30 phút, bỏ qua nếu bạn không yêu cầu".
- DTO validate: email hợp lệ; SĐT `^0\d{9}$`; mật khẩu ≥ 8 ký tự, có chữ thường và chữ số (giống đăng ký); họ tên 2–100 ký tự.

## 2. Frontend

| Màn hình | Route | Nội dung |
|---|---|---|
| M11 Quên mật khẩu | `/quen-mat-khau` | Ô email → gửi → hiện khung "Nếu email tồn tại, chúng tôi đã gửi hướng dẫn…". Link từ trang đăng nhập |
| M12 Đặt lại mật khẩu | `/dat-lai-mat-khau?email=&token=` | Thiếu tham số → báo link không hợp lệ. Form mật khẩu mới + nhập lại → thành công thì chuyển tới `/dang-nhap` kèm toast |
| M08 Hồ sơ | `/tai-khoan` (ProtectedRoute, mọi vai trò) | Hai thẻ: **Thông tin** (họ tên, SĐT; email chỉ đọc) và **Đổi mật khẩu** (hiện tại, mới, nhập lại). Đổi xong → toast, `xoaPhien()`, chuyển tới `/dang-nhap` |
| M30 Tài khoản | `/admin/tai-khoan` (AD) | `TieuDeTrang` + nút "Tạo tài khoản"; bộ lọc vai trò/trạng thái + ô tìm (debounce 400 ms); `BangDuLieu`: Họ tên, Email, SĐT, Vai trò, Trạng thái, Ngày tạo, Thao tác (Đổi vai trò, Khóa/Mở khóa). Dòng của chính mình không có nút thao tác |

- Modal "Tạo tài khoản" và "Đổi vai trò"; khóa/mở khóa dùng `HopThoaiXacNhan` (khóa dùng kiểu `nguyHiem`).
- `src/api/taiKhoanApi.ts`, `src/hooks/useTaiKhoan.ts`, `src/types/taiKhoan.ts`, `src/schemas/matKhau.ts` (dùng chung quy tắc mật khẩu Zod với trang đăng ký).
- Cập nhật hồ sơ thành công → cập nhật `nguoiDung` trong `authStore` (header đổi tên ngay).

## 3. Thứ tự làm

1. BE: token lifespan, `ThuHoiTatCaPhienAsync`, quên/đặt lại mật khẩu + mẫu email.
2. BE: cập nhật hồ sơ, đổi mật khẩu.
3. BE: `QuanLyTaiKhoanService` + controller.
4. FE: M11, M12, link quên mật khẩu ở M09.
5. FE: M08.
6. FE: M30.
7. Kiểm thử, ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-02-01 | Quên mật khẩu với email `khach@sanbong.local` | 200; hộp thư (hoặc log) có mail chứa link |
| TC-02-02 | Quên mật khẩu với email không tồn tại | 200, cùng thông báo như TC-02-01; không gửi mail |
| TC-02-03 | Đặt lại với token đúng, mật khẩu mới hợp lệ | 204; đăng nhập bằng mật khẩu mới được; refresh token cũ → 401 |
| TC-02-04 | Dùng lại token của TC-02-03 | 400 "Liên kết không hợp lệ hoặc đã hết hạn" |
| TC-02-05 | Đặt lại với mật khẩu `abc` | 400, lỗi trường `matKhauMoi` tiếng Việt |
| TC-02-06 | `PUT /tai-khoan/toi` đổi SĐT thành SĐT của tài khoản khác | 409 |
| TC-02-07 | `PUT /tai-khoan/toi` (khách) đổi họ tên | 200; `AspNetUsers.HoTen` và `KhachHang.HoTen` cùng đổi |
| TC-02-08 | Đổi mật khẩu, sai mật khẩu hiện tại | 400 |
| TC-02-09 | Đổi mật khẩu đúng | 204; refresh token cũ → 401 |
| TC-02-10 | `GET /quan-ly/tai-khoan` bằng token nhân viên / khách / không token | 403 / 403 / 401 |
| TC-02-11 | Admin tạo tài khoản NhanVien mới | 201; đăng nhập được; vào `/admin` được |
| TC-02-12 | Tạo tài khoản trùng email | 409 |
| TC-02-13 | Khóa tài khoản nhân viên rồi đăng nhập bằng tài khoản đó | Khóa 204; đăng nhập → 401 "Tài khoản đã bị khóa"; refresh → 401 |
| TC-02-14 | Mở khóa rồi đăng nhập lại | 204; đăng nhập 200 |
| TC-02-15 | Admin tự khóa chính mình | 400 |
| TC-02-16 | Đổi vai trò tài khoản khách hàng | 400 (TK5) |
| TC-02-17 | Hạ quyền Admin duy nhất (từ tài khoản admin thứ hai đã bị khóa…) | 400 "Hệ thống phải còn ít nhất 1 quản trị viên" |
| TC-02-18 | Lọc `vaiTro=NhanVien&tuKhoa=0901` | Chỉ trả nhân viên có SĐT/tên/email khớp; `tongSo` đúng |

## 5. Checklist giao diện

- [ ] Trang đăng nhập có link "Quên mật khẩu?" → M11
- [ ] M11 gửi xong hiện thông báo trung tính; bấm gửi liên tục thì nút bị khóa khi đang xử lý
- [ ] Mở link trong email → M12 điền sẵn email (chỉ đọc); đặt lại xong chuyển tới đăng nhập
- [ ] Mở link M12 lần hai → báo link hết hạn, có nút "Gửi lại link"
- [ ] M08: sửa tên → header đổi tên ngay; lỗi SĐT trùng hiện dưới ô SĐT
- [ ] M08: đổi mật khẩu → bị đăng xuất, có toast hướng dẫn đăng nhập lại
- [ ] M30: lọc, tìm kiếm, phân trang hoạt động; tạo tài khoản báo lỗi đúng ô; khóa/mở đổi badge ngay
- [ ] M30: dòng của chính mình không có nút khóa / đổi vai trò

## 6. Khác với thiết kế

- Thêm bộ lọc `trangThai` cho danh sách tài khoản.
- TK5 giới hạn phạm vi "đổi vai trò" của UC17.

## 7. File thay đổi dự kiến

```
backend: Controllers/{XacThuc,TaiKhoanCuaToi}Controller.cs (sửa), Controllers/QuanLyTaiKhoanController.cs (mới),
         Services/AuthService.cs (sửa), Services/QuanLyTaiKhoanService.cs (mới),
         Services/Email/MauEmail/DatLaiMatKhau.cs (mới), Models/Dtos/TaiKhoan/*.cs (mới), Program.cs (sửa)
frontend: src/pages/{QuenMatKhau,DatLaiMatKhau,HoSo}.tsx, src/pages/admin/TaiKhoan.tsx (mới),
          src/api/taiKhoanApi.ts, src/hooks/useTaiKhoan.ts, src/types/taiKhoan.ts, src/schemas/matKhau.ts (mới),
          src/pages/{DangNhap,DangKy}.tsx, src/routes/router.tsx (sửa)
```

## 8. Gợi ý commit

```
tai-khoan: quên mật khẩu, hồ sơ cá nhân, quản lý tài khoản

- Quên/đặt lại mật khẩu qua email (token Identity 30 phút, không lộ email tồn tại)
- Hồ sơ: sửa họ tên/SĐT (đồng bộ KhachHang), đổi mật khẩu (thu hồi mọi phiên)
- Admin: danh sách tài khoản có lọc/tìm/phân trang, tạo nhân viên, đổi vai trò,
  khóa/mở khóa (không tự khóa, luôn còn ít nhất 1 admin)
```
