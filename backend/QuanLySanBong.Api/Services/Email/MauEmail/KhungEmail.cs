using System.Net;

namespace QuanLySanBong.Api.Services.Email.MauEmail;

/// <summary>Khung HTML chung cho mọi email: header màu thương hiệu, nội dung, footer liên hệ.</summary>
public static class KhungEmail
{
    public static string Ma(string? s) => WebUtility.HtmlEncode(s ?? string.Empty);

    /// <param name="noiDungHtml">HTML đã được encode bởi nơi gọi (dùng <see cref="Ma"/> cho giá trị người dùng).</param>
    public static string Tao(IReadOnlyDictionary<string, string> cauHinh, string tieuDe, string noiDungHtml)
    {
        string L(string k) => Ma(cauHinh.TryGetValue(k, out var v) ? v : string.Empty);
        return $"""
        <!DOCTYPE html>
        <html lang="vi"><body style="margin:0;background:#f3f4f6;font-family:Segoe UI,Arial,sans-serif;color:#1f2937">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px"><tr><td align="center">
            <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="max-width:560px;width:100%;background:#fff;border-radius:12px;overflow:hidden">
              <tr><td style="background:#15803d;color:#fff;padding:18px 24px;font-size:18px;font-weight:700">{L("TenCoSo")}</td></tr>
              <tr><td style="padding:24px">
                <h2 style="margin:0 0 12px;font-size:18px;color:#14532d">{Ma(tieuDe)}</h2>
                <div style="font-size:15px;line-height:1.6">{noiDungHtml}</div>
              </td></tr>
              <tr><td style="background:#f9fafb;padding:16px 24px;font-size:13px;color:#6b7280">
                {L("DiaChi")}<br>Điện thoại: {L("SoDienThoai")}
              </td></tr>
            </table>
          </td></tr></table>
        </body></html>
        """;
    }
}
