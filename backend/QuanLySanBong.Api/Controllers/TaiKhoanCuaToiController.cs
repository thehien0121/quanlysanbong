using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Models.Dtos.TaiKhoan;
using QuanLySanBong.Api.Models.Dtos.XacThuc;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Hồ sơ cá nhân của người đang đăng nhập (UC04).</summary>
[ApiController]
[Route("api/tai-khoan/toi")]
[Authorize]
public class TaiKhoanCuaToiController(IAuthService authService, INguoiDungHienTai nguoiDungHienTai) : ControllerBase
{
    [HttpGet]
    public Task<NguoiDungDto> LayThongTin(CancellationToken ct)
        => authService.LayThongTinAsync(nguoiDungHienTai.LayIdBatBuoc(), ct);

    /// <summary>Cập nhật họ tên, số điện thoại (khách hàng: đồng bộ cả bản ghi KhachHang).</summary>
    [HttpPut]
    public Task<NguoiDungDto> CapNhat(CapNhatHoSoRequest yeuCau, CancellationToken ct)
        => authService.CapNhatHoSoAsync(nguoiDungHienTai.LayIdBatBuoc(), yeuCau, ct);

    /// <summary>Đổi mật khẩu; mọi phiên đăng nhập (refresh token) bị thu hồi.</summary>
    [HttpPut("mat-khau")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DoiMatKhau(DoiMatKhauRequest yeuCau, CancellationToken ct)
    {
        await authService.DoiMatKhauAsync(nguoiDungHienTai.LayIdBatBuoc(), yeuCau, ct);
        return NoContent();
    }
}
