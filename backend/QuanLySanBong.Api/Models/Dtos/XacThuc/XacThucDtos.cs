using System.ComponentModel.DataAnnotations;

namespace QuanLySanBong.Api.Models.Dtos.XacThuc;

public class DangKyRequest
{
    [Required(ErrorMessage = "Vui lòng nhập họ tên")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Họ tên từ 2 đến 100 ký tự")]
    public string HoTen { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập email")]
    [EmailAddress(ErrorMessage = "Email không hợp lệ")]
    [StringLength(100, ErrorMessage = "Email tối đa 100 ký tự")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập số điện thoại")]
    [RegularExpression(@"^0\d{9}$", ErrorMessage = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0")]
    public string SoDienThoai { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu")]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "Mật khẩu tối thiểu 8 ký tự")]
    public string MatKhau { get; set; } = string.Empty;
}

public class DangNhapRequest
{
    [Required(ErrorMessage = "Vui lòng nhập email")]
    [EmailAddress(ErrorMessage = "Email không hợp lệ")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu")]
    public string MatKhau { get; set; } = string.Empty;
}

public class GuiEmailThuRequest
{
    [Required(ErrorMessage = "Vui lòng nhập email nhận")]
    [EmailAddress(ErrorMessage = "Email không hợp lệ")]
    public string Den { get; set; } = string.Empty;
}

public record NguoiDungDto(int Id, string HoTen, string Email, string? SoDienThoai, IReadOnlyList<string> VaiTro);

public record DangNhapResponse(string AccessToken, DateTime HetHan, NguoiDungDto NguoiDung);

/// <summary>Kết quả nội bộ của AuthService – controller dùng RefreshToken để ghi cookie.</summary>
public record KetQuaDangNhap(DangNhapResponse PhanHoi, string RefreshToken, DateTime RefreshHetHan);
