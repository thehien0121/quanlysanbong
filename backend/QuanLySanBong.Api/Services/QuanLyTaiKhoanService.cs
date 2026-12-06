using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.TaiKhoan;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface IQuanLyTaiKhoanService
{
    Task<KetQuaPhanTrang<TaiKhoanResponse>> DanhSachAsync(LocTaiKhoanRequest loc, CancellationToken ct = default);
    Task<TaiKhoanResponse> TaoAsync(TaoTaiKhoanRequest yeuCau, CancellationToken ct = default);
    Task<TaiKhoanResponse> DoiVaiTroAsync(int id, string vaiTroMoi, int nguoiThucHienId, CancellationToken ct = default);
    Task KhoaAsync(int id, int nguoiThucHienId, CancellationToken ct = default);
    Task MoKhoaAsync(int id, CancellationToken ct = default);
}

public class QuanLyTaiKhoanService(
    AppDbContext db,
    UserManager<NguoiDung> userManager,
    IAuthService authService,
    IDongHo dongHo) : IQuanLyTaiKhoanService
{
    public async Task<KetQuaPhanTrang<TaiKhoanResponse>> DanhSachAsync(LocTaiKhoanRequest loc, CancellationToken ct = default)
    {
        var bayGio = new DateTimeOffset(DateTime.UtcNow, TimeSpan.Zero);
        var q = from u in db.Users.AsNoTracking()
                join ur in db.UserRoles on u.Id equals ur.UserId
                join r in db.Roles on ur.RoleId equals r.Id
                select new { u.Id, u.HoTen, u.Email, u.PhoneNumber, VaiTro = r.Name!, u.LockoutEnd, u.NgayTao };

        if (!string.IsNullOrWhiteSpace(loc.VaiTro)) q = q.Where(x => x.VaiTro == loc.VaiTro);
        if (!string.IsNullOrWhiteSpace(loc.TuKhoa))
        {
            var tk = loc.TuKhoa.Trim();
            q = q.Where(x => x.HoTen.Contains(tk) || x.Email!.Contains(tk) || (x.PhoneNumber != null && x.PhoneNumber.Contains(tk)));
        }
        if (loc.TrangThai == "BiKhoa") q = q.Where(x => x.LockoutEnd != null && x.LockoutEnd > bayGio);
        else if (loc.TrangThai == "HoatDong") q = q.Where(x => x.LockoutEnd == null || x.LockoutEnd <= bayGio);

        var tongSo = await q.CountAsync(ct);
        var trang = await q.OrderByDescending(x => x.NgayTao).ThenByDescending(x => x.Id)
            .Skip((loc.Trang - 1) * loc.KichThuoc).Take(loc.KichThuoc).ToListAsync(ct);

        var ds = trang.Select(x => new TaiKhoanResponse(x.Id, x.HoTen, x.Email ?? string.Empty, x.PhoneNumber,
            x.VaiTro, x.LockoutEnd is not null && x.LockoutEnd > bayGio, x.NgayTao)).ToList();
        return new KetQuaPhanTrang<TaiKhoanResponse>(ds, tongSo, loc.Trang, loc.KichThuoc);
    }

    public async Task<TaiKhoanResponse> TaoAsync(TaoTaiKhoanRequest yeuCau, CancellationToken ct = default)
    {
        var email = yeuCau.Email.Trim();
        var sdt = yeuCau.SoDienThoai.Trim();
        if (await userManager.FindByEmailAsync(email) is not null) throw new XungDotException("Email đã được sử dụng");
        if (await userManager.Users.AnyAsync(u => u.PhoneNumber == sdt, ct)
            || await db.KhachHang.AnyAsync(k => k.SoDienThoai == sdt, ct))
            throw new XungDotException("Số điện thoại đã được sử dụng");

        var nguoiDung = new NguoiDung
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            HoTen = yeuCau.HoTen.Trim(),
            PhoneNumber = sdt,
            NgayTao = dongHo.BayGio,
        };
        var ketQua = await userManager.CreateAsync(nguoiDung, yeuCau.MatKhau);
        if (!ketQua.Succeeded) throw new LoiNghiepVuException(AuthService.DichLoiIdentity(ketQua.Errors));
        await userManager.AddToRoleAsync(nguoiDung, yeuCau.VaiTro);

        return new TaiKhoanResponse(nguoiDung.Id, nguoiDung.HoTen, email, sdt, yeuCau.VaiTro, false, nguoiDung.NgayTao);
    }

    public async Task<TaiKhoanResponse> DoiVaiTroAsync(int id, string vaiTroMoi, int nguoiThucHienId, CancellationToken ct = default)
    {
        var nguoiDung = await TimAsync(id);
        var vaiTroCu = (await userManager.GetRolesAsync(nguoiDung)).FirstOrDefault() ?? string.Empty;

        if (vaiTroCu == TenVaiTro.KhachHang)
            throw new LoiNghiepVuException("Không thể đổi vai trò của tài khoản khách hàng");
        if (id == nguoiThucHienId && vaiTroMoi != TenVaiTro.Admin)
            throw new LoiNghiepVuException("Bạn không thể tự hạ quyền của chính mình");

        if (vaiTroCu != vaiTroMoi)
        {
            await userManager.RemoveFromRoleAsync(nguoiDung, vaiTroCu);
            await userManager.AddToRoleAsync(nguoiDung, vaiTroMoi);
            await authService.ThuHoiTatCaPhienAsync(id, ct); // buộc đăng nhập lại để nhận quyền mới
        }
        return Map(nguoiDung, vaiTroMoi);
    }

    public async Task KhoaAsync(int id, int nguoiThucHienId, CancellationToken ct = default)
    {
        if (id == nguoiThucHienId) throw new LoiNghiepVuException("Bạn không thể tự khóa tài khoản của chính mình");
        var nguoiDung = await TimAsync(id);
        await userManager.SetLockoutEnabledAsync(nguoiDung, true);
        await userManager.SetLockoutEndDateAsync(nguoiDung, DateTimeOffset.MaxValue);
        await authService.ThuHoiTatCaPhienAsync(id, ct);
    }

    public async Task MoKhoaAsync(int id, CancellationToken ct = default)
    {
        var nguoiDung = await TimAsync(id);
        await userManager.SetLockoutEndDateAsync(nguoiDung, null);
        await userManager.ResetAccessFailedCountAsync(nguoiDung);
    }

    private async Task<NguoiDung> TimAsync(int id)
        => await userManager.FindByIdAsync(id.ToString()) ?? throw new KhongTimThayException("Không tìm thấy tài khoản");

    private static TaiKhoanResponse Map(NguoiDung u, string vaiTro) => new(u.Id, u.HoTen, u.Email ?? string.Empty,
        u.PhoneNumber, vaiTro, u.LockoutEnd is not null && u.LockoutEnd > DateTimeOffset.UtcNow, u.NgayTao);
}
