using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.HoaDon;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.DatSan;

namespace QuanLySanBong.Api.Services;

public interface IHoaDonService
{
    Task<HoaDonResponse> ThanhToanAsync(int nhanVienId, int datSanId, ThanhToanRequest yeuCau, CancellationToken ct = default);
    Task<HoaDonResponse> LayAsync(int id, CancellationToken ct = default);
    Task<DanhSachHoaDonResponse> DanhSachAsync(LocHoaDonRequest loc, CancellationToken ct = default);
}

public class HoaDonService(AppDbContext db, IDongHo dongHo, ICauHinhService cauHinh) : IHoaDonService
{
    public async Task<HoaDonResponse> ThanhToanAsync(int nhanVienId, int datSanId, ThanhToanRequest yc, CancellationToken ct = default)
    {
        var don = await db.DatSan.AsNoTracking().Include(d => d.ChiTiets).ThenInclude(c => c.KhungGio)
            .FirstOrDefaultAsync(d => d.Id == datSanId, ct) ?? throw new KhongTimThayException("Không tìm thấy đơn đặt sân");

        // TT1: chưa có hóa đơn
        if (await db.HoaDon.AnyAsync(h => h.DatSanId == datSanId, ct)) throw new XungDotException("Đơn đã được thanh toán");
        if (don.TrangThai is not (TrangThaiDatSan.DaXacNhan or TrangThaiDatSan.DaNhanSan))
            throw new LoiNghiepVuException("Chỉ thanh toán được đơn đã xác nhận hoặc đã nhận sân");

        // TT2: đơn chưa nhận sân chỉ thanh toán từ 30 phút trước giờ bắt đầu
        var bayGio = dongHo.BayGio;
        var batDau = QuyTacDatSan.BatDauSomNhat(don.NgayDa, don.ChiTiets.Select(c => c.KhungGio.GioBatDau));
        if (!QuyTacDatSan.CoTheThanhToan(don.TrangThai, false, batDau, bayGio))
            throw new LoiNghiepVuException($"Chưa tới giờ nhận sân và thanh toán (từ {batDau.AddMinutes(-QuyTacDatSan.SoPhutNhanSanSom):HH:mm dd/MM/yyyy})");

        HoaDon hd;
        await using (var tx = await db.Database.BeginTransactionAsync(ct))
        {
            try
            {
                var n = await db.DatSan.Where(d => d.Id == datSanId && d.TrangThai == don.TrangThai).ExecuteUpdateAsync(s => s
                    .SetProperty(d => d.TrangThai, TrangThaiDatSan.HoanThanh)
                    .SetProperty(d => d.ThoiGianNhanSan, d => d.ThoiGianNhanSan ?? bayGio)
                    .SetProperty(d => d.NgayCapNhat, bayGio)
                    .SetProperty(d => d.NguoiCapNhatId, nhanVienId), ct);
                if (n != 1) throw new XungDotException("Đơn vừa được cập nhật, vui lòng tải lại");

                hd = new HoaDon
                {
                    MaHoaDon = "T" + Guid.NewGuid().ToString("N")[..15], DatSanId = datSanId,
                    TongTien = don.TongTien, TienCoc = don.TienCoc, SoTienThanhToan = don.TongTien - don.TienCoc, // BR06
                    HinhThucThanhToan = yc.HinhThucThanhToan!.Value,
                    GhiChu = string.IsNullOrWhiteSpace(yc.GhiChu) ? null : yc.GhiChu.Trim(),
                    NhanVienId = nhanVienId, NgayLap = bayGio,
                };
                db.HoaDon.Add(hd);
                await db.SaveChangesAsync(ct);
                hd.MaHoaDon = $"HD{hd.NgayLap:yyMMdd}{hd.Id:D4}"; // TT3
                await db.SaveChangesAsync(ct);
                await tx.CommitAsync(ct);
            }
            catch (DbUpdateException ex) when (ex.LaTrungKhoa())
            {
                await tx.RollbackAsync(ct);
                throw new XungDotException("Đơn đã được thanh toán");
            }
        }
        return await LayAsync(hd.Id, ct);
    }

