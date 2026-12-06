# STEP 10 – TÁC VỤ NỀN & HOÀN THIỆN

**Tổng quan GĐ 4:** [plan.md](plan.md) · **Phụ thuộc:** step 06–09 · **UC:** UC20 · **Chức năng:** F26

**Mục tiêu:**
- Hệ thống tự hủy đơn quá hạn xác nhận.
- Rà soát toàn bộ phân quyền, bảo mật, hiệu năng bundle và giao diện.
- Dọn code, cập nhật tài liệu, để bàn giao sang GĐ 5 (dữ liệu demo, kiểm thử tổng thể).

## 1. Tác vụ nền tự hủy đơn quá hạn (UC20, BR09, BR12)

### 1.1. `Services/Nen/TuHuyDonQuaHanService.cs` – `BackgroundService`

- Chu kỳ: `PeriodicTimer`, mặc định **5 phút**, cấu hình được qua `TacVuNen:ChuKyPhut`. Chạy **một lần ngay khi khởi động**.
- Mỗi lần chạy, tạo scope, rồi:
  1. Lấy đơn `ChoXacNhan` có `NgayDa ≤ HomNay`, kèm giờ bắt đầu của các khung (lọc thô bằng SQL).
  2. Trong bộ nhớ, chọn những đơn có `QuyTacDatSan.BatDauSomNhat(...) ≤ BayGio`.
  3. Với mỗi đơn, cập nhật có điều kiện (`WHERE TrangThai = 'ChoXacNhan'`):
     - `DaHuy`, `ConHieuLuc = null`.
     - `NguoiHuyId = null`, `ThoiGianHuy = BayGio`, `LyDoHuy = "Tự hủy do quá hạn xác nhận"`.
  4. Đưa email `MauEmail.DonTuHuy` vào hàng đợi.
  5. Ghi log `"Tự hủy {SoDon} đơn quá hạn: {DanhSachMa}"`.
- Lỗi trong một lần chạy: ghi log và tiếp tục chu kỳ sau. Service không được chết.
- Cập nhật có điều kiện nên nếu nhân viên xác nhận đúng lúc tác vụ chạy, thao tác nào đến trước thì thắng, không ghi đè nhau.
- FE: đơn bị hủy bởi hệ thống hiển thị "Hệ thống" ở dòng thời gian (vì `NguoiHuyId` null).

### 1.2. Test case

| Mã | Chức năng / Đầu vào | Kết quả mong đợi |
|---|---|---|
| TC-10-01 | Tạo đơn online cho khung hôm nay bắt đầu sau ~10 phút, không xác nhận; đợi qua giờ bắt đầu + ≤ 5 phút | Đơn `DaHuy`, lý do "Tự hủy do quá hạn xác nhận", ô được giải phóng, có mail, có log |
| TC-10-02 | Đơn `DaXacNhan` đã qua giờ | Không bị tác vụ đụng tới |
| TC-10-03 | Đơn `ChoXacNhan` ngày mai | Không bị hủy |
| TC-10-04 | Khởi động lại API khi đang có đơn quá hạn | Bị hủy ngay ở lần chạy đầu |
| TC-10-05 | Đơn 2 khung không liền (17:30 và 20:30), lúc 17:31 | Bị hủy (tính theo khung sớm nhất, BR12) |

> Muốn thử nhanh: đặt `TacVuNen__ChuKyPhut=1` trong `docker-compose.override.yml` khi kiểm thử, xong thì bỏ.

## 2. Rà soát phân quyền toàn bộ API

- Lập bảng **ma trận quyền**: mọi endpoint × {không token, KhachHang, NhanVien, Admin} → mã mong đợi.
- Viết script `scripts/kiem-tra-phan-quyen.sh` (curl, đọc mật khẩu từ biến môi trường của container như các step trước) để chạy tự động và in ra các ô sai.
- Kết quả đưa vào `report/assets/test-cases.md`, mục "Phân quyền" (nguyên liệu cho Chương 4.5).
- Kiểm tra thêm:
  - Khách không đọc/hủy được đơn của người khác (404).
  - Nhân viên không gọi được API Admin.
  - Tài khoản bị khóa không refresh được token.
- **Xóa endpoint thử nghiệm** `POST /api/xac-thuc/thu-email` và route `/admin/_mau` (step 01).

## 3. Bảo mật bổ sung *(đề xuất, nhỏ)*

