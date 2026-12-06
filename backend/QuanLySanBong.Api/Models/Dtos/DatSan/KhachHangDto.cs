using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.DatSan;

public class LocKhachHangRequest : ThamSoPhanTrang
{
    public string? TuKhoa { get; set; }
}

public record KhachHangQuanLyResponse(int Id, string HoTen, string SoDienThoai, string? Email, bool CoTaiKhoan, int SoDon, DateTime? LanDatGanNhat);

public record KhachGoiYResponse(int Id, string HoTen, string SoDienThoai, string? Email);

public record ThongKeKhach(int TongDon, int HoanThanh, int DaHuy, int KhongDen);

public record KhachHangChiTietResponse(int Id, string HoTen, string SoDienThoai, string? Email, bool CoTaiKhoan, string? GhiChu,
    DateTime NgayTao, ThongKeKhach ThongKe, KetQuaPhanTrang<DatSanQuanLyTomTatResponse> Don);

public record ThongKeHomNayResponse(
    IReadOnlyDictionary<string, int> SoDonTheoTrangThai, int SoDonChoXacNhan, int SoKhungDaDatHomNay, int TongKhungHomNay,
    decimal DoanhThuHomNay, IReadOnlyList<DatSanQuanLyTomTatResponse> DonSapToi);
