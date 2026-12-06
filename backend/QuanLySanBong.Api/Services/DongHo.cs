namespace QuanLySanBong.Api.Services;

/// <summary>
/// Nguồn "bây giờ" duy nhất của hệ thống (giờ Việt Nam, UTC+7).
/// Mọi quy tắc theo giờ (hủy, tự hủy, nhận sân…) đều lấy thời gian từ đây.
/// </summary>
public interface IDongHo
{
    DateTime BayGio { get; }
    DateOnly HomNay { get; }
    TimeOnly GioHienTai { get; }
}

public class DongHo : IDongHo
{
    // Việt Nam không có giờ mùa hè nên cộng cứng 7 giờ, không phụ thuộc múi giờ của container
    public DateTime BayGio => DateTime.SpecifyKind(DateTime.UtcNow.AddHours(7), DateTimeKind.Unspecified);
    public DateOnly HomNay => DateOnly.FromDateTime(BayGio);
    public TimeOnly GioHienTai => TimeOnly.FromDateTime(BayGio);
}
