# STEP 01 – NỀN TẢNG DÙNG CHUNG

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** GĐ 3 (commit b85d308) · **Màn hình:** M01 (header/footer), khung M20 (AdminLayout)

**Mục tiêu:** dựng sẵn các thành phần mà mọi step sau đều dùng, để step 02–10 chỉ tập trung vào nghiệp vụ:
- Backend: đồng hồ, cấu hình động có cache, hàng đợi email, xử lý lỗi trùng khóa.
- Frontend: bộ component, toast, icon, layout admin đầy đủ menu, header/footer lấy dữ liệu thật.

## 0. Phạm vi

| Làm | Không làm (để step sau) |
|---|---|
| `IDongHo`, `ICauHinhService` (đọc + cache), `GET /api/cau-hinh/cong-khai` | Trang quản trị cấu hình (step 04) |
| `IHangDoiEmail` + `GuiEmailNenService` + khung mẫu email HTML | Các mẫu email nghiệp vụ cụ thể (step 02, 06, 07) |
| Tiện ích nhận biết lỗi trùng khóa MySQL 1062 → 409 | |
| 10 component dùng chung, nhãn/màu trạng thái, toast, icon | Bảng dữ liệu cụ thể của từng module |
| AdminLayout: sidebar đủ menu theo vai trò, thu gọn trên điện thoại; trang "Đang xây dựng" cho mục chưa làm | Nội dung các trang admin |
| Header khách: menu tài khoản (Hồ sơ, Đơn của tôi, Đăng xuất); footer lấy cấu hình | Nội dung trang chủ (step 05) |
| Rà soát design tokens bằng skill **ui-ux-pro-max** | |

> **Điều chỉnh so với plan tổng quan:** hàng đợi email chuyển từ step 06 lên step 01, vì step 02 (quên mật khẩu) đã cần gửi mail.

## 1. Backend

### 1.1. Đồng hồ hệ thống – `Services/DongHo.cs`

```csharp
public interface IDongHo
{
    DateTime BayGio { get; }        // giờ Việt Nam (UTC+7), Kind = Unspecified
    DateOnly HomNay { get; }
    TimeOnly GioHienTai { get; }
}
```

- Cài đặt: `DateTime.UtcNow.AddHours(7)`. Việt Nam không có giờ mùa hè, nên không phụ thuộc vào TZ của container.
- Đăng ký **Singleton**.
- **Refactor:** thay toàn bộ `DateTime.Now` hiện có bằng `IDongHo`.
  - Ở `AppDbContext.GanThongTinTheoDoi`, `AuthService` (5 chỗ) và `SeedData`.
  - `TokenService` giữ `UtcNow` vì `exp` của JWT là UTC.
- `AppDbContext` nhận thêm `IDongHo?` (optional, giống `INguoiDungHienTai`) để không làm hỏng design-time factory khi tạo migration.

### 1.2. Cấu hình động – `Services/CauHinhService.cs`

```csharp
public interface ICauHinhService
{
    Task<IReadOnlyDictionary<string, string>> LayTatCaAsync(CancellationToken ct = default);
    Task<string> LayChuoiAsync(string khoa, CancellationToken ct = default);
    Task<int> LaySoNguyenAsync(string khoa, CancellationToken ct = default);
    Task<bool> LayBoolAsync(string khoa, CancellationToken ct = default);
    Task<TimeOnly> LayGioAsync(string khoa, CancellationToken ct = default);
    void XoaCache();
}
```

- Cache bằng `IMemoryCache` (khóa `"cau-hinh"`, hết hạn 10 phút). Step 04 gọi `XoaCache()` sau khi Admin cập nhật.
- Khóa cấu hình gom vào hằng số `Common/KhoaCauHinh.cs` (`TenCoSo`, `GioMoCua`, `SoGioDuocHuy`, `SoDonChoToiDa`, …) để không gõ chuỗi tay ở nhiều nơi.
- **Seed:** thêm `SoDonChoToiDa = 3` ("Số đơn chờ xác nhận tối đa của một khách") vào danh sách của `TaoCauHinhAsync`. Hàm này đã có cơ chế chỉ thêm khóa còn thiếu, nên DB hiện tại tự được bổ sung khi API khởi động lại.

