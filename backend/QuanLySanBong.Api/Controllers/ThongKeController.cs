using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Dtos.ThongKe;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Thống kê. "hôm nay" cho nhân viên + Admin; thống kê theo khoảng ngày và xuất Excel chỉ Admin.</summary>
[ApiController]
[Route("api/quan-ly/thong-ke")]
[Authorize(Roles = TenVaiTro.NhanVienHoacAdmin)]
public class ThongKeController(IThongKeService homNay, IThongKeKhoangService khoang, IXuatExcelService excel,
    INguoiDungHienTai nguoiDung) : ControllerBase
{
    [HttpGet("hom-nay")]
    public Task<ThongKeHomNayResponse> HomNay(CancellationToken ct) => homNay.HomNayAsync(ct);

    [HttpGet("tong-quan")]
    [Authorize(Roles = TenVaiTro.Admin)]
    public Task<TongQuanResponse> TongQuan([FromQuery] KhoangNgayRequest k, CancellationToken ct)
    {
        var (tu, den) = khoang.ChuanHoa(k);
        return khoang.TongQuanAsync(tu, den, ct);
    }

    [HttpGet("doanh-thu-theo-ngay")]
    [Authorize(Roles = TenVaiTro.Admin)]
    public Task<IReadOnlyList<DoanhThuNgay>> DoanhThuTheoNgay([FromQuery] KhoangNgayRequest k, CancellationToken ct)
    {
        var (tu, den) = khoang.ChuanHoa(k);
        return khoang.DoanhThuTheoNgayAsync(tu, den, ct);
    }

    [HttpGet("theo-san")]
    [Authorize(Roles = TenVaiTro.Admin)]
    public Task<IReadOnlyList<ThongKeSan>> TheoSan([FromQuery] KhoangNgayRequest k, CancellationToken ct)
    {
        var (tu, den) = khoang.ChuanHoa(k);
        return khoang.TheoSanAsync(tu, den, ct);
    }

    [HttpGet("theo-khung-gio")]
    [Authorize(Roles = TenVaiTro.Admin)]
    public Task<IReadOnlyList<ThongKeKhungGio>> TheoKhungGio([FromQuery] KhoangNgayRequest k, CancellationToken ct)
    {
        var (tu, den) = khoang.ChuanHoa(k);
        return khoang.TheoKhungGioAsync(tu, den, ct);
    }

    [HttpGet("xuat-excel")]
    [Authorize(Roles = TenVaiTro.Admin)]
    public async Task<IActionResult> XuatExcel([FromQuery] KhoangNgayRequest k, CancellationToken ct)
    {
        var (tu, den) = khoang.ChuanHoa(k);
        var bytes = await excel.TaoAsync(tu, den, nguoiDung.LayIdBatBuoc(), ct);
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"ThongKe_{tu:yyyyMMdd}_{den:yyyyMMdd}.xlsx");
    }
}
