using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.San;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Admin quản lý sân và thư viện ảnh (UC15).</summary>
[ApiController]
[Route("api/quan-ly/san")]
[Authorize(Roles = TenVaiTro.Admin)]
public class QuanLySanController(IQuanLySanService service) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<SanTomTatQuanLyResponse>> DanhSach(int? loaiSanId, TrangThaiSan? trangThai, string? tuKhoa, CancellationToken ct)
        => service.DanhSachAsync(loaiSanId, trangThai, tuKhoa, ct);

    [HttpGet("{id:int}")]
    public Task<SanChiTietQuanLyResponse> ChiTiet(int id, CancellationToken ct) => service.ChiTietAsync(id, ct);

    [HttpPost]
    public async Task<ActionResult<SanChiTietQuanLyResponse>> Tao(SanRequest yeuCau, CancellationToken ct)
    {
        var kq = await service.TaoAsync(yeuCau, ct);
        return CreatedAtAction(nameof(ChiTiet), new { id = kq.Id }, kq);
    }

    [HttpPut("{id:int}")]
    public Task<SanChiTietQuanLyResponse> Sua(int id, SanRequest yeuCau, CancellationToken ct) => service.SuaAsync(id, yeuCau, ct);

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Xoa(int id, CancellationToken ct)
    {
        await service.XoaAsync(id, ct);
        return NoContent();
    }

    /// <summary>Upload nhiều ảnh (multipart, trường "tepAnh"): JPG/PNG/WEBP, ≤ 2 MB/ảnh, tối đa 10 ảnh/sân.</summary>
    [HttpPost("{id:int}/hinh-anh")]
    [RequestSizeLimit(25 * 1024 * 1024)]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<IReadOnlyList<HinhAnhDto>>> ThemAnh(int id, [FromForm(Name = "tepAnh")] List<IFormFile> tepAnh, CancellationToken ct)
        => StatusCode(StatusCodes.Status201Created, await service.ThemAnhAsync(id, tepAnh, ct));

    [HttpPut("{id:int}/hinh-anh/{anhId:int}/dai-dien")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DatDaiDien(int id, int anhId, CancellationToken ct)
    {
        await service.DatAnhDaiDienAsync(id, anhId, ct);
        return NoContent();
    }

    [HttpPut("{id:int}/hinh-anh/thu-tu")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> SapXepAnh(int id, SapXepAnhRequest yeuCau, CancellationToken ct)
    {
        await service.SapXepAnhAsync(id, yeuCau.AnhIds, ct);
        return NoContent();
    }

    [HttpDelete("{id:int}/hinh-anh/{anhId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> XoaAnh(int id, int anhId, CancellationToken ct)
    {
        await service.XoaAnhAsync(id, anhId, ct);
        return NoContent();
    }
}
