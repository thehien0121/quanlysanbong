namespace QuanLySanBong.Api.Services.Email.MauEmail;

public static class MauDatLaiMatKhau
{
    public const string TieuDe = "Đặt lại mật khẩu";

    public static string NoiDung(string hoTen, string lienKet) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(hoTen)}</strong>,</p>
        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Bấm nút bên dưới để chọn mật khẩu mới:</p>
        <p style="margin:24px 0"><a href="{KhungEmail.Ma(lienKet)}" style="background:#16a34a;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;display:inline-block">Đặt lại mật khẩu</a></p>
        <p style="font-size:13px;color:#6b7280">Liên kết có hiệu lực trong <strong>30 phút</strong> và chỉ dùng được một lần. Nếu bạn không yêu cầu, hãy bỏ qua email này – mật khẩu của bạn không thay đổi.</p>
        """;
}
