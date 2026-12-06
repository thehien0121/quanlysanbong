using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.San;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface IQuanLySanService
{
    Task<IReadOnlyList<SanTomTatQuanLyResponse>> DanhSachAsync(int? loaiSanId, TrangThaiSan? trangThai, string? tuKhoa, CancellationToken ct = default);
    Task<SanChiTietQuanLyResponse> ChiTietAsync(int id, CancellationToken ct = default);
    Task<SanChiTietQuanLyResponse> TaoAsync(SanRequest yeuCau, CancellationToken ct = default);
    Task<SanChiTietQuanLyResponse> SuaAsync(int id, SanRequest yeuCau, CancellationToken ct = default);
    Task XoaAsync(int id, CancellationToken ct = default);
    Task<IReadOnlyList<HinhAnhDto>> ThemAnhAsync(int sanId, IReadOnlyList<IFormFile> tepAnh, CancellationToken ct = default);
    Task DatAnhDaiDienAsync(int sanId, int anhId, CancellationToken ct = default);
    Task SapXepAnhAsync(int sanId, IReadOnlyList<int> anhIds, CancellationToken ct = default);
    Task XoaAnhAsync(int sanId, int anhId, CancellationToken ct = default);
}

public class QuanLySanService(AppDbContext db, ILuuTruAnhService luuTru, IDongHo dongHo) : IQuanLySanService
{
    private const int SoAnhToiDa = 10;

    public async Task<IReadOnlyList<SanTomTatQuanLyResponse>> DanhSachAsync(int? loaiSanId, TrangThaiSan? trangThai,
        string? tuKhoa, CancellationToken ct = default)
    {
        var q = db.San.AsNoTracking().AsQueryable();
        if (loaiSanId is not null) q = q.Where(s => s.LoaiSanId == loaiSanId);
        if (trangThai is not null) q = q.Where(s => s.TrangThai == trangThai);
        if (!string.IsNullOrWhiteSpace(tuKhoa)) q = q.Where(s => s.TenSan.Contains(tuKhoa.Trim()));

        return await q.OrderBy(s => s.TenSan).Select(s => new SanTomTatQuanLyResponse(
            s.Id, s.TenSan, s.LoaiSanId, s.LoaiSan.TenLoai, s.GiaThue, s.TrangThai,
            s.HinhAnhs.OrderByDescending(h => h.LaAnhDaiDien).ThenBy(h => h.ThuTu).Select(h => h.DuongDan).FirstOrDefault(),
            s.HinhAnhs.Count)).ToListAsync(ct);
    }

    public Task<SanChiTietQuanLyResponse> ChiTietAsync(int id, CancellationToken ct = default) => TaiChiTietAsync(id, ct);

    public async Task<SanChiTietQuanLyResponse> TaoAsync(SanRequest yeuCau, CancellationToken ct = default)
    {
        var ten = yeuCau.TenSan.Trim();
        await KiemTraAsync(ten, yeuCau, null, ct);
        var san = new San
        {
            TenSan = ten,
            LoaiSanId = yeuCau.LoaiSanId,
            GiaThue = yeuCau.GiaThue,
            MoTa = Chuan(yeuCau.MoTa),
            TrangThai = yeuCau.TrangThai,
        };
        db.San.Add(san);
        await LuuAsync(ct);
        return await TaiChiTietAsync(san.Id, ct);
    }

    public async Task<SanChiTietQuanLyResponse> SuaAsync(int id, SanRequest yeuCau, CancellationToken ct = default)
    {
        var san = await db.San.FindAsync([id], ct) ?? throw new KhongTimThayException("Không tìm thấy sân");
        var ten = yeuCau.TenSan.Trim();
        await KiemTraAsync(ten, yeuCau, id, ct);
        san.TenSan = ten;
        san.LoaiSanId = yeuCau.LoaiSanId;
        san.GiaThue = yeuCau.GiaThue; // BR05: không ảnh hưởng đơn cũ vì đơn giá đã lưu trong chi tiết đơn
        san.MoTa = Chuan(yeuCau.MoTa);
        san.TrangThai = yeuCau.TrangThai;
        await LuuAsync(ct);
        return await TaiChiTietAsync(id, ct);
    }

    public async Task XoaAsync(int id, CancellationToken ct = default)
    {
        var san = await db.San.FindAsync([id], ct) ?? throw new KhongTimThayException("Không tìm thấy sân");
        var soDon = await db.DatSan.CountAsync(d => d.SanId == id, ct);
        if (soDon > 0) throw new XungDotException($"Sân đã có {soDon} đơn, hãy chuyển sang “Ngừng hoạt động” thay vì xóa");
        db.San.Remove(san); // ảnh bị xóa theo (CASCADE)
        await LuuAsync(ct);
        luuTru.XoaThuMucSan(id);
    }

