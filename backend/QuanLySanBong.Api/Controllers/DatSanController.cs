using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Services;
using QuanLySanBong.Api.Services.DatSan;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Khách đặt sân online và quản lý đơn của mình (UC07–UC09, phía khách).</summary>
[ApiController]
[Route("api/dat-san")]
[Authorize(Roles = TenVaiTro.KhachHang)]
public class DatSanController(IDatSanService service, INguoiDungHienTai nguoiDung) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<ActionResult<DatSanResponse>> Tao(TaoDatSanRequest yeuCau, CancellationToken ct)
    {
        var kq = await service.TaoDonOnlineAsync(nguoiDung.LayIdBatBuoc(), yeuCau, ct);
        return Created($"/api/dat-san/cua-toi/{kq.Id}", kq);
    }

    [HttpGet("cua-toi")]
    public Task<KetQuaPhanTrang<DatSanTomTatResponse>> DanhSach([FromQuery] LocDonCuaToiRequest loc, CancellationToken ct)
        => service.DanhSachCuaToiAsync(nguoiDung.LayIdBatBuoc(), loc, ct);

    [HttpGet("cua-toi/{id:int}")]
    public Task<DatSanResponse> ChiTiet(int id, CancellationToken ct)
        => service.ChiTietCuaToiAsync(nguoiDung.LayIdBatBuoc(), id, ct);

    [HttpPost("cua-toi/{id:int}/huy")]
    public Task<DatSanResponse> Huy(int id, HuyDonRequest yeuCau, CancellationToken ct)
        => service.HuyCuaToiAsync(nguoiDung.LayIdBatBuoc(), id, yeuCau.LyDo, ct);
}
