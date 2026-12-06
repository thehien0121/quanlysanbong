using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.TaiKhoan;
using QuanLySanBong.Api.Models.Dtos.XacThuc;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Options;
using QuanLySanBong.Api.Services.Email;
using QuanLySanBong.Api.Services.Email.MauEmail;
using Microsoft.AspNetCore.WebUtilities;
using System.Text;

namespace QuanLySanBong.Api.Services;

public interface IAuthService
{
    Task<NguoiDungDto> DangKyAsync(DangKyRequest yeuCau, CancellationToken ct = default);
    Task<KetQuaDangNhap> DangNhapAsync(DangNhapRequest yeuCau, CancellationToken ct = default);
    Task<KetQuaDangNhap> LamMoiTokenAsync(string? refreshToken, CancellationToken ct = default);
    Task DangXuatAsync(string? refreshToken, CancellationToken ct = default);
    Task<NguoiDungDto> LayThongTinAsync(int nguoiDungId, CancellationToken ct = default);
    Task QuenMatKhauAsync(string email, CancellationToken ct = default);
    Task DatLaiMatKhauAsync(DatLaiMatKhauRequest yeuCau, CancellationToken ct = default);
    Task<NguoiDungDto> CapNhatHoSoAsync(int nguoiDungId, CapNhatHoSoRequest yeuCau, CancellationToken ct = default);
    Task DoiMatKhauAsync(int nguoiDungId, DoiMatKhauRequest yeuCau, CancellationToken ct = default);
    Task ThuHoiTatCaPhienAsync(int nguoiDungId, CancellationToken ct = default);
}

