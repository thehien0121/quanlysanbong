using Microsoft.AspNetCore.Identity;

namespace QuanLySanBong.Api.Models.Entities;

/// <summary>Tài khoản đăng nhập (bảng AspNetUsers của Identity, khóa int).</summary>
public class NguoiDung : IdentityUser<int>
{
    public string HoTen { get; set; } = string.Empty;
    public DateTime NgayTao { get; set; }

    public KhachHang? KhachHang { get; set; }
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}

/// <summary>Vai trò (bảng AspNetRoles): Admin, NhanVien, KhachHang.</summary>
public class VaiTro : IdentityRole<int>
{
    public VaiTro() { }
    public VaiTro(string ten) : base(ten) { }
}
