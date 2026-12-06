using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.CauHinh;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Admin xem/cập nhật cấu hình hệ thống (UC18).</summary>
[ApiController]
[Route("api/quan-ly/cau-hinh")]
[Authorize(Roles = TenVaiTro.Admin)]
public class QuanLyCauHinhController(IQuanLyCauHinhService service) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<CauHinhQuanLyResponse>> Lay(CancellationToken ct) => service.LayAsync(ct);

    /// <summary>Chỉ gửi các khóa muốn đổi, VD { "SoGioDuocHuy": "3" }.</summary>
    [HttpPut]
    public Task<IReadOnlyList<CauHinhQuanLyResponse>> CapNhat(Dictionary<string, string> thayDoi, CancellationToken ct)
        => service.CapNhatAsync(thayDoi, ct);
}
