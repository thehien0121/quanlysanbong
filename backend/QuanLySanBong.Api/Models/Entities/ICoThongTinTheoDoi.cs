namespace QuanLySanBong.Api.Models.Entities;

/// <summary>
/// Các cột theo dõi dùng chung. AppDbContext tự gán giá trị trong SaveChangesAsync.
/// </summary>
public interface ICoThongTinTheoDoi
{
    DateTime NgayTao { get; set; }
    DateTime? NgayCapNhat { get; set; }
    int? NguoiTaoId { get; set; }
    int? NguoiCapNhatId { get; set; }
}
