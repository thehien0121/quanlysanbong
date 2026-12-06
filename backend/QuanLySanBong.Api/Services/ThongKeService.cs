using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.DatSan;

namespace QuanLySanBong.Api.Services;

public interface IThongKeService
{
    Task<ThongKeHomNayResponse> HomNayAsync(CancellationToken ct = default);
}

public class ThongKeService(AppDbContext db, IDongHo dongHo) : IThongKeService
{
    public async Task<ThongKeHomNayResponse> HomNayAsync(CancellationToken ct = default)
    {
        var homNay = dongHo.HomNay;
        var tuNgay = homNay.ToDateTime(TimeOnly.MinValue);
        var denNgay = tuNgay.AddDays(1);

        var theoTrangThai = await db.DatSan.AsNoTracking().Where(d => d.NgayDa == homNay)
            .GroupBy(d => d.TrangThai).Select(g => new { g.Key, SoLuong = g.Count() }).ToListAsync(ct);
        var soTheoTt = Enum.GetValues<TrangThaiDatSan>().ToDictionary(t => t.ToString(), t => theoTrangThai.FirstOrDefault(x => x.Key == t)?.SoLuong ?? 0);

        var soCho = await db.DatSan.CountAsync(d => d.TrangThai == TrangThaiDatSan.ChoXacNhan, ct);
        var daDat = await db.ChiTietDatSan.CountAsync(c => c.NgayDa == homNay && c.ConHieuLuc == true, ct);
        var soSan = await db.San.CountAsync(s => s.TrangThai == TrangThaiSan.HoatDong, ct);
        var soKhung = await db.KhungGio.CountAsync(k => k.KichHoat, ct);
        var doanhThu = await db.HoaDon.Where(h => h.NgayLap >= tuNgay && h.NgayLap < denNgay).SumAsync(h => (decimal?)h.TongTien, ct) ?? 0;

        var sapToi = await QuanLyDatSanService.TomTatAsync(
            db.DatSan.AsNoTracking().Where(d => d.NgayDa == homNay && d.TrangThai == TrangThaiDatSan.DaXacNhan)
                .OrderBy(d => d.ChiTiets.Min(c => c.KhungGio.GioBatDau)).ThenBy(d => d.Id).Take(5), ct);

        return new ThongKeHomNayResponse(soTheoTt, soCho, daDat, soSan * soKhung, doanhThu, sapToi);
    }
}
