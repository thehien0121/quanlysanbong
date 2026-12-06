using System.ComponentModel.DataAnnotations;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Models.Dtos.San;

public record HinhAnhDto(int Id, string DuongDan, bool LaAnhDaiDien, int ThuTu);

public record SanTomTatQuanLyResponse(int Id, string TenSan, int LoaiSanId, string LoaiSan, decimal GiaThue,
    TrangThaiSan TrangThai, string? AnhDaiDien, int SoAnh);

public record SanChiTietQuanLyResponse(int Id, string TenSan, int LoaiSanId, string LoaiSan, decimal GiaThue,
    string? MoTa, TrangThaiSan TrangThai, IReadOnlyList<HinhAnhDto> HinhAnh, int SoDonSapToi);

public class SanRequest
{
    [Required(ErrorMessage = "Vui lòng nhập tên sân")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Tên sân từ 2 đến 50 ký tự")]
    public string TenSan { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Vui lòng chọn loại sân")]
    public int LoaiSanId { get; set; }

    [Range(0, 10_000_000, ErrorMessage = "Giá thuê từ 0 đến 10.000.000 đ")]
    public decimal GiaThue { get; set; }

    [StringLength(2000, ErrorMessage = "Mô tả tối đa 2000 ký tự")]
    public string? MoTa { get; set; }

    public TrangThaiSan TrangThai { get; set; } = TrangThaiSan.HoatDong;
}

public class SapXepAnhRequest
{
    [Required(ErrorMessage = "Thiếu danh sách ảnh")]
    public List<int> AnhIds { get; set; } = [];
}
