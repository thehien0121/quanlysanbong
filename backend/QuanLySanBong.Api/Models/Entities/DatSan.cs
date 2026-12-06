namespace QuanLySanBong.Api.Models.Entities;

/// <summary>Đơn đặt sân: 1 sân, 1 ngày, 1..n khung giờ.</summary>
public class DatSan : ICoThongTinTheoDoi
{
    public int Id { get; set; }
    /// <summary>Mã hiển thị: DS + yyMMdd + Id 4 chữ số.</summary>
    public string MaDon { get; set; } = string.Empty;
    public int KhachHangId { get; set; }
    public int SanId { get; set; }
    public DateOnly NgayDa { get; set; }
    public decimal TongTien { get; set; }
    public decimal TienCoc { get; set; }
    public TrangThaiDatSan TrangThai { get; set; } = TrangThaiDatSan.ChoXacNhan;
    public NguonDat NguonDat { get; set; }
    public string? GhiChu { get; set; }

    public int? NguoiXacNhanId { get; set; }
    public DateTime? ThoiGianXacNhan { get; set; }
    public DateTime? ThoiGianNhanSan { get; set; }
    public int? NguoiHuyId { get; set; }
    public DateTime? ThoiGianHuy { get; set; }
    public string? LyDoHuy { get; set; }

    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiTaoId { get; set; }
    public int? NguoiCapNhatId { get; set; }

    public KhachHang KhachHang { get; set; } = null!;
    public San San { get; set; } = null!;
    public ICollection<ChiTietDatSan> ChiTiets { get; set; } = new List<ChiTietDatSan>();
    public HoaDon? HoaDon { get; set; }
}

/// <summary>
/// Một khung giờ trong đơn. SanId, NgayDa sao chép từ DatSan để đặt chỉ mục duy nhất
/// (SanId, NgayDa, KhungGioId, ConHieuLuc) chống đặt trùng lịch.
/// ConHieuLuc = true khi đơn còn chiếm khung, = null khi đơn đã hủy.
/// </summary>
public class ChiTietDatSan
{
    public int Id { get; set; }
    public int DatSanId { get; set; }
    public int KhungGioId { get; set; }
    public int SanId { get; set; }
    public DateOnly NgayDa { get; set; }
    public decimal DonGia { get; set; }
    public bool? ConHieuLuc { get; set; } = true;

    public DatSan DatSan { get; set; } = null!;
    public KhungGio KhungGio { get; set; } = null!;
}

public class HoaDon : ICoThongTinTheoDoi
{
    public int Id { get; set; }
    public string MaHoaDon { get; set; } = string.Empty;
    public int DatSanId { get; set; }
    public decimal TongTien { get; set; }
    public decimal TienCoc { get; set; }
    public decimal SoTienThanhToan { get; set; }
    public HinhThucThanhToan HinhThucThanhToan { get; set; }
    public string? GhiChu { get; set; }
    public int NhanVienId { get; set; }
    public DateTime NgayLap { get; set; }

    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiTaoId { get; set; }
    public int? NguoiCapNhatId { get; set; }

    public DatSan DatSan { get; set; } = null!;
    public NguoiDung NhanVien { get; set; } = null!;
}

/// <summary>Cấu hình hệ thống dạng khóa – giá trị.</summary>
public class CauHinh
{
    public string Khoa { get; set; } = string.Empty;
    public string GiaTri { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public int? NguoiCapNhatId { get; set; }
}
