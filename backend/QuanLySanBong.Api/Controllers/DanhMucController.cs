using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Models.Dtos.DanhMuc;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Danh mục công khai: loại sân, khung giờ đang bật.</summary>
[ApiController]
public class DanhMucController(ILoaiSanService loaiSan, IKhungGioService khungGio) : ControllerBase
{
    [HttpGet("api/loai-san")]
    public Task<IReadOnlyList<LoaiSanResponse>> LoaiSan(CancellationToken ct) => loaiSan.DanhSachCongKhaiAsync(ct);

    [HttpGet("api/khung-gio")]
    public Task<IReadOnlyList<KhungGioResponse>> KhungGio(CancellationToken ct) => khungGio.DanhSachCongKhaiAsync(ct);
}
