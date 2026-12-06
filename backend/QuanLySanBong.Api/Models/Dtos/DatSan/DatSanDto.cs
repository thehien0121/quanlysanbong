using System.ComponentModel.DataAnnotations;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.DatSan;

public class TaoDatSanRequest
{
    [Required(ErrorMessage = "Vui lòng chọn sân")]
    public int? SanId { get; set; }

    [Required(ErrorMessage = "Vui lòng chọn ngày")]
    public DateOnly? NgayDa { get; set; }

    [Required(ErrorMessage = "Vui lòng chọn khung giờ")]
    public List<int>? KhungGioIds { get; set; }

    [StringLength(255, ErrorMessage = "Ghi chú tối đa 255 ký tự")]
    public string? GhiChu { get; set; }
}

public class HuyDonRequest
{
    [Required(ErrorMessage = "Vui lòng nhập lý do hủy")]
    [StringLength(255, MinimumLength = 3, ErrorMessage = "Lý do hủy từ 3 đến 255 ký tự")]
    public string LyDo { get; set; } = string.Empty;
}

public class LocDonCuaToiRequest : ThamSoPhanTrang
{
    /// <summary>Có thể truyền nhiều: trangThai=DaHuy&amp;trangThai=KhongDen.</summary>
    public List<TrangThaiDatSan>? TrangThai { get; set; }
}

public record DatSanTomTatResponse(int Id, string MaDon, string TenSan, DateOnly NgayDa, IReadOnlyList<string> KhungGio,
    decimal TongTien, TrangThaiDatSan TrangThai, DateTime NgayTao);

public record KhungGioTrongDon(int KhungGioId, TimeOnly GioBatDau, TimeOnly GioKetThuc, decimal DonGia);

public record SanTrongDon(int Id, string TenSan, string LoaiSan, string? SoDienThoai);

public record KhachTrongDon(int Id, string HoTen, string SoDienThoai, string? Email, bool CoTaiKhoan);

public record HoaDonTrongDon(int Id, string MaHoaDon, decimal TongTien, decimal TienCoc, decimal SoTienThanhToan,
    HinhThucThanhToan HinhThucThanhToan, DateTime NgayLap);

public record DatSanResponse(
    int Id, string MaDon, KhachTrongDon KhachHang, SanTrongDon San, DateOnly NgayDa,
    IReadOnlyList<KhungGioTrongDon> ChiTiet, decimal TongTien, decimal TienCoc,
    TrangThaiDatSan TrangThai, NguonDat NguonDat, string? GhiChu,
    DateTime NgayTao, string? NguoiTao,
    DateTime? ThoiGianXacNhan, string? NguoiXacNhan, DateTime? ThoiGianNhanSan,
    DateTime? ThoiGianHuy, string? NguoiHuy, string? LyDoHuy,
    bool CoTheHuy, DateTime? HanHuy, DateTime? HanXacNhan, HoaDonTrongDon? HoaDon,
    IReadOnlyList<string> ThaoTacHopLe, bool TenKhacVoiHoSo = false);

// ===================== Nhân viên =====================

public class LocDonQuanLyRequest : ThamSoPhanTrang
{
    public DateOnly? Ngay { get; set; }
    public DateOnly? TuNgay { get; set; }
    public DateOnly? DenNgay { get; set; }
    public List<TrangThaiDatSan>? TrangThai { get; set; }
    public NguonDat? NguonDat { get; set; }
    public int? SanId { get; set; }
    /// <summary>Mã đơn / số điện thoại / tên khách.</summary>
    public string? TuKhoa { get; set; }
    /// <summary>"ngayDa" (tăng dần, gần giờ nhất lên đầu) hoặc "ngayTao" (mặc định, mới nhất trước).</summary>
    public string? SapXep { get; set; }
}

public record DatSanQuanLyTomTatResponse(int Id, string MaDon, string TenKhach, string SoDienThoai, string TenSan, DateOnly NgayDa,
    IReadOnlyList<string> KhungGio, decimal TongTien, decimal TienCoc, NguonDat NguonDat, TrangThaiDatSan TrangThai, DateTime NgayTao);

public class XacNhanDonRequest
{
    [Range(0, 1_000_000_000, ErrorMessage = "Tiền cọc không hợp lệ")]
    public decimal TienCoc { get; set; }
}

public class TaoDatTaiQuayRequest
{
    [Required(ErrorMessage = "Vui lòng nhập họ tên khách")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Họ tên từ 2 đến 100 ký tự")]
    public string HoTen { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập số điện thoại")]
    [RegularExpression(@"^0\d{9}$", ErrorMessage = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0")]
    public string SoDienThoai { get; set; } = string.Empty;

    [EmailAddress(ErrorMessage = "Email không hợp lệ")]
    [StringLength(100, ErrorMessage = "Email tối đa 100 ký tự")]
    public string? Email { get; set; }

    [Required(ErrorMessage = "Vui lòng chọn sân")]
    public int? SanId { get; set; }

    [Required(ErrorMessage = "Vui lòng chọn ngày")]
    public DateOnly? NgayDa { get; set; }

    [Required(ErrorMessage = "Vui lòng chọn khung giờ")]
    public List<int>? KhungGioIds { get; set; }

    [Range(0, 1_000_000_000, ErrorMessage = "Tiền cọc không hợp lệ")]
    public decimal TienCoc { get; set; }

    [StringLength(255, ErrorMessage = "Ghi chú tối đa 255 ký tự")]
    public string? GhiChu { get; set; }
}