    public async Task<IReadOnlyList<HinhAnhDto>> ThemAnhAsync(int sanId, IReadOnlyList<IFormFile> tepAnh, CancellationToken ct = default)
    {
        if (tepAnh.Count == 0) throw new LoiNghiepVuException("Vui lòng chọn ít nhất một ảnh");
        var san = await db.San.Include(s => s.HinhAnhs).FirstOrDefaultAsync(s => s.Id == sanId, ct)
            ?? throw new KhongTimThayException("Không tìm thấy sân");
        if (san.HinhAnhs.Count + tepAnh.Count > SoAnhToiDa)
            throw new LoiNghiepVuException($"Mỗi sân tối đa {SoAnhToiDa} ảnh (hiện có {san.HinhAnhs.Count})");

        await luuTru.KiemTraAsync(tepAnh, ct); // có một tệp lỗi thì không lưu tệp nào

        var daLuu = new List<string>();
        var moi = new List<HinhAnhSan>();
        try
        {
            var thuTu = san.HinhAnhs.Count == 0 ? 0 : san.HinhAnhs.Max(h => h.ThuTu) + 1;
            var chuaCoDaiDien = !san.HinhAnhs.Any(h => h.LaAnhDaiDien);
            foreach (var tep in tepAnh)
            {
                var duongDan = await luuTru.LuuAsync(sanId, tep, ct);
                daLuu.Add(duongDan);
                var anh = new HinhAnhSan
                {
                    SanId = sanId,
                    DuongDan = duongDan,
                    ThuTu = thuTu++,
                    LaAnhDaiDien = chuaCoDaiDien, // ảnh đầu tiên tự thành ảnh đại diện (S4)
                    NgayTao = dongHo.BayGio,
                };
                chuaCoDaiDien = false;
                moi.Add(anh);
                db.HinhAnhSan.Add(anh);
            }
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            foreach (var d in daLuu) luuTru.XoaTep(d);
            throw;
        }
        return moi.Select(Map).ToList();
    }

    public async Task DatAnhDaiDienAsync(int sanId, int anhId, CancellationToken ct = default)
    {
        var anhs = await db.HinhAnhSan.Where(h => h.SanId == sanId).ToListAsync(ct);
        if (anhs.All(a => a.Id != anhId)) throw new KhongTimThayException("Không tìm thấy ảnh");
        foreach (var a in anhs) a.LaAnhDaiDien = a.Id == anhId;
        await db.SaveChangesAsync(ct);
    }

    public async Task SapXepAnhAsync(int sanId, IReadOnlyList<int> anhIds, CancellationToken ct = default)
    {
        var anhs = await db.HinhAnhSan.Where(h => h.SanId == sanId).ToListAsync(ct);
        if (anhIds.Count != anhs.Count || !anhs.Select(a => a.Id).OrderBy(x => x).SequenceEqual(anhIds.OrderBy(x => x)))
            throw new LoiNghiepVuException("Danh sách ảnh không khớp với ảnh hiện có của sân");
        for (var i = 0; i < anhIds.Count; i++) anhs.First(a => a.Id == anhIds[i]).ThuTu = i;
        await db.SaveChangesAsync(ct);
    }

    public async Task XoaAnhAsync(int sanId, int anhId, CancellationToken ct = default)
    {
        var anhs = await db.HinhAnhSan.Where(h => h.SanId == sanId).OrderBy(h => h.ThuTu).ToListAsync(ct);
        var anh = anhs.FirstOrDefault(a => a.Id == anhId) ?? throw new KhongTimThayException("Không tìm thấy ảnh");
        db.HinhAnhSan.Remove(anh);
        if (anh.LaAnhDaiDien) // S4: ảnh có ThuTu nhỏ nhất còn lại thay thế
        {
            var ke = anhs.FirstOrDefault(a => a.Id != anhId);
            if (ke is not null) ke.LaAnhDaiDien = true;
        }
        await db.SaveChangesAsync(ct);
        luuTru.XoaTep(anh.DuongDan);
    }

    private async Task<SanChiTietQuanLyResponse> TaiChiTietAsync(int id, CancellationToken ct)
    {
        var san = await db.San.AsNoTracking().Include(s => s.LoaiSan).Include(s => s.HinhAnhs)
            .FirstOrDefaultAsync(s => s.Id == id, ct) ?? throw new KhongTimThayException("Không tìm thấy sân");
        var homNay = dongHo.HomNay;
        var soDonSapToi = await db.ChiTietDatSan
            .Where(c => c.SanId == id && c.ConHieuLuc == true && c.NgayDa >= homNay)
            .Select(c => c.DatSanId).Distinct().CountAsync(ct);
        return new SanChiTietQuanLyResponse(san.Id, san.TenSan, san.LoaiSanId, san.LoaiSan.TenLoai, san.GiaThue,
            san.MoTa, san.TrangThai, san.HinhAnhs.OrderBy(h => h.ThuTu).Select(Map).ToList(), soDonSapToi);
    }

    private async Task KiemTraAsync(string ten, SanRequest yeuCau, int? boQuaId, CancellationToken ct)
    {
        if (yeuCau.GiaThue % 1000 != 0) throw new LoiNghiepVuException("Giá thuê phải là bội số của 1.000 đ");
        if (!await db.LoaiSan.AnyAsync(l => l.Id == yeuCau.LoaiSanId, ct)) throw new LoiNghiepVuException("Loại sân không tồn tại");
        if (await db.San.AnyAsync(s => s.TenSan == ten && s.Id != boQuaId, ct)) throw new XungDotException("Tên sân đã tồn tại");
    }

    private async Task LuuAsync(CancellationToken ct)
    {
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException ex) when (ex.LaTrungKhoa()) { throw new XungDotException("Tên sân đã tồn tại"); }
    }

    private static HinhAnhDto Map(HinhAnhSan h) => new(h.Id, h.DuongDan, h.LaAnhDaiDien, h.ThuTu);
    private static string? Chuan(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();
}
