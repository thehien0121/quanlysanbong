using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.XacThuc;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Options;

namespace QuanLySanBong.Api.Services;

public interface IAuthService
{
    Task<NguoiDungDto> DangKyAsync(DangKyRequest yeuCau, CancellationToken ct = default);
    Task<KetQuaDangNhap> DangNhapAsync(DangNhapRequest yeuCau, CancellationToken ct = default);
    Task<KetQuaDangNhap> LamMoiTokenAsync(string? refreshToken, CancellationToken ct = default);
    Task DangXuatAsync(string? refreshToken, CancellationToken ct = default);
    Task<NguoiDungDto> LayThongTinAsync(int nguoiDungId, CancellationToken ct = default);
}

public class AuthService(
    AppDbContext db,
    UserManager<NguoiDung> userManager,
    ITokenService tokenService,
    IOptions<JwtOptions> jwtOptions,
    ILogger<AuthService> logger) : IAuthService
{
    private const string ThongBaoSaiThongTin = "Email hoặc mật khẩu không đúng";
    private readonly JwtOptions _jwt = jwtOptions.Value;

    /// <summary>
    /// Đăng ký tài khoản khách hàng. Nếu SĐT đã có trong bảng KhachHang (khách từng đặt tại quầy)
    /// và chưa gắn tài khoản thì liên kết vào tài khoản mới (quyết định D2).
    /// </summary>
    public async Task<NguoiDungDto> DangKyAsync(DangKyRequest yeuCau, CancellationToken ct = default)
    {
        var email = yeuCau.Email.Trim();
        if (await userManager.FindByEmailAsync(email) is not null)
            throw new XungDotException("Email đã được sử dụng");

        var khachHang = await db.KhachHang.FirstOrDefaultAsync(k => k.SoDienThoai == yeuCau.SoDienThoai, ct);
        if (khachHang?.NguoiDungId is not null)
            throw new XungDotException("Số điện thoại đã được dùng cho một tài khoản khác");

        await using var giaoDich = await db.Database.BeginTransactionAsync(ct);

        var nguoiDung = new NguoiDung
        {
            UserName = email,
            Email = email,
            HoTen = yeuCau.HoTen.Trim(),
            PhoneNumber = yeuCau.SoDienThoai,
            NgayTao = DateTime.Now,
        };

        var ketQua = await userManager.CreateAsync(nguoiDung, yeuCau.MatKhau);
        if (!ketQua.Succeeded)
            throw new LoiNghiepVuException(DichLoiIdentity(ketQua.Errors));

        await userManager.AddToRoleAsync(nguoiDung, TenVaiTro.KhachHang);

        if (khachHang is null)
        {
            db.KhachHang.Add(new KhachHang
            {
                HoTen = nguoiDung.HoTen,
                SoDienThoai = yeuCau.SoDienThoai,
                Email = email,
                NguoiDungId = nguoiDung.Id,
            });
        }
        else
        {
            khachHang.NguoiDungId = nguoiDung.Id;
            khachHang.Email ??= email;
        }

        await db.SaveChangesAsync(ct);
        await giaoDich.CommitAsync(ct);

        logger.LogInformation("Tài khoản mới {Email} (Id {Id})", email, nguoiDung.Id);
        return await TaoDtoAsync(nguoiDung);
    }

    public async Task<KetQuaDangNhap> DangNhapAsync(DangNhapRequest yeuCau, CancellationToken ct = default)
    {
        var nguoiDung = await userManager.FindByEmailAsync(yeuCau.Email.Trim())
            ?? throw new ChuaXacThucException(ThongBaoSaiThongTin);

        if (await userManager.IsLockedOutAsync(nguoiDung))
            throw new ChuaXacThucException("Tài khoản đang bị khóa. Vui lòng thử lại sau hoặc liên hệ quản trị viên");

        if (!await userManager.CheckPasswordAsync(nguoiDung, yeuCau.MatKhau))
        {
            await userManager.AccessFailedAsync(nguoiDung); // đủ 5 lần sai → khóa tạm 5 phút
            throw new ChuaXacThucException(ThongBaoSaiThongTin);
        }

        await userManager.ResetAccessFailedCountAsync(nguoiDung);
        return await CapTokenAsync(nguoiDung, ct);
    }

    /// <summary>Xoay vòng refresh token: thu hồi token cũ, cấp cặp token mới.</summary>
    public async Task<KetQuaDangNhap> LamMoiTokenAsync(string? refreshToken, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
            throw new ChuaXacThucException("Phiên đăng nhập đã hết hạn");

        var hash = tokenService.BamToken(refreshToken);
        var banGhi = await db.RefreshToken.Include(t => t.NguoiDung)
            .FirstOrDefaultAsync(t => t.TokenHash == hash, ct)
            ?? throw new ChuaXacThucException("Phiên đăng nhập không hợp lệ");

        var bayGio = DateTime.Now;
        if (banGhi.ThuHoiLuc is not null)
        {
            // Token đã thu hồi bị dùng lại → có thể bị đánh cắp: thu hồi toàn bộ phiên của người dùng
            logger.LogWarning("Refresh token đã thu hồi bị dùng lại – người dùng {Id}", banGhi.NguoiDungId);
            await ThuHoiTatCaAsync(banGhi.NguoiDungId, ct);
            throw new ChuaXacThucException("Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại");
        }

        if (banGhi.HetHan <= bayGio)
            throw new ChuaXacThucException("Phiên đăng nhập đã hết hạn");

        if (await userManager.IsLockedOutAsync(banGhi.NguoiDung))
            throw new ChuaXacThucException("Tài khoản đang bị khóa");

        banGhi.ThuHoiLuc = bayGio;
        return await CapTokenAsync(banGhi.NguoiDung, ct);
    }

    public async Task DangXuatAsync(string? refreshToken, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(refreshToken)) return;

        var hash = tokenService.BamToken(refreshToken);
        var banGhi = await db.RefreshToken.FirstOrDefaultAsync(t => t.TokenHash == hash && t.ThuHoiLuc == null, ct);
        if (banGhi is null) return;

        banGhi.ThuHoiLuc = DateTime.Now;
        await db.SaveChangesAsync(ct);
    }

    public async Task<NguoiDungDto> LayThongTinAsync(int nguoiDungId, CancellationToken ct = default)
    {
        var nguoiDung = await userManager.FindByIdAsync(nguoiDungId.ToString())
            ?? throw new KhongTimThayException("Không tìm thấy tài khoản");
        return await TaoDtoAsync(nguoiDung);
    }

    private async Task<KetQuaDangNhap> CapTokenAsync(NguoiDung nguoiDung, CancellationToken ct)
    {
        var vaiTros = (await userManager.GetRolesAsync(nguoiDung)).ToList();
        var (accessToken, hetHan) = tokenService.TaoAccessToken(nguoiDung, vaiTros);

        var refreshToken = tokenService.TaoRefreshToken();
        var refreshHetHan = DateTime.Now.AddDays(_jwt.RefreshTokenNgay);
        db.RefreshToken.Add(new RefreshToken
        {
            NguoiDungId = nguoiDung.Id,
            TokenHash = tokenService.BamToken(refreshToken),
            HetHan = refreshHetHan,
            NgayTao = DateTime.Now,
        });
        await db.SaveChangesAsync(ct);

        var dto = new NguoiDungDto(nguoiDung.Id, nguoiDung.HoTen, nguoiDung.Email ?? string.Empty,
            nguoiDung.PhoneNumber, vaiTros);
        return new KetQuaDangNhap(new DangNhapResponse(accessToken, hetHan, dto), refreshToken, refreshHetHan);
    }

    private async Task ThuHoiTatCaAsync(int nguoiDungId, CancellationToken ct)
    {
        var bayGio = DateTime.Now;
        await db.RefreshToken
            .Where(t => t.NguoiDungId == nguoiDungId && t.ThuHoiLuc == null)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.ThuHoiLuc, bayGio), ct);
    }

    private async Task<NguoiDungDto> TaoDtoAsync(NguoiDung nguoiDung)
    {
        var vaiTros = (await userManager.GetRolesAsync(nguoiDung)).ToList();
        return new NguoiDungDto(nguoiDung.Id, nguoiDung.HoTen, nguoiDung.Email ?? string.Empty,
            nguoiDung.PhoneNumber, vaiTros);
    }

    /// <summary>Chuyển mã lỗi Identity sang tiếng Việt.</summary>
    private static string DichLoiIdentity(IEnumerable<IdentityError> loi)
    {
        var thongBao = loi.Select(e => e.Code switch
        {
            "DuplicateUserName" or "DuplicateEmail" => "Email đã được sử dụng",
            "InvalidEmail" => "Email không hợp lệ",
            "PasswordTooShort" => "Mật khẩu tối thiểu 8 ký tự",
            "PasswordRequiresDigit" => "Mật khẩu phải có ít nhất một chữ số",
            "PasswordRequiresLower" => "Mật khẩu phải có ít nhất một chữ cái thường",
            _ => e.Description,
        }).Distinct();
        return string.Join(". ", thongBao);
    }
}