### 1.3. API công khai – `Controllers/CongKhaiController.cs`

| Method | URL | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/cau-hinh/cong-khai` | Công khai | Trả `CauHinhCongKhaiResponse` |

```jsonc
{ "tenCoSo": "Sân bóng TH", "diaChi": "...", "soDienThoai": "0909111222", "emailLienHe": "...",
  "gioMoCua": "05:30", "gioDongCua": "22:00", "soGioDuocHuy": 2, "soNgayDatTruocToiDa": 14,
  "soDonChoToiDa": 3, "nganHang": "Vietcombank", "soTaiKhoan": "999999", "chuTaiKhoan": "CHU SAN BONG TH" }
```

Response không trả `BatGuiEmail` vì đây là thông tin nội bộ.

### 1.4. Hàng đợi email – `Services/Email/`

| File | Nội dung |
|---|---|
| `HangDoiEmail.cs` | `IHangDoiEmail.Them(ThuEmail thu)` ghi vào `Channel<ThuEmail>` bounded (500, `DropOldest`) – Singleton. `record ThuEmail(string Den, string TieuDe, string NoiDungHtml)` |
| `GuiEmailNenService.cs` | `BackgroundService` đọc channel. Nếu `BatGuiEmail = false` thì chỉ ghi log; ngược lại gọi `IEmailService.GuiAsync`. Lỗi chỉ ghi log và không thử lại (đủ cho đồ án) |
| `MauEmail/KhungEmail.cs` | `KhungEmail.Tao(tenCoSo, tieuDe, noiDungHtml)` → HTML có header màu brand, nội dung, footer địa chỉ/SĐT. Mọi giá trị chèn vào đều qua `WebUtility.HtmlEncode` |

`IEmailService` và `ICauHinhService` là Scoped, nên `GuiEmailNenService` tạo scope bằng `IServiceScopeFactory` cho mỗi thư.

### 1.5. Lỗi trùng khóa – `Common/LoiCoSoDuLieu.cs`

```csharp
public static bool LaTrungKhoa(this DbUpdateException ex)
    => ex.InnerException is MySqlException { ErrorCode: MySqlErrorCode.DuplicateKeyEntry };
