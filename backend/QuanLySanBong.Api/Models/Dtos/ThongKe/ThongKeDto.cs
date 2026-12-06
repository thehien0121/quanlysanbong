using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.ThongKe;

public class KhoangNgayRequest
{
    public DateOnly? TuNgay { get; set; }
    public DateOnly? DenNgay { get; set; }
}

public record SoSanhKyTruoc(decimal? DoanhThu);

public record TongQuanResponse(DateOnly TuNgay, DateOnly DenNgay, decimal DoanhThu, int SoDon,
    IReadOnlyDictionary<string, int> SoDonTheoTrangThai, IReadOnlyDictionary<string, int> SoDonTheoNguon,
    decimal TyLeHuy, decimal TyLeLapDay, int SoKhachMoi, SoSanhKyTruoc SoSanhKyTruoc);

public record DoanhThuNgay(DateOnly Ngay, decimal DoanhThu, int SoHoaDon);

public record ThongKeSan(int SanId, string TenSan, string LoaiSan, decimal DoanhThu, int SoKhungDaDat, decimal TyLeLapDay);

public record ThongKeKhungGio(int KhungGioId, TimeOnly GioBatDau, TimeOnly GioKetThuc, int SoLuotDat);
