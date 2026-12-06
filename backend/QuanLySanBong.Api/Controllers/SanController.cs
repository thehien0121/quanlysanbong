using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Models.Dtos.LichSan;
using QuanLySanBong.Api.Models.Dtos.San;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Danh sách sân, chi tiết sân và lịch trống – công khai (UC05, UC06).</summary>
[ApiController]
public class SanController(ISanCongKhaiService san, ILichSanService lichSan) : ControllerBase
{
    [HttpGet("api/san")]
    public Task<IReadOnlyList<SanCongKhaiResponse>> DanhSach(int? loaiSanId, CancellationToken ct) => san.DanhSachAsync(loaiSanId, ct);

    [HttpGet("api/san/{id:int}")]
    public Task<SanChiTietCongKhaiResponse> ChiTiet(int id, CancellationToken ct) => san.ChiTietAsync(id, ct);

    /// <summary>Lưới sân × khung giờ: Trong / DaDat / DaQua / BaoTri. Không lộ thông tin khách.</summary>
    [HttpGet("api/lich-san")]
    public Task<LichSanResponse> LichSan(DateOnly? ngay, int? loaiSanId, CancellationToken ct) => lichSan.LayCongKhaiAsync(ngay, loaiSanId, ct);
}
