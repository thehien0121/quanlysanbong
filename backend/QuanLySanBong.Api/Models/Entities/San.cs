namespace QuanLySanBong.Api.Models.Entities;

public class LoaiSan : ICoThongTinTheoDoi
{
    public int Id { get; set; }
    public string TenLoai { get; set; } = string.Empty;
    public int SoNguoiMoiDoi { get; set; }
    public string? MoTa { get; set; }

    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiTaoId { get; set; }
    public int? NguoiCapNhatId { get; set; }

    public ICollection<San> Sans { get; set; } = new List<San>();
}

public class San : ICoThongTinTheoDoi
{
    public int Id { get; set; }
    public string TenSan { get; set; } = string.Empty;
    public int LoaiSanId { get; set; }
    /// <summary>Giá thuê cho 1 khung 90 phút (VNĐ).</summary>
    public decimal GiaThue { get; set; }
    public string? MoTa { get; set; }
    public TrangThaiSan TrangThai { get; set; } = TrangThaiSan.HoatDong;

    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiTaoId { get; set; }
    public int? NguoiCapNhatId { get; set; }

    public LoaiSan LoaiSan { get; set; } = null!;
    public ICollection<HinhAnhSan> HinhAnhs { get; set; } = new List<HinhAnhSan>();
}

public class HinhAnhSan
{
    public int Id { get; set; }
    public int SanId { get; set; }
    public string DuongDan { get; set; } = string.Empty;
    public bool LaAnhDaiDien { get; set; }
    public int ThuTu { get; set; }
    public DateTime NgayTao { get; set; }

    public San San { get; set; } = null!;
}

/// <summary>Khung giờ cố định 90 phút.</summary>
public class KhungGio : ICoThongTinTheoDoi
{
    public const int SoPhut = 90;

    public int Id { get; set; }
    public TimeOnly GioBatDau { get; set; }
    public TimeOnly GioKetThuc { get; set; }
    public bool KichHoat { get; set; } = true;

    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiTaoId { get; set; }
    public int? NguoiCapNhatId { get; set; }
}
