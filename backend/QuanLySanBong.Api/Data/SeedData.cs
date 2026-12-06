using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Data;

/// <summary>
/// Dữ liệu mẫu CƠ BẢN (GĐ 3): vai trò, 3 tài khoản, loại sân, sân, khung giờ, cấu hình.
/// Mỗi phần chỉ thêm khi bảng còn trống, nên chạy lại nhiều lần không bị nhân đôi.
/// Dữ liệu demo (đơn, hóa đơn) sẽ bổ sung ở GĐ 5.
/// </summary>
public static class SeedData
{
    public static async Task KhoiTaoAsync(IServiceProvider services, IConfiguration config, ILogger logger)
    {
        var db = services.GetRequiredService<AppDbContext>();
        var roleManager = services.GetRequiredService<RoleManager<VaiTro>>();
        var userManager = services.GetRequiredService<UserManager<NguoiDung>>();
        var dongHo = services.GetRequiredService<IDongHo>();

        await TaoVaiTroAsync(roleManager);
        await TaoTaiKhoanAsync(db, userManager, config["Seed:MatKhau"], logger, dongHo);
        await TaoSanVaKhungGioAsync(db);
        await TaoCauHinhAsync(db);
    }

    private static async Task TaoVaiTroAsync(RoleManager<VaiTro> roleManager)
    {
        foreach (var ten in TenVaiTro.TatCa)
        {
            if (!await roleManager.RoleExistsAsync(ten))
                await roleManager.CreateAsync(new VaiTro(ten));
        }
    }

    private static async Task TaoTaiKhoanAsync(AppDbContext db, UserManager<NguoiDung> userManager,
        string? matKhau, ILogger logger, IDongHo dongHo)
    {
        if (string.IsNullOrWhiteSpace(matKhau))
        {
            logger.LogWarning("Chưa cấu hình Seed:MatKhau (biến SEED_MAT_KHAU) – bỏ qua tạo tài khoản mẫu");
            return;
        }

        var danhSach = new[]
        {
            (Email: "admin@sanbong.local", HoTen: "Quản trị viên", Sdt: "0901000001", VaiTro: TenVaiTro.Admin),
            (Email: "nhanvien@sanbong.local", HoTen: "Nhân viên Quầy", Sdt: "0901000002", VaiTro: TenVaiTro.NhanVien),
            (Email: "khach@sanbong.local", HoTen: "Nguyễn Văn Khách", Sdt: "0901000003", VaiTro: TenVaiTro.KhachHang),
        };

        foreach (var tk in danhSach)
        {
            if (await userManager.FindByEmailAsync(tk.Email) is not null) continue;

            var nguoiDung = new NguoiDung
            {
                UserName = tk.Email,
                Email = tk.Email,
                EmailConfirmed = true,
                HoTen = tk.HoTen,
                PhoneNumber = tk.Sdt,
                NgayTao = dongHo.BayGio,
            };
            var ketQua = await userManager.CreateAsync(nguoiDung, matKhau);
            if (!ketQua.Succeeded)
            {
                logger.LogError("Không tạo được tài khoản mẫu {Email}: {Loi}", tk.Email,
                    string.Join("; ", ketQua.Errors.Select(e => e.Description)));
                continue;
            }
            await userManager.AddToRoleAsync(nguoiDung, tk.VaiTro);

            if (tk.VaiTro == TenVaiTro.KhachHang)
            {
                db.KhachHang.Add(new KhachHang
                {
                    HoTen = tk.HoTen,
                    SoDienThoai = tk.Sdt,
                    Email = tk.Email,
                    NguoiDungId = nguoiDung.Id,
                });
                await db.SaveChangesAsync();
            }
            logger.LogInformation("Đã tạo tài khoản mẫu {Email} ({VaiTro})", tk.Email, tk.VaiTro);
        }
    }

    private static async Task TaoSanVaKhungGioAsync(AppDbContext db)
    {
        if (!await db.LoaiSan.AnyAsync())
        {
            var san5 = new LoaiSan { TenLoai = "Sân 5 người", SoNguoiMoiDoi = 5, MoTa = "Sân cỏ nhân tạo 20m x 40m" };
            var san7 = new LoaiSan { TenLoai = "Sân 7 người", SoNguoiMoiDoi = 7, MoTa = "Sân cỏ nhân tạo 30m x 50m" };

            db.San.AddRange(
                new San { TenSan = "Sân A1", LoaiSan = san5, GiaThue = 300_000, MoTa = "Sân 5 người, có mái che" },
                new San { TenSan = "Sân A2", LoaiSan = san5, GiaThue = 300_000, MoTa = "Sân 5 người" },
                new San { TenSan = "Sân A3", LoaiSan = san5, GiaThue = 300_000, MoTa = "Sân 5 người, gần khu vực gửi xe" },
                new San { TenSan = "Sân B1", LoaiSan = san7, GiaThue = 500_000, MoTa = "Sân 7 người, có đèn chiếu sáng" },
                new San { TenSan = "Sân B2", LoaiSan = san7, GiaThue = 500_000, MoTa = "Sân 7 người" });
            await db.SaveChangesAsync();
        }

        if (!await db.KhungGio.AnyAsync())
        {
            // 11 khung 90 phút từ 05:30 đến 22:00
            var batDau = new TimeOnly(5, 30);
            for (var i = 0; i < 11; i++)
            {
                db.KhungGio.Add(new KhungGio
                {
                    GioBatDau = batDau,
                    GioKetThuc = batDau.AddMinutes(KhungGio.SoPhut),
                    KichHoat = true,
                });
                batDau = batDau.AddMinutes(KhungGio.SoPhut);
            }
            await db.SaveChangesAsync();
        }
    }

    private static async Task TaoCauHinhAsync(AppDbContext db)
    {
        var macDinh = new (string Khoa, string GiaTri, string MoTa)[]
        {
            ("TenCoSo", "Sân bóng TH", "Tên cơ sở hiển thị trên website, email, hóa đơn"),
            ("DiaChi", "111 Xa lộ Hà Nội, Quận 9, TP.HCM", "Địa chỉ"),
            ("SoDienThoai", "0909111222", "Số điện thoại liên hệ"),
            ("EmailLienHe", "", "Email liên hệ hiển thị cho khách"),
            ("GioMoCua", "05:30", "Giờ mở cửa (HH:mm)"),
            ("GioDongCua", "22:00", "Giờ đóng cửa (HH:mm)"),
            ("SoGioDuocHuy", "2", "Khách được tự hủy nếu còn ít nhất số giờ này trước giờ đá"),
            ("SoNgayDatTruocToiDa", "14", "Số ngày tối đa được đặt trước"),
            ("SoDonChoToiDa", "3", "Số đơn chờ xác nhận tối đa của một khách"),
            ("NganHang", "Vietcombank", "Ngân hàng nhận tiền cọc"),
            ("SoTaiKhoan", "999999", "Số tài khoản nhận tiền cọc"),
            ("ChuTaiKhoan", "CHU SAN BONG TH", "Tên chủ tài khoản"),
            ("BatGuiEmail", "true", "Bật/tắt gửi email thông báo (true/false)"),
        };

        var daCo = await db.CauHinh.Select(c => c.Khoa).ToListAsync();
        foreach (var (khoa, giaTri, moTa) in macDinh.Where(m => !daCo.Contains(m.Khoa)))
        {
            db.CauHinh.Add(new CauHinh { Khoa = khoa, GiaTri = giaTri, MoTa = moTa });
        }
        await db.SaveChangesAsync();
    }
}
