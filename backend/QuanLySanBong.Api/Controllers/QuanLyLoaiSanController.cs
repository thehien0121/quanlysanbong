using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.DanhMuc;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

[ApiController]
[Route("api/quan-ly/loai-san")]
[Authorize(Roles = TenVaiTro.Admin)]
public class QuanLyLoaiSanController(ILoaiSanService service) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<LoaiSanQuanLyResponse>> DanhSach(CancellationToken ct) => service.DanhSachQuanLyAsync(ct);

    [HttpPost]
    public async Task<ActionResult<LoaiSanQuanLyResponse>> Tao(LoaiSanRequest yeuCau, CancellationToken ct)
        => StatusCode(StatusCodes.Status201Created, await service.TaoAsync(yeuCau, ct));

    [HttpPut("{id:int}")]
    public Task<LoaiSanQuanLyResponse> Sua(int id, LoaiSanRequest yeuCau, CancellationToken ct) => service.SuaAsync(id, yeuCau, ct);

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Xoa(int id, CancellationToken ct)
    {
        await service.XoaAsync(id, ct);
        return NoContent();
    }
}
