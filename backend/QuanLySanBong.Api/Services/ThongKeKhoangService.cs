using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.ThongKe;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface IThongKeKhoangService
{
    (DateOnly Tu, DateOnly Den) ChuanHoa(KhoangNgayRequest k);
    Task<TongQuanResponse> TongQuanAsync(DateOnly tu, DateOnly den, CancellationToken ct = default);
    Task<IReadOnlyList<DoanhThuNgay>> DoanhThuTheoNgayAsync(DateOnly tu, DateOnly den, CancellationToken ct = default);
    Task<IReadOnlyList<ThongKeSan>> TheoSanAsync(DateOnly tu, DateOnly den, CancellationToken ct = default);
    Task<IReadOnlyList<ThongKeKhungGio>> TheoKhungGioAsync(DateOnly tu, DateOnly den, CancellationToken ct = default);
}

/// <summary>Thống kê theo khoảng ngày (Admin). Mẫu số tỷ lệ lấp đầy dùng số sân/khung hiện tại (giới hạn đã biết).</summary>
public class ThongKeKhoangService(AppDbContext db, IDongHo dongHo) : IThongKeKhoangService
{
    public (DateOnly Tu, DateOnly Den) ChuanHoa(KhoangNgayRequest k)
    {
        var homNay = dongHo.HomNay;
        var tu = k.TuNgay ?? new DateOnly(homNay.Year, homNay.Month, 1);
        var den = k.DenNgay ?? homNay;
        if (tu > den) throw new LoiNghiepVuException("Từ ngày phải nhỏ hơn hoặc bằng đến ngày");
        if (den.DayNumber - tu.DayNumber + 1 > 366) throw new LoiNghiepVuException("Khoảng thống kê tối đa 366 ngày");
        return (tu, den);
    }

    private static int SoNgay(DateOnly tu, DateOnly den) => den.DayNumber - tu.DayNumber + 1;
    private static DateTime Dau(DateOnly d) => d.ToDateTime(TimeOnly.MinValue);

    private async Task<decimal> DoanhThuAsync(DateOnly tu, DateOnly den, CancellationToken ct)
    {
        var t = Dau(tu); var d = Dau(den.AddDays(1));
        return await db.HoaDon.Where(h => h.NgayLap >= t && h.NgayLap < d).SumAsync(h => (decimal?)h.TongTien, ct) ?? 0;
    }

    public async Task<TongQuanResponse> TongQuanAsync(DateOnly tu, DateOnly den, CancellationToken ct = default)
    {
        var doanhThu = await DoanhThuAsync(tu, den, ct);
        var donTheoTt = await db.DatSan.Where(d => d.NgayDa >= tu && d.NgayDa <= den)
            .GroupBy(d => d.TrangThai).Select(g => new { g.Key, SoLuong = g.Count() }).ToListAsync(ct);
        var donTheoNguon = await db.DatSan.Where(d => d.NgayDa >= tu && d.NgayDa <= den)
            .GroupBy(d => d.NguonDat).Select(g => new { g.Key, SoLuong = g.Count() }).ToListAsync(ct);
        var soDon = donTheoTt.Sum(x => x.SoLuong);
        int Tt(TrangThaiDatSan t) => donTheoTt.FirstOrDefault(x => x.Key == t)?.SoLuong ?? 0;
        var tyLeHuy = soDon == 0 ? 0 : (decimal)(Tt(TrangThaiDatSan.DaHuy) + Tt(TrangThaiDatSan.KhongDen)) / soDon;

        var daDat = await db.ChiTietDatSan.CountAsync(c => c.NgayDa >= tu && c.NgayDa <= den && c.ConHieuLuc == true, ct);
        var soSan = await db.San.CountAsync(s => s.TrangThai == TrangThaiSan.HoatDong, ct);
        var soKhung = await db.KhungGio.CountAsync(k => k.KichHoat, ct);
        var mau = (decimal)soSan * soKhung * SoNgay(tu, den);
        var tyLeLapDay = mau == 0 ? 0 : daDat / mau;

        var t0 = Dau(tu); var t1 = Dau(den.AddDays(1));
        var khachMoi = await db.KhachHang.CountAsync(k => k.NgayTao >= t0 && k.NgayTao < t1, ct);

        // So sánh với khoảng liền trước có cùng độ dài
        var soNgay = SoNgay(tu, den);
        var doanhThuTruoc = await DoanhThuAsync(tu.AddDays(-soNgay), tu.AddDays(-1), ct);
        decimal? phanTram = doanhThuTruoc == 0 ? null : Math.Round((doanhThu - doanhThuTruoc) / doanhThuTruoc * 100, 1);

        return new TongQuanResponse(tu, den, doanhThu, soDon,
            Enum.GetValues<TrangThaiDatSan>().ToDictionary(t => t.ToString(), Tt),
            Enum.GetValues<NguonDat>().ToDictionary(n => n.ToString(), n => donTheoNguon.FirstOrDefault(x => x.Key == n)?.SoLuong ?? 0),
            Math.Round(tyLeHuy, 4), Math.Round(tyLeLapDay, 4), khachMoi, new SoSanhKyTruoc(phanTram));
    }

