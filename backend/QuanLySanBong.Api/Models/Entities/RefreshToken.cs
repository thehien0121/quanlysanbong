namespace QuanLySanBong.Api.Models.Entities;

/// <summary>Refresh token đã cấp. Chỉ lưu giá trị băm SHA-256, không lưu token gốc.</summary>
public class RefreshToken
{
    public int Id { get; set; }
    public int NguoiDungId { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public DateTime HetHan { get; set; }
    public DateTime NgayTao { get; set; }
    public DateTime? ThuHoiLuc { get; set; }

    public NguoiDung NguoiDung { get; set; } = null!;

    public bool ConHieuLuc(DateTime bayGio) => ThuHoiLuc is null && HetHan > bayGio;
}
