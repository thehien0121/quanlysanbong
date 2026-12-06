using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.XacThuc;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Đăng ký, đăng nhập, làm mới token, đăng xuất (UC01, UC02).</summary>
[ApiController]
[Route("api/xac-thuc")]
public class XacThucController(
    IAuthService authService,
    IEmailService emailService,
    IWebHostEnvironment env) : ControllerBase
{
    private const string TenCookie = "refreshToken";
    private const string DuongDanCookie = "/api/xac-thuc";

    /// <summary>Đăng ký tài khoản khách hàng.</summary>
    [HttpPost("dang-ky")]
    [ProducesResponseType<NguoiDungDto>(StatusCodes.Status201Created)]
    public async Task<ActionResult<NguoiDungDto>> DangKy(DangKyRequest yeuCau, CancellationToken ct)
    {
        var nguoiDung = await authService.DangKyAsync(yeuCau, ct);
        return StatusCode(StatusCodes.Status201Created, nguoiDung);
    }

    /// <summary>Đăng nhập: trả access token, refresh token nằm trong cookie HttpOnly.</summary>
    [HttpPost("dang-nhap")]
    public async Task<ActionResult<DangNhapResponse>> DangNhap(DangNhapRequest yeuCau, CancellationToken ct)
    {
        var ketQua = await authService.DangNhapAsync(yeuCau, ct);
        GhiCookie(ketQua.RefreshToken, ketQua.RefreshHetHan);
        return ketQua.PhanHoi;
    }

    /// <summary>Làm mới access token bằng refresh token trong cookie (xoay vòng token).</summary>
    [HttpPost("lam-moi-token")]
    public async Task<ActionResult<DangNhapResponse>> LamMoiToken(CancellationToken ct)
    {
        try
        {
            var ketQua = await authService.LamMoiTokenAsync(Request.Cookies[TenCookie], ct);
            GhiCookie(ketQua.RefreshToken, ketQua.RefreshHetHan);
            return ketQua.PhanHoi;
        }
        catch (ChuaXacThucException)
        {
            XoaCookie();
            throw;
        }
    }

    /// <summary>Đăng xuất: thu hồi refresh token hiện tại và xóa cookie.</summary>
    [HttpPost("dang-xuat")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DangXuat(CancellationToken ct)
    {
        await authService.DangXuatAsync(Request.Cookies[TenCookie], ct);
        XoaCookie();
        return NoContent();
    }

    /// <summary>[Chỉ Development, Admin] Gửi email thử để kiểm tra cấu hình SMTP. Xóa trước khi chốt v1.0.</summary>
    [HttpPost("thu-email")]
    [Authorize(Roles = TenVaiTro.Admin)]
    public async Task<IActionResult> ThuEmail(GuiEmailThuRequest yeuCau, CancellationToken ct)
    {
        if (!env.IsDevelopment()) return NotFound();

        var thanhCong = await emailService.GuiAsync(yeuCau.Den, "[Sân bóng TH] Email thử",
            "<p>Xin chào,</p><p>Đây là email thử từ hệ thống quản lý sân bóng. Cấu hình SMTP hoạt động tốt.</p>", ct);

        return thanhCong
            ? Ok(new { thongBao = $"Đã gửi email tới {yeuCau.Den}" })
            : Problem(title: "Gửi email thất bại – xem log của API", statusCode: StatusCodes.Status502BadGateway);
    }

    private void GhiCookie(string token, DateTime hetHan)
    {
        Response.Cookies.Append(TenCookie, token, new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Strict,
            Path = DuongDanCookie,
            Expires = hetHan,
        });
    }

    private void XoaCookie()
        => Response.Cookies.Delete(TenCookie, new CookieOptions { Path = DuongDanCookie });
}