| Hạng mục | Làm |
|---|---|
| Giới hạn tần suất | `AddRateLimiter`, fixed window theo IP: `dang-nhap` 10 lần/phút, `quen-mat-khau` 3 lần/phút, `dang-ky` 5 lần/phút → 429 kèm thông báo tiếng Việt |
| Header bảo mật (nginx prod) | `X-Content-Type-Options nosniff`, `X-Frame-Options DENY`, `Referrer-Policy strict-origin-when-cross-origin` |
| Cookie | Xác nhận `Secure` được bật ở prod (nếu demo chạy http://localhost thì ghi rõ lý do giữ `Secure=false`) |
| Bí mật | Kiểm tra lại `.env` không bị commit; nhắc đổi `JWT_KEY` (đã lộ trong chat ở GĐ 3) |

## 4. Hiệu năng frontend

- **Lazy load:** toàn bộ trang `/admin/*` và trang in hóa đơn dùng `lazy()` của React Router 7. Recharts chỉ được import trong trang Thống kê.
- `build.rollupOptions.output.manualChunks`: tách `react`, `recharts`, `date-fns`.
- Mục tiêu: chunk đầu (trang khách) **< 250 KB gzip**, không có cảnh báo chunk > 500 KB khi `npm run build`. Ghi kích thước trước/sau vào báo cáo.
- Ảnh sân: `loading="lazy"`, có `width`/`height` để tránh nhảy layout.

## 5. Rà soát giao diện (skill ui-ux-pro-max)

Chạy skill **ui-ux-pro-max** ở chế độ review cho các màn hình chính: M01, M04, M05, M07, M20, M21, M23, M32. Kiểm tra:
- Độ tương phản, focus, nhãn của ô nhập, thông báo lỗi.
- Trạng thái đang tải/rỗng/lỗi.
- Responsive phần khách (375px, 768px, 1280px); admin ở 1366px.
- Tính nhất quán: khoảng cách, nút, badge.

Sửa các điểm đánh giá *cao/trung bình*; điểm thấp ghi vào "Hướng phát triển".

## 6. Dọn dẹp & tài liệu

- [ ] `dotnet build` không cảnh báo; `npm run lint` sạch; `npm run format`
- [ ] Xóa code chết, `console.log`, TODO đã xử lý
- [ ] `README.md`: danh sách chức năng theo vai trò, ảnh chụp màn hình (để GĐ 5 bổ sung), mục "Tác vụ nền", lệnh chạy script phân quyền
- [ ] Cập nhật [../02-thiet-ke/plan.md](../02-thiet-ke/plan.md): thêm mục **"Thay đổi trong quá trình cài đặt"**, tổng hợp các mục "Khác với thiết kế" của step 01–10, và endpoint mới (hóa đơn, gợi ý khách, thứ tự ảnh…)
- [ ] Cập nhật bảng tiến độ ở [plan.md](plan.md) và [../plan-tong-quan.md](../plan-tong-quan.md)
- [ ] Xuất script SQL CSDL: `dotnet ef migrations script -o ../../database/quanlysanbong.sql --idempotent` (thư mục `database/` theo README)
- [ ] Kiểm tra bản prod: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`; chạy lại một luồng đầy đủ (đặt → xác nhận → nhận sân → thanh toán → in → thống kê)

## 7. Thứ tự làm

1. Tác vụ tự hủy + TC-10-01 → 05.
2. Ma trận + script phân quyền; xóa endpoint/route thử nghiệm.
3. Rate limit + header nginx.
4. Lazy load + chia chunk, đo kích thước.
5. Review giao diện bằng ui-ux-pro-max, sửa.
6. Dọn code, tài liệu, script SQL, chạy thử bản prod.

## 8. Định nghĩa hoàn thành GĐ 4

- [ ] Bảng tiến độ ở [plan.md](plan.md): 10/10 step có đủ 4 dấu ✔
- [ ] Ma trận phân quyền 100% đúng
- [ ] Luồng nghiệp vụ đầy đủ chạy được trên bản prod (cổng 8080)
- [ ] `report/assets/test-cases.md` có đủ test case TC-01 → TC-10 + ma trận phân quyền

## 9. File thay đổi dự kiến

```
backend: Services/Nen/TuHuyDonQuaHanService.cs, Services/Email/MauEmail/DonTuHuy.cs (mới);
         Program.cs (HostedService, RateLimiter), Controllers/XacThucController.cs (xóa thu-email), appsettings.json
frontend: src/routes/router.tsx (lazy), vite.config.ts (manualChunks), nginx.conf (header), các trang sửa theo review UI
scripts/kiem-tra-phan-quyen.sh, database/quanlysanbong.sql (mới); README.md (sửa)
plan/: 02-thiet-ke/plan.md, 04-cai-dat-chuc-nang/plan.md, plan-tong-quan.md (cập nhật – ngoài repo)
```

## 10. Gợi ý commit

```
hoan-thien: tự hủy đơn quá hạn, rà soát phân quyền, tối ưu bundle

- Tác vụ nền tự hủy đơn chờ xác nhận quá giờ khung sớm nhất (5 phút/lần),
  cập nhật có điều kiện, gửi email
- Script kiểm tra ma trận phân quyền toàn bộ API; xóa endpoint thử nghiệm
- Giới hạn tần suất đăng nhập/quên mật khẩu/đăng ký; header bảo mật nginx
- Lazy load trang quản trị, tách chunk recharts; rà soát giao diện
- Cập nhật README, xuất script SQL
```
