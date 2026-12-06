using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;
using QuanLySanBong.Api.Common;

namespace QuanLySanBong.Api.Services;

/// <summary>Thông tin người dùng của request hiện tại, đọc từ JWT.</summary>
public interface INguoiDungHienTai
{
    int? Id { get; }
    bool DaDangNhap { get; }
    bool CoVaiTro(string vaiTro);
    /// <summary>Id người dùng; ném ChuaXacThucException nếu chưa đăng nhập.</summary>
    int LayIdBatBuoc();
}

public class NguoiDungHienTai(IHttpContextAccessor httpContextAccessor) : INguoiDungHienTai
{
    private ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

    public int? Id =>
        int.TryParse(User?.FindFirstValue(JwtRegisteredClaimNames.Sub), out var id) ? id : null;

    public bool DaDangNhap => User?.Identity?.IsAuthenticated == true;

    public bool CoVaiTro(string vaiTro) => User?.IsInRole(vaiTro) == true;

    public int LayIdBatBuoc() => Id ?? throw new ChuaXacThucException("Bạn cần đăng nhập");
}
