using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Models.Dtos.XacThuc;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Hồ sơ cá nhân của người đang đăng nhập (UC04). GĐ 3 chỉ có endpoint xem.</summary>
[ApiController]
[Route("api/tai-khoan/toi")]
[Authorize]
public class TaiKhoanCuaToiController(IAuthService authService, INguoiDungHienTai nguoiDungHienTai) : ControllerBase
{
    [HttpGet]
    public Task<NguoiDungDto> LayThongTin(CancellationToken ct)
        => authService.LayThongTinAsync(nguoiDungHienTai.LayIdBatBuoc(), ct);
}
