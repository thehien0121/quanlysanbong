using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Tra cứu khách hàng (UC12).</summary>
[ApiController]
[Route("api/quan-ly/khach-hang")]
[Authorize(Roles = TenVaiTro.NhanVienHoacAdmin)]
public class QuanLyKhachHangController(IKhachHangService service) : ControllerBase
{
    [HttpGet]
    public Task<KetQuaPhanTrang<KhachHangQuanLyResponse>> DanhSach([FromQuery] LocKhachHangRequest loc, CancellationToken ct)
        => service.DanhSachAsync(loc, ct);

    [HttpGet("goi-y")]
    public Task<IReadOnlyList<KhachGoiYResponse>> GoiY(string sdt, CancellationToken ct) => service.GoiYAsync(sdt, ct);

    [HttpGet("{id:int}")]
    public Task<KhachHangChiTietResponse> ChiTiet(int id, int trang = 1, int kichThuoc = 10, CancellationToken ct = default)
        => service.ChiTietAsync(id, trang, kichThuoc, ct);
}
