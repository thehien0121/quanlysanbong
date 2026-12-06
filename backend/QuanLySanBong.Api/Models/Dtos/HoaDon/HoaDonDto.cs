using System.ComponentModel.DataAnnotations;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.HoaDon;

public class ThanhToanRequest
{
    [Required(ErrorMessage = "Vui lòng chọn hình thức thanh toán")]
    [EnumDataType(typeof(HinhThucThanhToan), ErrorMessage = "Hình thức thanh toán không hợp lệ")]
    public HinhThucThanhToan? HinhThucThanhToan { get; set; }

    [StringLength(255, ErrorMessage = "Ghi chú tối đa 255 ký tự")]
    public string? GhiChu { get; set; }
}

public class LocHoaDonRequest : ThamSoPhanTrang
{
    public DateOnly? TuNgay { get; set; }
    public DateOnly? DenNgay { get; set; }
    public HinhThucThanhToan? HinhThuc { get; set; }
    /// <summary>Mã hóa đơn / mã đơn / tên / SĐT khách.</summary>
    public string? TuKhoa { get; set; }
}

public record KhungGioHoaDon(TimeOnly GioBatDau, TimeOnly GioKetThuc, decimal DonGia);

public record DatSanTrongHoaDon(int Id, string MaDon, string TenSan, string LoaiSan, DateOnly NgayDa, IReadOnlyList<KhungGioHoaDon> KhungGio);

public record KhachTrongHoaDon(string HoTen, string SoDienThoai);

public record CoSoTrongHoaDon(string TenCoSo, string DiaChi, string SoDienThoai);

public record HoaDonResponse(int Id, string MaHoaDon, DateTime NgayLap, DatSanTrongHoaDon DatSan, KhachTrongHoaDon KhachHang,
    decimal TongTien, decimal TienCoc, decimal SoTienThanhToan, HinhThucThanhToan HinhThucThanhToan, string? GhiChu,
    string NhanVien, CoSoTrongHoaDon CoSo);

public record HoaDonTomTatResponse(int Id, string MaHoaDon, int DatSanId, string MaDon, string TenKhach, string SoDienThoai,
    DateTime NgayLap, decimal TongTien, decimal TienCoc, decimal SoTienThanhToan, HinhThucThanhToan HinhThucThanhToan, string NhanVien);

public record DanhSachHoaDonResponse(IReadOnlyList<HoaDonTomTatResponse> DuLieu, int TongSo, int Trang, int KichThuoc,
    decimal TongCongTongTien, decimal TongCongTienCoc, decimal TongCongDaThu);
