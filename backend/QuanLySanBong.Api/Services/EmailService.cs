using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
using QuanLySanBong.Api.Options;

namespace QuanLySanBong.Api.Services;

public interface IEmailService
{
    /// <summary>Gửi email HTML. Trả về false nếu chưa cấu hình hoặc gửi lỗi (không ném lỗi ra ngoài).</summary>
    Task<bool> GuiAsync(string den, string tieuDe, string noiDungHtml, CancellationToken ct = default);
}

public class EmailService(IOptions<EmailOptions> emailOptions, ILogger<EmailService> logger) : IEmailService
{
    private readonly EmailOptions _cauHinh = emailOptions.Value;

    public async Task<bool> GuiAsync(string den, string tieuDe, string noiDungHtml, CancellationToken ct = default)
    {
        if (!_cauHinh.DaCauHinh)
        {
            logger.LogWarning("Chưa cấu hình email – bỏ qua gửi \"{TieuDe}\" tới {Den}", tieuDe, den);
            return false;
        }

        var thu = new MimeMessage();
        thu.From.Add(new MailboxAddress(_cauHinh.TenNguoiGui, _cauHinh.DiaChiGui));
        thu.To.Add(MailboxAddress.Parse(den));
        thu.Subject = tieuDe;
        thu.Body = new BodyBuilder { HtmlBody = noiDungHtml }.ToMessageBody();

        try
        {
            using var smtp = new SmtpClient();
            await smtp.ConnectAsync(_cauHinh.Host, _cauHinh.Port, SecureSocketOptions.StartTls, ct);
            var tenDangNhap = string.IsNullOrWhiteSpace(_cauHinh.TenDangNhap) ? _cauHinh.DiaChiGui : _cauHinh.TenDangNhap;
            await smtp.AuthenticateAsync(tenDangNhap, _cauHinh.MatKhau, ct);
            await smtp.SendAsync(thu, ct);
            await smtp.DisconnectAsync(true, ct);
            logger.LogInformation("Đã gửi email \"{TieuDe}\" tới {Den}", tieuDe, den);
            return true;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Gửi email \"{TieuDe}\" tới {Den} thất bại", tieuDe, den);
            return false;
        }
    }
}
