using System.ComponentModel.DataAnnotations;

namespace QuanLySanBong.Api.Models.Dtos.DanhMuc;

public record LoaiSanResponse(int Id, string TenLoai, int SoNguoiMoiDoi, string? MoTa);
public record LoaiSanQuanLyResponse(int Id, string TenLoai, int SoNguoiMoiDoi, string? MoTa, int SoSan);

public class LoaiSanRequest
{
    [Required(ErrorMessage = "Vui lòng nhập tên loại sân")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Tên loại sân từ 2 đến 50 ký tự")]
    public string TenLoai { get; set; } = string.Empty;

    [Range(1, 20, ErrorMessage = "Số người mỗi đội từ 1 đến 20")]
    public int SoNguoiMoiDoi { get; set; }

    [StringLength(255, ErrorMessage = "Mô tả tối đa 255 ký tự")]
    public string? MoTa { get; set; }
}

public record KhungGioResponse(int Id, TimeOnly GioBatDau, TimeOnly GioKetThuc);
public record KhungGioQuanLyResponse(int Id, TimeOnly GioBatDau, TimeOnly GioKetThuc, bool KichHoat, int SoDon, int SoDonSapToi);

public class KhungGioRequest
{
    /// <summary>Chỉ nhập giờ bắt đầu "HH:mm"; giờ kết thúc tự tính = +90 phút.</summary>
    [Required(ErrorMessage = "Vui lòng nhập giờ bắt đầu")]
    public TimeOnly? GioBatDau { get; set; }

    public bool KichHoat { get; set; } = true;
}
