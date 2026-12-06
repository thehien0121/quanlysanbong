using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Dtos.LichSan;
using QuanLySanBong.Api.Services;
using QuanLySanBong.Api.Services.DatSan;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Nhân viên / Admin xử lý đơn đặt sân (UC09–UC12).</summary>
[ApiController]
[Authorize(Roles = TenVaiTro.NhanVienHoacAdmin)]
public class QuanLyDatSanController(IQuanLyDatSanService truyVan, IDatSanService datSan, IXuLyDatSanService xuLy,
    ILichSanService lichSan, INguoiDungHienTai nguoiDung) : ControllerBase
{
    private int Nv => nguoiDung.LayIdBatBuoc();

    [HttpGet("api/quan-ly/lich-san")]
    public Task<LichSanQuanLyResponse> Lich(DateOnly? ngay, int? loaiSanId, [FromServices] IDongHo dongHo, CancellationToken ct)
        => lichSan.LayQuanLyAsync(ngay ?? dongHo.HomNay, loaiSanId, ct);

    [HttpGet("api/quan-ly/dat-san")]
    public Task<KetQuaPhanTrang<DatSanQuanLyTomTatResponse>> DanhSach([FromQuery] LocDonQuanLyRequest loc, CancellationToken ct)
        => truyVan.DanhSachAsync(loc, ct);

    [HttpGet("api/quan-ly/dat-san/{id:int}")]
    public Task<DatSanResponse> ChiTiet(int id, CancellationToken ct) => truyVan.ChiTietAsync(id, ct);

    [HttpPost("api/quan-ly/dat-san")]
    public async Task<ActionResult<DatSanResponse>> TaoTaiQuay(TaoDatTaiQuayRequest yeuCau, CancellationToken ct)
    {
        var kq = await datSan.TaoDonTaiQuayAsync(Nv, yeuCau, ct);
        return Created($"/api/quan-ly/dat-san/{kq.Id}", kq);
    }

    [HttpPost("api/quan-ly/dat-san/{id:int}/xac-nhan")]
    public Task<DatSanResponse> XacNhan(int id, XacNhanDonRequest yeuCau, CancellationToken ct) => xuLy.XacNhanAsync(Nv, id, yeuCau.TienCoc, ct);

    [HttpPost("api/quan-ly/dat-san/{id:int}/tu-choi")]
    public Task<DatSanResponse> TuChoi(int id, HuyDonRequest yeuCau, CancellationToken ct) => xuLy.TuChoiAsync(Nv, id, yeuCau.LyDo, ct);

    [HttpPost("api/quan-ly/dat-san/{id:int}/nhan-san")]
    public Task<DatSanResponse> NhanSan(int id, CancellationToken ct) => xuLy.NhanSanAsync(Nv, id, ct);

    [HttpPost("api/quan-ly/dat-san/{id:int}/khong-den")]
    public Task<DatSanResponse> KhongDen(int id, CancellationToken ct) => xuLy.KhongDenAsync(Nv, id, ct);

    [HttpPost("api/quan-ly/dat-san/{id:int}/huy")]
    public Task<DatSanResponse> Huy(int id, HuyDonRequest yeuCau, CancellationToken ct) => xuLy.HuyAsync(Nv, id, yeuCau.LyDo, ct);
}
