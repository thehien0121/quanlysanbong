using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.TaiKhoan;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Admin quản lý tài khoản (UC17).</summary>
[ApiController]
[Route("api/quan-ly/tai-khoan")]
[Authorize(Roles = TenVaiTro.Admin)]
public class QuanLyTaiKhoanController(IQuanLyTaiKhoanService service, INguoiDungHienTai nguoiDungHienTai) : ControllerBase
{
    [HttpGet]
    public Task<KetQuaPhanTrang<TaiKhoanResponse>> DanhSach([FromQuery] LocTaiKhoanRequest loc, CancellationToken ct)
        => service.DanhSachAsync(loc, ct);

    [HttpPost]
    public async Task<ActionResult<TaiKhoanResponse>> Tao(TaoTaiKhoanRequest yeuCau, CancellationToken ct)
        => StatusCode(StatusCodes.Status201Created, await service.TaoAsync(yeuCau, ct));

    [HttpPut("{id:int}/vai-tro")]
    public Task<TaiKhoanResponse> DoiVaiTro(int id, DoiVaiTroRequest yeuCau, CancellationToken ct)
        => service.DoiVaiTroAsync(id, yeuCau.VaiTro, nguoiDungHienTai.LayIdBatBuoc(), ct);

    [HttpPost("{id:int}/khoa")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Khoa(int id, CancellationToken ct)
    {
        await service.KhoaAsync(id, nguoiDungHienTai.LayIdBatBuoc(), ct);
        return NoContent();
    }

    [HttpPost("{id:int}/mo-khoa")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> MoKhoa(int id, CancellationToken ct)
    {
        await service.MoKhoaAsync(id, ct);
        return NoContent();
    }
}
