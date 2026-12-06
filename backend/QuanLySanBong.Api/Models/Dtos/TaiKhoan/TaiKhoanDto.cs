using System.ComponentModel.DataAnnotations;

namespace QuanLySanBong.Api.Models.Dtos.TaiKhoan;

public class QuenMatKhauRequest
{
    [Required(ErrorMessage = "Vui lòng nhập email")]
    [EmailAddress(ErrorMessage = "Email không hợp lệ")]
    public string Email { get; set; } = string.Empty;
}

public class DatLaiMatKhauRequest
{
    [Required(ErrorMessage = "Thiếu email")]
    [EmailAddress(ErrorMessage = "Email không hợp lệ")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Thiếu mã xác nhận")]
    public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu mới")]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "Mật khẩu tối thiểu 8 ký tự")]
    public string MatKhauMoi { get; set; } = string.Empty;
}

public class CapNhatHoSoRequest
{
    [Required(ErrorMessage = "Vui lòng nhập họ tên")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Họ tên từ 2 đến 100 ký tự")]
    public string HoTen { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập số điện thoại")]
    [RegularExpression(@"^0\d{9}$", ErrorMessage = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0")]
    public string SoDienThoai { get; set; } = string.Empty;
}

public class DoiMatKhauRequest
{
    [Required(ErrorMessage = "Vui lòng nhập mật khẩu hiện tại")]
    public string MatKhauHienTai { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu mới")]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "Mật khẩu tối thiểu 8 ký tự")]
    public string MatKhauMoi { get; set; } = string.Empty;
}

public class TaoTaiKhoanRequest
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

    [Required(ErrorMessage = "Vui lòng chọn vai trò")]
    [RegularExpression("^(NhanVien|Admin)$", ErrorMessage = "Vai trò chỉ có thể là NhanVien hoặc Admin")]
    public string VaiTro { get; set; } = string.Empty;
}

public class DoiVaiTroRequest
{
    [Required(ErrorMessage = "Vui lòng chọn vai trò")]
    [RegularExpression("^(NhanVien|Admin)$", ErrorMessage = "Vai trò chỉ có thể là NhanVien hoặc Admin")]
    public string VaiTro { get; set; } = string.Empty;
}

public class LocTaiKhoanRequest : Common.ThamSoPhanTrang
{
    public string? VaiTro { get; set; }
    public string? TuKhoa { get; set; }
    /// <summary>HoatDong | BiKhoa</summary>
    public string? TrangThai { get; set; }
}

public record TaiKhoanResponse(int Id, string HoTen, string Email, string? SoDienThoai, string VaiTro,
    bool BiKhoa, DateTime NgayTao);
