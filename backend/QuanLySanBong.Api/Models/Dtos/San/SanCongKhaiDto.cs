using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.San;

public record LoaiSanTomTat(int Id, string TenLoai, int SoNguoiMoiDoi);

public record SanCongKhaiResponse(int Id, string TenSan, LoaiSanTomTat LoaiSan, decimal GiaThue,
    TrangThaiSan TrangThai, string? AnhDaiDien);

public record AnhCongKhai(string DuongDan, bool LaAnhDaiDien);

public record SanChiTietCongKhaiResponse(int Id, string TenSan, LoaiSanTomTat LoaiSan, decimal GiaThue,
    TrangThaiSan TrangThai, string? MoTa, IReadOnlyList<AnhCongKhai> HinhAnh);
