using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Entities;
using DatSanEntity = QuanLySanBong.Api.Models.Entities.DatSan;

namespace QuanLySanBong.Api.Services.DatSan;

public interface IQuanLyDatSanService
{
    Task<KetQuaPhanTrang<DatSanQuanLyTomTatResponse>> DanhSachAsync(LocDonQuanLyRequest loc, CancellationToken ct = default);
    Task<DatSanResponse> ChiTietAsync(int id, CancellationToken ct = default);
}

public class QuanLyDatSanService(AppDbContext db, DatSanChung chung) : IQuanLyDatSanService
{
    /// <summary>Chiếu đơn sang dạng tóm tắt (dùng chung cho danh sách đơn, lịch sử khách, thống kê hôm nay).</summary>
    public static async Task<List<DatSanQuanLyTomTatResponse>> TomTatAsync(IQueryable<DatSanEntity> q, CancellationToken ct)
    {
        var ds = await q.Select(d => new
        {
            d.Id, d.MaDon, TenKhach = d.KhachHang.HoTen, d.KhachHang.SoDienThoai, d.San.TenSan, d.NgayDa, d.TongTien, d.TienCoc,
            d.NguonDat, d.TrangThai, d.NgayTao,
            Khung = d.ChiTiets.OrderBy(c => c.KhungGio.GioBatDau).Select(c => new { c.KhungGio.GioBatDau, c.KhungGio.GioKetThuc }).ToList(),
        }).ToListAsync(ct);
        return ds.Select(d => new DatSanQuanLyTomTatResponse(d.Id, d.MaDon, d.TenKhach, d.SoDienThoai, d.TenSan, d.NgayDa,
            d.Khung.Select(k => $"{k.GioBatDau:HH\\:mm}–{k.GioKetThuc:HH\\:mm}").ToList(), d.TongTien, d.TienCoc, d.NguonDat, d.TrangThai, d.NgayTao)).ToList();
    }

    public async Task<KetQuaPhanTrang<DatSanQuanLyTomTatResponse>> DanhSachAsync(LocDonQuanLyRequest loc, CancellationToken ct = default)
    {
        var q = db.DatSan.AsNoTracking().AsQueryable();
        if (loc.Ngay is { } ngay) q = q.Where(d => d.NgayDa == ngay);
        if (loc.TuNgay is { } tu) q = q.Where(d => d.NgayDa >= tu);
        if (loc.DenNgay is { } den) q = q.Where(d => d.NgayDa <= den);
        if (loc.TrangThai is { Count: > 0 }) q = q.Where(d => loc.TrangThai.Contains(d.TrangThai));
        if (loc.NguonDat is { } nguon) q = q.Where(d => d.NguonDat == nguon);
        if (loc.SanId is { } sanId) q = q.Where(d => d.SanId == sanId);
        if (!string.IsNullOrWhiteSpace(loc.TuKhoa))
        {
            var k = loc.TuKhoa.Trim();
            q = q.Where(d => d.MaDon.Contains(k) || d.KhachHang.SoDienThoai.Contains(k) || d.KhachHang.HoTen.Contains(k));
        }

        var tong = await q.CountAsync(ct);
        q = string.Equals(loc.SapXep, "ngayDa", StringComparison.OrdinalIgnoreCase)
            ? q.OrderBy(d => d.NgayDa).ThenBy(d => d.ChiTiets.Min(c => c.KhungGio.GioBatDau)).ThenBy(d => d.Id)
            : q.OrderByDescending(d => d.NgayTao).ThenByDescending(d => d.Id);
        var duLieu = await TomTatAsync(q.Skip((loc.Trang - 1) * loc.KichThuoc).Take(loc.KichThuoc), ct);
        return new KetQuaPhanTrang<DatSanQuanLyTomTatResponse>(duLieu, tong, loc.Trang, loc.KichThuoc);
    }

    public Task<DatSanResponse> ChiTietAsync(int id, CancellationToken ct = default) => chung.TaiPhanHoiAsync(id, ct: ct);
}
