namespace QuanLySanBong.Api.Models.Entities;

/// <summary>
/// Khách hàng – gồm cả khách đặt online (có tài khoản) và khách đặt tại quầy (NguoiDungId = null).
/// Số điện thoại là duy nhất, dùng để liên kết khi khách đăng ký tài khoản sau.
/// </summary>
public class KhachHang : ICoThongTinTheoDoi
{
    public int Id { get; set; }
    public string HoTen { get; set; } = string.Empty;
    public string SoDienThoai { get; set; } = string.Empty;
    public string? Email { get; set; }
    public int? NguoiDungId { get; set; }
    public string? GhiChu { get; set; }

    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiTaoId { get; set; }
    public int? NguoiCapNhatId { get; set; }

    public NguoiDung? NguoiDung { get; set; }
    public ICollection<DatSan> DatSans { get; set; } = new List<DatSan>();
}
