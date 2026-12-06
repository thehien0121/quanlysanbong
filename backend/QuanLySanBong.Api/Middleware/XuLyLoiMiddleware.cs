using Microsoft.AspNetCore.Mvc;
using QuanLySanBong.Api.Common;

namespace QuanLySanBong.Api.Middleware;

/// <summary>
/// Bắt mọi exception và trả về ProblemDetails (application/problem+json) thống nhất.
/// LoiUngDungException → mã trạng thái tương ứng; lỗi khác → 500.
/// </summary>
public class XuLyLoiMiddleware(RequestDelegate next, ILogger<XuLyLoiMiddleware> logger, IHostEnvironment env)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (LoiUngDungException ex)
        {
            await GhiLoiAsync(context, ex.MaTrangThai, ex.Message);
        }
        catch (Microsoft.EntityFrameworkCore.DbUpdateException ex) when (ex.LaTrungKhoa())
        {
            await GhiLoiAsync(context, StatusCodes.Status409Conflict, "Dữ liệu bị trùng, vui lòng tải lại và thử lại");
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            // Client đã hủy request – không cần phản hồi
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Lỗi không xử lý được: {Method} {Path}", context.Request.Method, context.Request.Path);
            var chiTiet = env.IsDevelopment() ? ex.ToString() : null;
            await GhiLoiAsync(context, StatusCodes.Status500InternalServerError,
                "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau", chiTiet);
        }
    }

    private static async Task GhiLoiAsync(HttpContext context, int maTrangThai, string tieuDe, string? chiTiet = null)
    {
        if (context.Response.HasStarted) return;

        // Không gọi Response.Clear() để giữ các header đã đặt (VD: lệnh xóa cookie refresh token)
        context.Response.StatusCode = maTrangThai;

        var problem = new ProblemDetails
        {
            Status = maTrangThai,
            Title = tieuDe,
            Detail = chiTiet,
            Instance = context.Request.Path,
        };
        await context.Response.WriteAsJsonAsync(problem, (System.Text.Json.JsonSerializerOptions?)null,
            "application/problem+json");
    }
}
