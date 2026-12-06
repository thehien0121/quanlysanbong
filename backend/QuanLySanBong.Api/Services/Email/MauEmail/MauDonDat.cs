namespace QuanLySanBong.Api.Services.Email.MauEmail;

public record ThongTinDonEmail(string HoTen, string MaDon, string TenSan, DateOnly NgayDa, IReadOnlyList<string> KhungGio,
    decimal TongTien, string LienKetXemDon);

public static class MauDonDat
{
    private static string Bang(ThongTinDonEmail d) => $"""
        <table role="presentation" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:14px;margin:12px 0">
          <tr><td style="color:#6b7280">Mã đơn</td><td><strong>{KhungEmail.Ma(d.MaDon)}</strong></td></tr>
          <tr><td style="color:#6b7280">Sân</td><td>{KhungEmail.Ma(d.TenSan)}</td></tr>
          <tr><td style="color:#6b7280">Ngày đá</td><td>{d.NgayDa:dd/MM/yyyy}</td></tr>
          <tr><td style="color:#6b7280">Khung giờ</td><td>{KhungEmail.Ma(string.Join(", ", d.KhungGio))}</td></tr>
          <tr><td style="color:#6b7280">Tổng tiền</td><td><strong>{d.TongTien:N0} đ</strong></td></tr>
        </table>
        """;

    private static string Nut(string lienKet) =>
        $"""<p style="margin:20px 0"><a href="{KhungEmail.Ma(lienKet)}" style="background:#16a34a;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;display:inline-block">Xem đơn</a></p>""";

    public const string TieuDeDaNhan = "Đã nhận đơn đặt sân";

    public static string DaNhan(ThongTinDonEmail d, DateTime hanXacNhan, string nganHang, string soTaiKhoan, string chuTaiKhoan) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(d.HoTen)}</strong>,</p>
        <p>Chúng tôi đã nhận được đơn đặt sân của bạn. Nhân viên sẽ xác nhận trong thời gian sớm nhất.</p>
        {Bang(d)}
        <p>Bạn có thể chuyển khoản đặt cọc (không bắt buộc):<br>
        {KhungEmail.Ma(nganHang)} · STK <strong>{KhungEmail.Ma(soTaiKhoan)}</strong> · {KhungEmail.Ma(chuTaiKhoan)}<br>
        Nội dung chuyển khoản: <strong>{KhungEmail.Ma(d.MaDon)}</strong></p>
        <p style="font-size:13px;color:#6b7280">Đơn sẽ tự hủy nếu chưa được xác nhận trước <strong>{hanXacNhan:HH:mm dd/MM/yyyy}</strong>.</p>
        {Nut(d.LienKetXemDon)}
        """;

    public const string TieuDeDaHuy = "Đơn đặt sân đã được hủy";

    public static string DaHuy(ThongTinDonEmail d, string lyDo, string nguoiHuy) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(d.HoTen)}</strong>,</p>
        <p>Đơn đặt sân dưới đây đã được hủy bởi <strong>{KhungEmail.Ma(nguoiHuy)}</strong>.</p>
        {Bang(d)}
        <p>Lý do: {KhungEmail.Ma(lyDo)}</p>
        {Nut(d.LienKetXemDon)}
        """;

    public const string TieuDeDaXacNhan = "Đơn đặt sân đã được xác nhận";

    public static string DaXacNhan(ThongTinDonEmail d, decimal tienCoc) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(d.HoTen)}</strong>,</p>
        <p>Đơn đặt sân của bạn đã được <strong>xác nhận</strong>. Vui lòng đến sân đúng giờ.</p>
        {Bang(d)}
        {(tienCoc > 0 ? $"<p>Tiền cọc đã nhận: <strong>{tienCoc:N0} đ</strong>.</p>" : "")}
        {Nut(d.LienKetXemDon)}
        """;

    public const string TieuDeBiTuChoi = "Đơn đặt sân không được chấp nhận";

    public static string BiTuChoi(ThongTinDonEmail d, string lyDo) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(d.HoTen)}</strong>,</p>
        <p>Rất tiếc, đơn đặt sân dưới đây chưa thể được xác nhận.</p>
        {Bang(d)}
        <p>Lý do: {KhungEmail.Ma(lyDo)}</p>
        <p>Bạn có thể chọn khung giờ hoặc sân khác để đặt lại.</p>
        """;

    public const string TieuDeBiHuyBoiSan = "Đơn đặt sân bị hủy bởi sân";

    public static string BiHuyBoiSan(ThongTinDonEmail d, string lyDo) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(d.HoTen)}</strong>,</p>
        <p>Rất tiếc, đơn đặt sân dưới đây đã bị hủy bởi sân.</p>
        {Bang(d)}
        <p>Lý do: {KhungEmail.Ma(lyDo)}</p>
        <p>Xin lỗi vì sự bất tiện này. Vui lòng liên hệ sân hoặc đặt lại khung giờ khác.</p>
        """;

    public const string TieuDeTuHuy = "Đơn đặt sân đã tự động hủy";

    public static string TuHuy(ThongTinDonEmail d) => $"""
        <p>Xin chào <strong>{KhungEmail.Ma(d.HoTen)}</strong>,</p>
        <p>Đơn đặt sân dưới đây đã <strong>tự động hủy</strong> vì chưa được xác nhận trước giờ bắt đầu.</p>
        {Bang(d)}
        <p>Bạn có thể đặt lại khung giờ khác bất cứ lúc nào.</p>
        """;
}