public class AuthService(
    AppDbContext db,
    UserManager<NguoiDung> userManager,
    ITokenService tokenService,
    IOptions<JwtOptions> jwtOptions,
    IDongHo dongHo,
    IHangDoiEmail hangDoiEmail,
    IConfiguration config,
    IHostEnvironment env,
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
            NgayTao = dongHo.BayGio,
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

        var bayGio = dongHo.BayGio;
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

        banGhi.ThuHoiLuc = dongHo.BayGio;
        await db.SaveChangesAsync(ct);
    }

    public async Task<NguoiDungDto> LayThongTinAsync(int nguoiDungId, CancellationToken ct = default)
    {
        var nguoiDung = await userManager.FindByIdAsync(nguoiDungId.ToString())
            ?? throw new KhongTimThayException("Không tìm thấy tài khoản");
        return await TaoDtoAsync(nguoiDung);
    }

    /// <summary>Gửi email đặt lại mật khẩu. Luôn trả về như nhau để không lộ email nào đã đăng ký (TK1).</summary>
    public async Task QuenMatKhauAsync(string email, CancellationToken ct = default)
    {
        var nguoiDung = await userManager.FindByEmailAsync(email.Trim());
        if (nguoiDung is null || await userManager.IsLockedOutAsync(nguoiDung)) return;

        var token = await userManager.GeneratePasswordResetTokenAsync(nguoiDung);
        var maHoa = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));
        var goc = (config["FrontendUrl"] ?? "http://localhost:5173").TrimEnd('/');
        var lienKet = $"{goc}/dat-lai-mat-khau?email={Uri.EscapeDataString(nguoiDung.Email!)}&token={maHoa}";

        if (env.IsDevelopment()) // tiện kiểm thử khi chưa có hộp thư thật; KHÔNG ghi ở môi trường khác
            logger.LogInformation("[DEV] Liên kết đặt lại mật khẩu của {Email}: {LienKet}", nguoiDung.Email, lienKet);

        hangDoiEmail.Them(nguoiDung.Email!, MauDatLaiMatKhau.TieuDe, MauDatLaiMatKhau.NoiDung(nguoiDung.HoTen, lienKet));
    }

    public async Task DatLaiMatKhauAsync(DatLaiMatKhauRequest yeuCau, CancellationToken ct = default)
    {
        const string LienKetHong = "Liên kết không hợp lệ hoặc đã hết hạn";
        var nguoiDung = await userManager.FindByEmailAsync(yeuCau.Email.Trim())
            ?? throw new LoiNghiepVuException(LienKetHong);

        string token;
        try
        {
            token = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(yeuCau.Token));
        }
        catch (FormatException)
        {
            throw new LoiNghiepVuException(LienKetHong);
        }

        var ketQua = await userManager.ResetPasswordAsync(nguoiDung, token, yeuCau.MatKhauMoi);
        if (!ketQua.Succeeded) throw new LoiNghiepVuException(DichLoiIdentity(ketQua.Errors));

        await userManager.ResetAccessFailedCountAsync(nguoiDung);
        await ThuHoiTatCaPhienAsync(nguoiDung.Id, ct); // TK3
    }

    public async Task<NguoiDungDto> CapNhatHoSoAsync(int nguoiDungId, CapNhatHoSoRequest yeuCau, CancellationToken ct = default)
    {
        var nguoiDung = await userManager.FindByIdAsync(nguoiDungId.ToString())
            ?? throw new KhongTimThayException("Không tìm thấy tài khoản");
        var sdt = yeuCau.SoDienThoai.Trim();

        // TK4: SĐT duy nhất giữa các tài khoản và các khách hàng
        var trungTaiKhoan = await userManager.Users.AnyAsync(u => u.PhoneNumber == sdt && u.Id != nguoiDungId, ct);
        var trungKhach = await db.KhachHang.AnyAsync(k => k.SoDienThoai == sdt && k.NguoiDungId != nguoiDungId, ct);
        if (trungTaiKhoan || trungKhach) throw new XungDotException("Số điện thoại đã được sử dụng");

        await using var giaoDich = await db.Database.BeginTransactionAsync(ct);
        nguoiDung.HoTen = yeuCau.HoTen.Trim();
        nguoiDung.PhoneNumber = sdt;
        var ketQua = await userManager.UpdateAsync(nguoiDung);
        if (!ketQua.Succeeded) throw new LoiNghiepVuException(DichLoiIdentity(ketQua.Errors));

        var khachHang = await db.KhachHang.FirstOrDefaultAsync(k => k.NguoiDungId == nguoiDungId, ct);
        if (khachHang is not null)
        {
            khachHang.HoTen = nguoiDung.HoTen;
            khachHang.SoDienThoai = sdt;
        }

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.LaTrungKhoa())
        {
            throw new XungDotException("Số điện thoại đã được sử dụng");
        }
        await giaoDich.CommitAsync(ct);
        return await TaoDtoAsync(nguoiDung);
    }

    public async Task DoiMatKhauAsync(int nguoiDungId, DoiMatKhauRequest yeuCau, CancellationToken ct = default)
    {
        var nguoiDung = await userManager.FindByIdAsync(nguoiDungId.ToString())
            ?? throw new KhongTimThayException("Không tìm thấy tài khoản");
        var ketQua = await userManager.ChangePasswordAsync(nguoiDung, yeuCau.MatKhauHienTai, yeuCau.MatKhauMoi);
        if (!ketQua.Succeeded) throw new LoiNghiepVuException(DichLoiIdentity(ketQua.Errors));
        await ThuHoiTatCaPhienAsync(nguoiDungId, ct); // TK3
    }

    public Task ThuHoiTatCaPhienAsync(int nguoiDungId, CancellationToken ct = default) => ThuHoiTatCaAsync(nguoiDungId, ct);

    private async Task<KetQuaDangNhap> CapTokenAsync(NguoiDung nguoiDung, CancellationToken ct)
    {
        var vaiTros = (await userManager.GetRolesAsync(nguoiDung)).ToList();
        var (accessToken, hetHan) = tokenService.TaoAccessToken(nguoiDung, vaiTros);

        var refreshToken = tokenService.TaoRefreshToken();
        var refreshHetHan = dongHo.BayGio.AddDays(_jwt.RefreshTokenNgay);
        db.RefreshToken.Add(new RefreshToken
        {
            NguoiDungId = nguoiDung.Id,
            TokenHash = tokenService.BamToken(refreshToken),
            HetHan = refreshHetHan,
            NgayTao = dongHo.BayGio,
        });
        await db.SaveChangesAsync(ct);

        var dto = new NguoiDungDto(nguoiDung.Id, nguoiDung.HoTen, nguoiDung.Email ?? string.Empty,
            nguoiDung.PhoneNumber, vaiTros);
        return new KetQuaDangNhap(new DangNhapResponse(accessToken, hetHan, dto), refreshToken, refreshHetHan);
    }

    private async Task ThuHoiTatCaAsync(int nguoiDungId, CancellationToken ct)
    {
        var bayGio = dongHo.BayGio;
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
    internal static string DichLoiIdentity(IEnumerable<IdentityError> loi)
    {
        var thongBao = loi.Select(e => e.Code switch
        {
            "DuplicateUserName" or "DuplicateEmail" => "Email đã được sử dụng",
            "InvalidEmail" => "Email không hợp lệ",
            "PasswordTooShort" => "Mật khẩu tối thiểu 8 ký tự",
            "PasswordRequiresDigit" => "Mật khẩu phải có ít nhất một chữ số",
            "PasswordRequiresLower" => "Mật khẩu phải có ít nhất một chữ cái thường",
            "PasswordMismatch" => "Mật khẩu hiện tại không đúng",
            "InvalidToken" => "Liên kết không hợp lệ hoặc đã hết hạn",
            _ => e.Description,
        }).Distinct();
        return string.Join(". ", thongBao);
    }
}
