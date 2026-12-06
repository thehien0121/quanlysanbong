using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Services.Email.MauEmail;

namespace QuanLySanBong.Api.Services.Email;

/// <summary>Đọc hàng đợi và gửi email ở nền. Lỗi chỉ ghi log, không ảnh hưởng nghiệp vụ.</summary>
public class GuiEmailNenService(IHangDoiEmail hangDoi, IServiceScopeFactory scopeFactory,
    ILogger<GuiEmailNenService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var thu in hangDoi.Reader.ReadAllAsync(stoppingToken))
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var cauHinh = scope.ServiceProvider.GetRequiredService<ICauHinhService>();
                if (!await cauHinh.LayBoolAsync(KhoaCauHinh.BatGuiEmail, stoppingToken))
                {
                    logger.LogInformation("Bỏ qua gửi email (BatGuiEmail = false): \"{TieuDe}\" → {Den}", thu.TieuDe, thu.Den);
                    continue;
                }

                var html = KhungEmail.Tao(await cauHinh.LayTatCaAsync(stoppingToken), thu.TieuDe, thu.NoiDungHtml);
                var emailService = scope.ServiceProvider.GetRequiredService<IEmailService>();
                await emailService.GuiAsync(thu.Den, thu.TieuDe, html, stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Lỗi khi xử lý thư \"{TieuDe}\" → {Den}", thu.TieuDe, thu.Den);
            }
        }
    }
}
