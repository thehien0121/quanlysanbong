using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.DatSan;

namespace QuanLySanBong.Api.Services;

public interface IKhachHangService
{
    Task<KetQuaPhanTrang<KhachHangQuanLyResponse>> DanhSachAsync(LocKhachHangRequest loc, CancellationToken ct = default);
    Task<IReadOnlyList<KhachGoiYResponse>> GoiYAsync(string sdt, CancellationToken ct = default);
    Task<KhachHangChiTietResponse> ChiTietAsync(int id, int trang, int kichThuoc, CancellationToken ct = default);
}

public class KhachHangService(AppDbContext db) : IKhachHangService
{
    public async Task<KetQuaPhanTrang<KhachHangQuanLyResponse>> DanhSachAsync(LocKhachHangRequest loc, CancellationToken ct = default)
    {
        var q = db.KhachHang.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(loc.TuKhoa))
        {
            var k = loc.TuKhoa.Trim();
            q = q.Where(x => x.SoDienThoai.Contains(k) || x.HoTen.Contains(k));
        }
        var tong = await q.CountAsync(ct);
        var ds = await q.OrderBy(x => x.HoTen).ThenBy(x => x.Id).Skip((loc.Trang - 1) * loc.KichThuoc).Take(loc.KichThuoc)
            .Select(x => new KhachHangQuanLyResponse(x.Id, x.HoTen, x.SoDienThoai, x.Email, x.NguoiDungId != null,
                x.DatSans.Count, x.DatSans.Max(d => (DateTime?)d.NgayTao)))
            .ToListAsync(ct);
        return new KetQuaPhanTrang<KhachHangQuanLyResponse>(ds, tong, loc.Trang, loc.KichThuoc);
    }

    public async Task<IReadOnlyList<KhachGoiYResponse>> GoiYAsync(string sdt, CancellationToken ct = default)
    {
        sdt = (sdt ?? string.Empty).Trim();
        if (sdt.Length < 3) throw new LoiNghiepVuException("Nhập ít nhất 3 chữ số để tìm gợi ý");
        return await db.KhachHang.AsNoTracking().Where(k => k.SoDienThoai.StartsWith(sdt))
            .OrderBy(k => k.SoDienThoai).Take(5)
            .Select(k => new KhachGoiYResponse(k.Id, k.HoTen, k.SoDienThoai, k.Email)).ToListAsync(ct);
    }

    public async Task<KhachHangChiTietResponse> ChiTietAsync(int id, int trang, int kichThuoc, CancellationToken ct = default)
    {
        var k = await db.KhachHang.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new KhongTimThayException("Không tìm thấy khách hàng");
        var dem = await db.DatSan.AsNoTracking().Where(d => d.KhachHangId == id)
            .GroupBy(d => d.TrangThai).Select(g => new { g.Key, SoLuong = g.Count() }).ToListAsync(ct);
        int Dem(TrangThaiDatSan t) => dem.FirstOrDefault(x => x.Key == t)?.SoLuong ?? 0;
        var thongKe = new ThongKeKhach(dem.Sum(x => x.SoLuong), Dem(TrangThaiDatSan.HoanThanh), Dem(TrangThaiDatSan.DaHuy), Dem(TrangThaiDatSan.KhongDen));

        trang = Math.Max(1, trang);
        kichThuoc = kichThuoc is < 1 or > 100 ? 10 : kichThuoc;
        var q = db.DatSan.AsNoTracking().Where(d => d.KhachHangId == id).OrderByDescending(d => d.NgayTao).ThenByDescending(d => d.Id);
        var don = await QuanLyDatSanService.TomTatAsync(q.Skip((trang - 1) * kichThuoc).Take(kichThuoc), ct);
        return new KhachHangChiTietResponse(k.Id, k.HoTen, k.SoDienThoai, k.Email, k.NguoiDungId != null, k.GhiChu, k.NgayTao, thongKe,
            new KetQuaPhanTrang<DatSanQuanLyTomTatResponse>(don, thongKe.TongDon, trang, kichThuoc));
    }
}
