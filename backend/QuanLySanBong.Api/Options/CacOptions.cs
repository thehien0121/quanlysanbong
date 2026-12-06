namespace QuanLySanBong.Api.Options;

/// <summary>Cấu hình JWT – section "Jwt". Khóa bí mật lấy từ biến môi trường Jwt__Key.</summary>
public class JwtOptions
{
    public const string Section = "Jwt";

    public string Issuer { get; set; } = "quanlysanbong";
    public string Audience { get; set; } = "quanlysanbong-web";
    public string Key { get; set; } = string.Empty;
    public int AccessTokenPhut { get; set; } = 15;
    public int RefreshTokenNgay { get; set; } = 7;
}

/// <summary>Cấu hình gửi email SMTP – section "Email". Mật khẩu lấy từ biến môi trường.</summary>
public class EmailOptions
{
    public const string Section = "Email";

    public string Host { get; set; } = "smtp.gmail.com";
    public int Port { get; set; } = 587;
    public string TenNguoiGui { get; set; } = "Sân bóng TH";
    public string DiaChiGui { get; set; } = string.Empty;
    public string TenDangNhap { get; set; } = string.Empty;
    public string MatKhau { get; set; } = string.Empty;

    public bool DaCauHinh => !string.IsNullOrWhiteSpace(DiaChiGui) && !string.IsNullOrWhiteSpace(MatKhau);
}
