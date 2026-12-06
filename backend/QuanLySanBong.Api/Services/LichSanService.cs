using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.LichSan;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface ILichSanService
{
    /// <summary>Lưới công khai: kiểm tra BR03 (hôm nay → hôm nay + N ngày), không lộ thông tin khách (L2).</summary>
    Task<LichSanResponse> LayCongKhaiAsync(DateOnly? ngay, int? loaiSanId, CancellationToken ct = default);

    /// <summary>Lịch cho nhân viên: xem mọi ngày, ô đã đặt kèm mã đơn, tên khách, trạng thái đơn.</summary>
    Task<LichSanQuanLyResponse> LayQuanLyAsync(DateOnly ngay, int? loaiSanId, CancellationToken ct = default);

    /// <summary>Lưới dựng sẵn cho step 07 (lịch quản lý) – không giới hạn ngày, kèm thông tin đơn từng ô.</summary>
    Task<LuoiLich> LayLuoiAsync(DateOnly ngay, int? loaiSanId, bool kemThongTinDon, CancellationToken ct = default);
}

public record ThongTinDonTrongO(int DatSanId, string MaDon, string TenKhach, TrangThaiDatSan TrangThaiDon);

public record LuoiLich(
    DateOnly Ngay,
    IReadOnlyList<KhungGio> KhungGio,
    IReadOnlyList<San> San,
    IReadOnlySet<(int SanId, int KhungGioId)> OBiChiem,
    IReadOnlyDictionary<(int SanId, int KhungGioId), ThongTinDonTrongO> ThongTinDon);

public class LichSanService(AppDbContext db, IDongHo dongHo, ICauHinhService cauHinh) : ILichSanService
{
    public async Task<LichSanResponse> LayCongKhaiAsync(DateOnly? ngay, int? loaiSanId, CancellationToken ct = default)
    {
        var homNay = dongHo.HomNay;
        var ngayToiDa = homNay.AddDays(await cauHinh.LaySoNguyenAsync(KhoaCauHinh.SoNgayDatTruocToiDa, ct));
        var n = ngay ?? homNay;
        if (n < homNay) throw new LoiNghiepVuException("Không thể xem lịch của ngày đã qua");
        if (n > ngayToiDa) throw new LoiNghiepVuException($"Chỉ xem được lịch đến ngày {ngayToiDa:dd/MM/yyyy}");

        var luoi = await LayLuoiAsync(n, loaiSanId, false, ct);
        var bayGio = dongHo.BayGio;

        var san = luoi.San.Select(s => new SanTrongLich(s.Id, s.TenSan, s.LoaiSanId, s.LoaiSan.TenLoai, s.GiaThue, s.TrangThai,
            s.HinhAnhs.OrderByDescending(h => h.LaAnhDaiDien).ThenBy(h => h.ThuTu).Select(h => h.DuongDan).FirstOrDefault(),
            luoi.KhungGio.Select(k => new OLich(k.Id, TinhTrangThai(n, k, s, luoi.OBiChiem.Contains((s.Id, k.Id)), bayGio))).ToList()))
            .ToList();

        return new LichSanResponse(n, ngayToiDa, homNay, dongHo.GioHienTai,
            luoi.KhungGio.Select(k => new KhungGioLich(k.Id, k.GioBatDau, k.GioKetThuc)).ToList(), san);
    }

    public async Task<LichSanQuanLyResponse> LayQuanLyAsync(DateOnly ngay, int? loaiSanId, CancellationToken ct = default)
    {
        var luoi = await LayLuoiAsync(ngay, loaiSanId, true, ct);
        var bayGio = dongHo.BayGio;
        var san = luoi.San.Select(s => new SanTrongLichQuanLy(s.Id, s.TenSan, s.LoaiSanId, s.LoaiSan.TenLoai, s.GiaThue, s.TrangThai,
            s.HinhAnhs.OrderByDescending(h => h.LaAnhDaiDien).ThenBy(h => h.ThuTu).Select(h => h.DuongDan).FirstOrDefault(),
            luoi.KhungGio.Select(k =>
            {
                // Nhân viên cần thấy đơn dù ô đã qua giờ hoặc sân đang bảo trì → ưu tiên DaDat
                if (luoi.ThongTinDon.TryGetValue((s.Id, k.Id), out var t))
                    return new OLichQuanLy(k.Id, TrangThaiO.DaDat, t.DatSanId, t.MaDon, t.TenKhach, t.TrangThaiDon);
                return new OLichQuanLy(k.Id, TinhTrangThai(ngay, k, s, false, bayGio), null, null, null, null);
            }).ToList())).ToList();
        return new LichSanQuanLyResponse(ngay, dongHo.HomNay, dongHo.GioHienTai,
            luoi.KhungGio.Select(k => new KhungGioLich(k.Id, k.GioBatDau, k.GioKetThuc)).ToList(), san);
    }

    public async Task<LuoiLich> LayLuoiAsync(DateOnly ngay, int? loaiSanId, bool kemThongTinDon, CancellationToken ct = default)
    {
        var sanQuery = db.San.AsNoTracking().Include(s => s.LoaiSan).Include(s => s.HinhAnhs)
            .Where(s => s.TrangThai != TrangThaiSan.NgungHoatDong);
        if (loaiSanId is not null) sanQuery = sanQuery.Where(s => s.LoaiSanId == loaiSanId);
        var san = await sanQuery.OrderBy(s => s.TenSan).ToListAsync(ct);
        var khung = await db.KhungGio.AsNoTracking().Where(k => k.KichHoat).OrderBy(k => k.GioBatDau).ToListAsync(ct);

        var chiTiet = db.ChiTietDatSan.AsNoTracking().Where(c => c.NgayDa == ngay && c.ConHieuLuc == true);
        HashSet<(int, int)> biChiem;
        var thongTin = new Dictionary<(int SanId, int KhungGioId), ThongTinDonTrongO>();
        if (kemThongTinDon)
        {
            var ds = await chiTiet.Select(c => new
            {
                c.SanId, c.KhungGioId, c.DatSanId, c.DatSan.MaDon, c.DatSan.TrangThai, TenKhach = c.DatSan.KhachHang.HoTen,
            }).ToListAsync(ct);
            biChiem = ds.Select(x => (x.SanId, x.KhungGioId)).ToHashSet();
            foreach (var x in ds) thongTin[(x.SanId, x.KhungGioId)] = new ThongTinDonTrongO(x.DatSanId, x.MaDon, x.TenKhach, x.TrangThai);
        }
        else
        {
            biChiem = (await chiTiet.Select(c => new { c.SanId, c.KhungGioId }).ToListAsync(ct))
                .Select(x => (x.SanId, x.KhungGioId)).ToHashSet();
        }
        return new LuoiLich(ngay, khung, san, biChiem, thongTin);
    }

    /// <summary>L1: DaQua → BaoTri → DaDat → Trong.</summary>
    public static TrangThaiO TinhTrangThai(DateOnly ngay, KhungGio khung, San san, bool daDat, DateTime bayGio)
    {
        if (ngay.ToDateTime(khung.GioBatDau) <= bayGio) return TrangThaiO.DaQua;
        if (san.TrangThai == TrangThaiSan.BaoTri) return TrangThaiO.BaoTri;
        return daDat ? TrangThaiO.DaDat : TrangThaiO.Trong;
    }
}
