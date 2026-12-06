namespace QuanLySanBong.Api.Common;

/// <summary>Kết quả danh sách có phân trang: { duLieu, tongSo, trang, kichThuoc }.</summary>
public record KetQuaPhanTrang<T>(IReadOnlyList<T> DuLieu, int TongSo, int Trang, int KichThuoc);

/// <summary>Tham số phân trang dùng chung cho query string.</summary>
public class ThamSoPhanTrang
{
    private const int KichThuocToiDa = 100;
    private int _trang = 1;
    private int _kichThuoc = 10;

    public int Trang
    {
        get => _trang;
        set => _trang = value < 1 ? 1 : value;
    }

    public int KichThuoc
    {
        get => _kichThuoc;
        set => _kichThuoc = value < 1 ? 10 : Math.Min(value, KichThuocToiDa);
    }
}
