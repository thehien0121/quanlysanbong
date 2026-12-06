using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.LichSan;

public enum TrangThaiO { Trong, DaDat, DaQua, BaoTri }

public record KhungGioLich(int Id, TimeOnly GioBatDau, TimeOnly GioKetThuc);

public record OLich(int KhungGioId, TrangThaiO TrangThai);

public record SanTrongLich(int Id, string TenSan, int LoaiSanId, string LoaiSan, decimal GiaThue,
    TrangThaiSan TrangThai, string? AnhDaiDien, IReadOnlyList<OLich> O);

public record LichSanResponse(DateOnly Ngay, DateOnly NgayToiDa, DateOnly NgayHienTai, TimeOnly GioHienTai,
    IReadOnlyList<KhungGioLich> KhungGio, IReadOnlyList<SanTrongLich> San);

// ===== Lịch quản lý (nhân viên): mỗi ô đã đặt có thông tin đơn =====
public record OLichQuanLy(int KhungGioId, TrangThaiO TrangThai, int? DatSanId, string? MaDon, string? TenKhach, TrangThaiDatSan? TrangThaiDon);

public record SanTrongLichQuanLy(int Id, string TenSan, int LoaiSanId, string LoaiSan, decimal GiaThue,
    TrangThaiSan TrangThai, string? AnhDaiDien, IReadOnlyList<OLichQuanLy> O);

public record LichSanQuanLyResponse(DateOnly Ngay, DateOnly NgayHienTai, TimeOnly GioHienTai,
    IReadOnlyList<KhungGioLich> KhungGio, IReadOnlyList<SanTrongLichQuanLy> San);
