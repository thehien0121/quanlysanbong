using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Dtos.TaiKhoan;
using QuanLySanBong.Api.Models.Dtos.XacThuc;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Controllers;

/// <summary>Đăng ký, đăng nhập, làm mới token, đăng xuất (UC01, UC02).</summary>
[ApiController]
[Route("api/xac-thuc")]
public class XacThucController(IAuthService authService) : ControllerBase
{
    private const string TenCookie = "refreshToken";
    private const string DuongDanCookie = "/api/xac-thuc";

    /// <summary>Đăng ký tài khoản khách hàng.</summary>
    [HttpPost("dang-ky")]
    [EnableRateLimiting("dang-ky")]
    [ProducesResponseType<NguoiDungDto>(StatusCodes.Status201Created)]
    public async Task<ActionResult<NguoiDungDto>> DangKy(DangKyRequest yeuCau, CancellationToken ct)
    {
        var nguoiDung = await authService.DangKyAsync(yeuCau, ct);
        return StatusCode(StatusCodes.Status201Created, nguoiDung);
    }

    /// <summary>Đăng nhập: trả access token, refresh token nằm trong cookie HttpOnly.</summary>
    [HttpPost("dang-nhap")]
    [EnableRateLimiting("dang-nhap")]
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

    /// <summary>Gửi email đặt lại mật khẩu. Luôn trả 200 với cùng thông báo, kể cả khi email không tồn tại.</summary>
    [HttpPost("quen-mat-khau")]
    [EnableRateLimiting("quen-mat-khau")]
    public async Task<IActionResult> QuenMatKhau(QuenMatKhauRequest yeuCau, CancellationToken ct)
    {
        await authService.QuenMatKhauAsync(yeuCau.Email, ct);
        return Ok(new { thongBao = "Nếu email tồn tại trong hệ thống, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra hộp thư." });
    }

    /// <summary>Đặt mật khẩu mới bằng mã trong email.</summary>
    [HttpPost("dat-lai-mat-khau")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DatLaiMatKhau(DatLaiMatKhauRequest yeuCau, CancellationToken ct)
    {
        await authService.DatLaiMatKhauAsync(yeuCau, ct);
        return NoContent();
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