    public async Task<HoaDonResponse> LayAsync(int id, CancellationToken ct = default)
    {
        var h = await db.HoaDon.AsNoTracking().AsSplitQuery()
            .Include(x => x.NhanVien).Include(x => x.DatSan).ThenInclude(d => d.KhachHang)
            .Include(x => x.DatSan).ThenInclude(d => d.San).ThenInclude(s => s.LoaiSan)
            .Include(x => x.DatSan).ThenInclude(d => d.ChiTiets).ThenInclude(c => c.KhungGio)
            .FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new KhongTimThayException("Không tìm thấy hóa đơn");
        var d = h.DatSan;
        var ch = await cauHinh.LayTatCaAsync(ct);
        string L(string k) => ch.TryGetValue(k, out var v) ? v : string.Empty;
        return new HoaDonResponse(h.Id, h.MaHoaDon, h.NgayLap,
            new DatSanTrongHoaDon(d.Id, d.MaDon, d.San.TenSan, d.San.LoaiSan.TenLoai, d.NgayDa,
                d.ChiTiets.OrderBy(c => c.KhungGio.GioBatDau).Select(c => new KhungGioHoaDon(c.KhungGio.GioBatDau, c.KhungGio.GioKetThuc, c.DonGia)).ToList()),
            new KhachTrongHoaDon(d.KhachHang.HoTen, d.KhachHang.SoDienThoai),
            h.TongTien, h.TienCoc, h.SoTienThanhToan, h.HinhThucThanhToan, h.GhiChu, h.NhanVien.HoTen,
            new CoSoTrongHoaDon(L(KhoaCauHinh.TenCoSo), L(KhoaCauHinh.DiaChi), L(KhoaCauHinh.SoDienThoai)));
    }

    public async Task<DanhSachHoaDonResponse> DanhSachAsync(LocHoaDonRequest loc, CancellationToken ct = default)
    {
        var q = db.HoaDon.AsNoTracking().AsQueryable();
        if (loc.TuNgay is { } tu) { var t = tu.ToDateTime(TimeOnly.MinValue); q = q.Where(h => h.NgayLap >= t); }
        if (loc.DenNgay is { } den) { var t = den.AddDays(1).ToDateTime(TimeOnly.MinValue); q = q.Where(h => h.NgayLap < t); }
        if (loc.HinhThuc is { } ht) q = q.Where(h => h.HinhThucThanhToan == ht);
        if (!string.IsNullOrWhiteSpace(loc.TuKhoa))
        {
            var k = loc.TuKhoa.Trim();
            q = q.Where(h => h.MaHoaDon.Contains(k) || h.DatSan.MaDon.Contains(k) || h.DatSan.KhachHang.HoTen.Contains(k) || h.DatSan.KhachHang.SoDienThoai.Contains(k));
        }

        var tong = await q.GroupBy(_ => 1).Select(g => new { SoLuong = g.Count(), TongTien = g.Sum(h => h.TongTien), Coc = g.Sum(h => h.TienCoc), Thu = g.Sum(h => h.SoTienThanhToan) }).FirstOrDefaultAsync(ct);
        var ds = await q.OrderByDescending(h => h.NgayLap).ThenByDescending(h => h.Id)
            .Skip((loc.Trang - 1) * loc.KichThuoc).Take(loc.KichThuoc)
            .Select(h => new HoaDonTomTatResponse(h.Id, h.MaHoaDon, h.DatSanId, h.DatSan.MaDon, h.DatSan.KhachHang.HoTen,
                h.DatSan.KhachHang.SoDienThoai, h.NgayLap, h.TongTien, h.TienCoc, h.SoTienThanhToan, h.HinhThucThanhToan, h.NhanVien.HoTen))
            .ToListAsync(ct);
        return new DanhSachHoaDonResponse(ds, tong?.SoLuong ?? 0, loc.Trang, loc.KichThuoc, tong?.TongTien ?? 0, tong?.Coc ?? 0, tong?.Thu ?? 0);
    }
}
