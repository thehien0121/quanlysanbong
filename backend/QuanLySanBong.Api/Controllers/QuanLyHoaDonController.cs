using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.HoaDon;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Thanh toán và hóa đơn (UC13). Hóa đơn không có API sửa/xóa (TT4).</summary>
[ApiController]
[Authorize(Roles = TenVaiTro.NhanVienHoacAdmin)]
public class QuanLyHoaDonController(IHoaDonService service, INguoiDungHienTai nguoiDung) : ControllerBase
{
    [HttpPost("api/quan-ly/dat-san/{id:int}/thanh-toan")]
    public async Task<ActionResult<HoaDonResponse>> ThanhToan(int id, ThanhToanRequest yeuCau, CancellationToken ct)
    {
        var kq = await service.ThanhToanAsync(nguoiDung.LayIdBatBuoc(), id, yeuCau, ct);
        return Created($"/api/quan-ly/hoa-don/{kq.Id}", kq);
    }

    [HttpGet("api/quan-ly/hoa-don/{id:int}")]
    public Task<HoaDonResponse> Lay(int id, CancellationToken ct) => service.LayAsync(id, ct);

    [HttpGet("api/quan-ly/hoa-don")]
    public Task<DanhSachHoaDonResponse> DanhSach([FromQuery] LocHoaDonRequest loc, CancellationToken ct) => service.DanhSachAsync(loc, ct);
}