    public async Task<IReadOnlyList<DoanhThuNgay>> DoanhThuTheoNgayAsync(DateOnly tu, DateOnly den, CancellationToken ct = default)
    {
        var t0 = Dau(tu); var t1 = Dau(den.AddDays(1));
        var co = (await db.HoaDon.Where(h => h.NgayLap >= t0 && h.NgayLap < t1)
            .GroupBy(h => h.NgayLap.Date).Select(g => new { Ngay = g.Key, Tong = g.Sum(h => h.TongTien), So = g.Count() }).ToListAsync(ct))
            .ToDictionary(x => DateOnly.FromDateTime(x.Ngay));
        // Điền đủ mọi ngày
        return Enumerable.Range(0, SoNgay(tu, den)).Select(i => tu.AddDays(i))
            .Select(n => co.TryGetValue(n, out var x) ? new DoanhThuNgay(n, x.Tong, x.So) : new DoanhThuNgay(n, 0, 0)).ToList();
    }

    public async Task<IReadOnlyList<ThongKeSan>> TheoSanAsync(DateOnly tu, DateOnly den, CancellationToken ct = default)
    {
        var t0 = Dau(tu); var t1 = Dau(den.AddDays(1));
        var soKhung = await db.KhungGio.CountAsync(k => k.KichHoat, ct);
        var mau = (decimal)soKhung * SoNgay(tu, den);
        var doanhThu = await db.HoaDon.Where(h => h.NgayLap >= t0 && h.NgayLap < t1)
            .GroupBy(h => h.DatSan.SanId).Select(g => new { SanId = g.Key, Tong = g.Sum(h => h.TongTien) }).ToDictionaryAsync(x => x.SanId, x => x.Tong, ct);
        var daDat = await db.ChiTietDatSan.Where(c => c.NgayDa >= tu && c.NgayDa <= den && c.ConHieuLuc == true)
            .GroupBy(c => c.SanId).Select(g => new { SanId = g.Key, So = g.Count() }).ToDictionaryAsync(x => x.SanId, x => x.So, ct);
        var san = await db.San.AsNoTracking().Where(s => s.TrangThai != TrangThaiSan.NgungHoatDong)
            .Select(s => new { s.Id, s.TenSan, Loai = s.LoaiSan.TenLoai }).ToListAsync(ct);
        return san.Select(s =>
            {
                var so = daDat.GetValueOrDefault(s.Id);
                return new ThongKeSan(s.Id, s.TenSan, s.Loai, doanhThu.GetValueOrDefault(s.Id), so, mau == 0 ? 0 : Math.Round(so / mau, 4));
            })
            .OrderByDescending(x => x.DoanhThu).ThenBy(x => x.TenSan).ToList();
    }

    public async Task<IReadOnlyList<ThongKeKhungGio>> TheoKhungGioAsync(DateOnly tu, DateOnly den, CancellationToken ct = default)
    {
        var dem = await db.ChiTietDatSan.Where(c => c.NgayDa >= tu && c.NgayDa <= den && c.ConHieuLuc == true)
            .GroupBy(c => c.KhungGioId).Select(g => new { Id = g.Key, So = g.Count() }).ToDictionaryAsync(x => x.Id, x => x.So, ct);
        var khung = await db.KhungGio.AsNoTracking().OrderBy(k => k.GioBatDau).ToListAsync(ct);
        // Khung đã tắt nhưng từng có lượt đặt vẫn hiện để tổng khớp
        return khung.Where(k => k.KichHoat || dem.ContainsKey(k.Id))
            .Select(k => new ThongKeKhungGio(k.Id, k.GioBatDau, k.GioKetThuc, dem.GetValueOrDefault(k.Id))).ToList();
    }
}