```

- Dùng trong service: `catch (DbUpdateException ex) when (ex.LaTrungKhoa()) { throw new XungDotException("..."); }`.
- Middleware thêm một nhánh dự phòng: `DbUpdateException` trùng khóa chưa được bắt sẽ trả 409 "Dữ liệu bị trùng".

## 2. Frontend

### 2.1. Thư viện

```
npm install lucide-react sonner date-fns
```

Chạy trong container web (`docker compose exec web npm install ...`) để named volume `node_modules` được cập nhật. Sau đó chạy `npm install` trên Windows để IDE nhận type.

### 2.2. Component dùng chung – `src/components/ui/`

| Component | Props chính | Ghi chú |
|---|---|---|
| `TieuDeTrang` | `tieuDe`, `moTa?`, `hanhDong?` (ReactNode bên phải) | Đầu mỗi trang admin |
| `BangDuLieu<T>` | `cot: {khoa, tieuDe, hienThi?(row), canPhai?, rong?}[]`, `duLieu`, `dangTai`, `khiRong?`, `khoaDong(row)`, `onBamDong?` | Bọc `overflow-x-auto`; có trạng thái đang tải (skeleton 5 dòng) và rỗng |
| `PhanTrang` | `trang`, `kichThuoc`, `tongSo`, `onDoiTrang` | "Hiển thị 1–10 / 125", nút trước/sau + số trang rút gọn |
| `Modal` | `mo`, `onDong`, `tieuDe`, `children`, `chanTrang?`, `kichCo? sm/md/lg` | Dùng `<dialog>` gốc (`showModal()`): sẵn focus trap, Esc, backdrop |
| `HopThoaiXacNhan` | `mo`, `tieuDe`, `noiDung`, `nhanXacNhan`, `kieu? chinh/nguyHiem`, `dangXuLy`, `onXacNhan`, `onDong`, `yeuCauLyDo?` | Khi `yeuCauLyDo`, có thêm textarea lý do (bắt buộc ≥ 3 ký tự); dùng cho hủy / từ chối |
| `Select` | giống `Input`: `nhan`, `loi`, `ref`, `children` | |
| `Textarea` | giống `Input` | Có đếm ký tự khi có `maxLength` |
| `NhanTrangThai` | `trangThai` (union), `loai: 'datSan' \| 'san' \| 'taiKhoan'` | Badge màu theo bảng 2.3 |
| `TrangThaiRong` | `icon?`, `tieuDe`, `moTa?`, `hanhDong?` | |
| `ODangTai` | `chieuCao?` | Spinner giữa khối, dùng khi tải chi tiết |

Ngoài ra:
- `Button` có thêm prop `icon` (component lucide) và kích cỡ `sm`.
- `Input` dùng chung một kiểu viền/focus với `Select` và `Textarea`.

### 2.3. Nhãn và màu trạng thái – `src/utils/trangThai.ts`

| Trạng thái đơn | Nhãn | Màu badge (Tailwind) |
|---|---|---|
| `ChoXacNhan` | Chờ xác nhận | amber |
| `DaXacNhan` | Đã xác nhận | blue |
| `DaNhanSan` | Đã nhận sân | violet |
| `HoanThanh` | Hoàn thành | green (brand) |
| `DaHuy` | Đã hủy | slate |
| `KhongDen` | Không đến | red |

- Thêm nhãn cho `TrangThaiSan` (Hoạt động: green · Bảo trì: orange · Ngừng hoạt động: slate), `NguonDat` và `HinhThucThanhToan`.
- Các union type đặt trong `src/types/datSan.ts` và `src/types/san.ts` (tạo sớm để các step sau import).

### 2.4. Toast và xử lý lỗi chung

- `<Toaster richColors position="top-right" />` đặt trong `App.tsx`.
- `src/utils/loi.ts` thêm `layLoiTruong(e)`: map `errors` của ProblemDetails 400 vào `setError` của React Hook Form.
- `QueryClient`: `retry` = 1 cho query, bỏ retry khi lỗi 4xx; `refetchOnWindowFocus: true`; mutation không retry.

### 2.5. Cấu hình công khai

- `src/api/congKhaiApi.ts` và `src/hooks/useCauHinhCongKhai.ts` (`queryKey ['cau-hinh','cong-khai']`, `staleTime` 5 phút).
- **CustomerLayout:**
  - Header: tên cơ sở lấy từ API. Nav gồm Trang chủ, Sân bóng, Đặt sân (link tới route của step 05, tạm thời trỏ trang "Đang xây dựng").
  - Menu tài khoản dạng dropdown: Hồ sơ, Đơn của tôi, Quản trị (nếu NV/AD), Đăng xuất.
  - Trên điện thoại header có nút hamburger.
  - Footer: địa chỉ, SĐT (`tel:`), email, giờ mở cửa.

### 2.6. AdminLayout đầy đủ

Menu khai báo một lần trong `src/layouts/menuAdmin.ts`:

| Nhóm | Mục | Route | Vai trò | Icon |
|---|---|---|---|---|
| Nghiệp vụ | Bảng điều khiển | `/admin` | NV, AD | LayoutDashboard |
| | Lịch sân | `/admin/lich-san` | NV, AD | CalendarDays |
| | Đơn đặt sân | `/admin/dat-san` | NV, AD | ClipboardList |
| | Khách hàng | `/admin/khach-hang` | NV, AD | Users |
| Quản trị | Thống kê | `/admin/thong-ke` | AD | BarChart3 |
| | Sân | `/admin/san` | AD | Goal |
| | Loại sân | `/admin/loai-san` | AD | Layers |
| | Khung giờ | `/admin/khung-gio` | AD | Clock |
| | Tài khoản | `/admin/tai-khoan` | AD | UserCog |
| | Cấu hình | `/admin/cau-hinh` | AD | Settings |

- Desktop (≥ `lg`): sidebar cố định rộng 240px. Điện thoại: sidebar dạng drawer, mở bằng nút hamburger, tự đóng khi chọn mục.
- Topbar: tên người dùng, vai trò, link "Về trang khách", nút đăng xuất.
- Route `/admin/*` dành cho Admin được bọc thêm `ProtectedRoute vaiTro={['Admin']}`, nên nhân viên vào sẽ bị chuyển tới `/403`.
- Các mục chưa làm dẫn tới `TrangDangXayDung` (ghi "Chức năng sẽ có ở step NN"); mỗi step sau thay bằng trang thật.

### 2.7. Design tokens (rà soát bằng ui-ux-pro-max)

- Chạy skill `ui-ux-pro-max` với ngữ cảnh "web quản lý/đặt sân thể thao, React + Tailwind, màu brand xanh lá" để chốt:
  - Thang màu trạng thái.
  - Độ tương phản chữ/nền (WCAG AA).
  - Kiểu focus ring.
  - Bán kính bo góc, bóng đổ, khoảng cách.
  - Cỡ chữ bảng dữ liệu.
  - Vùng chạm ≥ 44px trên điện thoại.
- Kết quả ghi vào `@theme` trong `src/index.css`, kèm một mục ngắn "Quy ước giao diện" ở cuối file này để các step sau theo.

## 3. Thứ tự làm

1. BE: `IDongHo` + refactor `DateTime.Now` → `dotnet build`.
2. BE: `KhoaCauHinh`, `CauHinhService` + cache, seed `SoDonChoToiDa`, `CongKhaiController`.
3. BE: hàng đợi email + `GuiEmailNenService` + `KhungEmail`. Chuyển `thu-email` sang dùng hàng đợi để kiểm thử.
4. BE: `LaTrungKhoa` + nhánh 409 dự phòng ở middleware.
5. FE: cài thư viện; chạy ui-ux-pro-max, cập nhật `@theme`.
6. FE: component dùng chung + `trangThai.ts` + types.
7. FE: Toaster, QueryClient, hook cấu hình công khai, CustomerLayout (header/footer/menu tài khoản).
8. FE: `menuAdmin.ts`, AdminLayout responsive, route placeholder, `TrangDangXayDung`.
9. Kiểm thử theo mục 4–5; build, lint; ghi test case.

## 4. Test case API

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-01-01 | `GET /api/cau-hinh/cong-khai` không token | 200, đủ 12 trường; không có `batGuiEmail` |
| TC-01-02 | Sau khi khởi động lại API, đếm khóa `SoDonChoToiDa` trong bảng `CauHinh` | Có đúng 1 dòng, giá trị `3` |
| TC-01-03 | Sửa trực tiếp `TenCoSo` trong DB rồi gọi lại TC-01-01 | Vẫn trả giá trị cũ (cache); sau khi restart API thì trả giá trị mới. Xác nhận cache hoạt động |
| TC-01-04 | `POST /api/xac-thuc/thu-email` (Admin) | Trả về ngay (< 300 ms). Log ghi "Đã gửi email"; hộp thư nhận mail có khung mẫu mới |
| TC-01-05 | Đặt `BatGuiEmail = false` trong DB, restart, gọi TC-01-04 | 200; log ghi "Bỏ qua gửi email (BatGuiEmail = false)"; không có mail |
| TC-01-06 | Đăng ký tài khoản mới, đọc `NgayTao` trong DB | Trùng giờ Việt Nam hiện tại (±1 phút) |

## 5. Checklist giao diện (bạn tự thử)

- [ ] Header khách hiển thị "Sân bóng TH" từ API; footer có địa chỉ, SĐT bấm gọi được, giờ mở cửa
- [ ] Đã đăng nhập: menu tài khoản có Hồ sơ / Đơn của tôi / Đăng xuất; tài khoản NV/AD có thêm "Quản trị"
- [ ] Thu nhỏ < 768px: header khách có hamburger, menu mở/đóng được
- [ ] Đăng nhập **admin**: sidebar đủ 10 mục, chia 2 nhóm; mục chưa làm mở trang "Đang xây dựng"
- [ ] Đăng nhập **nhân viên**: chỉ thấy 4 mục nhóm Nghiệp vụ; gõ tay `/admin/san` thì bị chuyển tới `/403`
- [ ] Admin trên điện thoại: sidebar thành drawer, chọn mục thì drawer tự đóng
- [ ] Trang thử component (chỉ có ở dev, `/admin/_mau`): bảng có loading/rỗng, phân trang, modal (Esc để đóng), hộp thoại xác nhận có lý do, các badge trạng thái, toast thành công/lỗi
- [ ] Tab bàn phím: focus ring nhìn rõ ở nút, input và mục menu

> Trang `/admin/_mau` chỉ đăng ký route khi `import.meta.env.DEV`, và bị xóa ở step 10.

## 6. Khác với thiết kế

- Thêm khóa cấu hình `SoDonChoToiDa` (đã nêu ở G6).
- Hàng đợi email nền: thiết kế GĐ 2 gọi `EmailService` trực tiếp.

## 7. File thay đổi dự kiến

```
backend/QuanLySanBong.Api/
  Common/KhoaCauHinh.cs, Common/LoiCoSoDuLieu.cs                       (mới)
  Services/DongHo.cs, Services/CauHinhService.cs                       (mới)
  Services/Email/HangDoiEmail.cs, GuiEmailNenService.cs, MauEmail/KhungEmail.cs (mới)
  Controllers/CongKhaiController.cs, Models/Dtos/CongKhai/CauHinhCongKhaiResponse.cs (mới)
  Data/AppDbContext.cs, Data/SeedData.cs, Services/AuthService.cs, Middleware/XuLyLoiMiddleware.cs,
  Controllers/XacThucController.cs, Program.cs                          (sửa)
frontend/quanlysanbong-web/
  package.json, package-lock.json, src/index.css, src/main.tsx, src/App.tsx          (sửa)
  src/components/ui/{TieuDeTrang,BangDuLieu,PhanTrang,Modal,HopThoaiXacNhan,Select,Textarea,NhanTrangThai,TrangThaiRong,ODangTai}.tsx (mới)
  src/components/ui/{Button,Input}.tsx                                  (sửa)
  src/utils/trangThai.ts, src/types/{datSan,san,cauHinh}.ts             (mới)
  src/api/congKhaiApi.ts, src/hooks/useCauHinhCongKhai.ts               (mới)
  src/layouts/{CustomerLayout,AdminLayout}.tsx, src/routes/router.tsx    (sửa)
  src/layouts/menuAdmin.ts, src/pages/TrangDangXayDung.tsx, src/pages/admin/MauComponent.tsx (mới)
```

## 8. Gợi ý commit

```
nen-tang: component dùng chung, cấu hình động, hàng đợi email

- Backend: IDongHo (giờ VN), CauHinhService có cache + API cấu hình công khai,
  hàng đợi email nền (Channel + BackgroundService), khung mẫu email,
  chuyển lỗi trùng khóa MySQL thành 409
- Frontend: bộ component dùng chung (bảng, phân trang, modal, hộp thoại xác nhận,
  badge trạng thái...), toast sonner, icon lucide, AdminLayout đủ menu theo vai trò,
  header/footer lấy cấu hình từ API
```
