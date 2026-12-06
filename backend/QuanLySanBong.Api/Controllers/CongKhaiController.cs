using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Models.Dtos.CongKhai;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Dữ liệu công khai, không cần đăng nhập.</summary>
[ApiController]
public class CongKhaiController(ICauHinhService cauHinh) : ControllerBase
{
    /// <summary>Thông tin cơ sở, giờ mở cửa, quy định đặt/hủy, thông tin chuyển khoản.</summary>
    [HttpGet("api/cau-hinh/cong-khai")]
    public Task<CauHinhCongKhaiResponse> LayCauHinh(CancellationToken ct) => cauHinh.LayCongKhaiAsync(ct);
}
