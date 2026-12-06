using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.CongKhai;

namespace QuanLySanBong.Api.Services;

public interface ICauHinhService
{
    Task<IReadOnlyDictionary<string, string>> LayTatCaAsync(CancellationToken ct = default);
    Task<string> LayChuoiAsync(string khoa, CancellationToken ct = default);
    Task<int> LaySoNguyenAsync(string khoa, CancellationToken ct = default);
    Task<bool> LayBoolAsync(string khoa, CancellationToken ct = default);
    Task<TimeOnly> LayGioAsync(string khoa, CancellationToken ct = default);
    Task<CauHinhCongKhaiResponse> LayCongKhaiAsync(CancellationToken ct = default);
    void XoaCache();
}

/// <summary>Đọc bảng CauHinh có cache trong bộ nhớ (10 phút); Admin cập nhật thì xóa cache.</summary>
public class CauHinhService(AppDbContext db, IMemoryCache cache) : ICauHinhService
{
    private const string KhoaCache = "cau-hinh";

    public async Task<IReadOnlyDictionary<string, string>> LayTatCaAsync(CancellationToken ct = default)
    {
        var ketQua = await cache.GetOrCreateAsync(KhoaCache, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
            var ds = await db.CauHinh.AsNoTracking().ToListAsync(ct);
            return (IReadOnlyDictionary<string, string>)ds.ToDictionary(c => c.Khoa, c => c.GiaTri);
        });
        return ketQua!;
    }

    public async Task<string> LayChuoiAsync(string khoa, CancellationToken ct = default)
        => (await LayTatCaAsync(ct)).TryGetValue(khoa, out var v) ? v : string.Empty;

    public async Task<int> LaySoNguyenAsync(string khoa, CancellationToken ct = default)
        => int.TryParse(await LayChuoiAsync(khoa, ct), CultureInfo.InvariantCulture, out var so) ? so : 0;

    public async Task<bool> LayBoolAsync(string khoa, CancellationToken ct = default)
        => bool.TryParse(await LayChuoiAsync(khoa, ct), out var b) && b;

    public async Task<TimeOnly> LayGioAsync(string khoa, CancellationToken ct = default)
        => TimeOnly.TryParseExact(await LayChuoiAsync(khoa, ct), "HH:mm", CultureInfo.InvariantCulture,
            DateTimeStyles.None, out var gio) ? gio : TimeOnly.MinValue;

    public async Task<CauHinhCongKhaiResponse> LayCongKhaiAsync(CancellationToken ct = default)
    {
        var c = await LayTatCaAsync(ct);
        string L(string k) => c.TryGetValue(k, out var v) ? v : string.Empty;
        int S(string k) => int.TryParse(L(k), CultureInfo.InvariantCulture, out var n) ? n : 0;
        return new CauHinhCongKhaiResponse(
            L(KhoaCauHinh.TenCoSo), L(KhoaCauHinh.DiaChi), L(KhoaCauHinh.SoDienThoai), L(KhoaCauHinh.EmailLienHe),
            L(KhoaCauHinh.GioMoCua), L(KhoaCauHinh.GioDongCua),
            S(KhoaCauHinh.SoGioDuocHuy), S(KhoaCauHinh.SoNgayDatTruocToiDa), S(KhoaCauHinh.SoDonChoToiDa),
            L(KhoaCauHinh.NganHang), L(KhoaCauHinh.SoTaiKhoan), L(KhoaCauHinh.ChuTaiKhoan));
    }

    public void XoaCache() => cache.Remove(KhoaCache);
}
