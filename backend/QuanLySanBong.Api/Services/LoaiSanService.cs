using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DanhMuc;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface ILoaiSanService
{
    Task<IReadOnlyList<LoaiSanResponse>> DanhSachCongKhaiAsync(CancellationToken ct = default);
    Task<IReadOnlyList<LoaiSanQuanLyResponse>> DanhSachQuanLyAsync(CancellationToken ct = default);
    Task<LoaiSanQuanLyResponse> TaoAsync(LoaiSanRequest yeuCau, CancellationToken ct = default);
    Task<LoaiSanQuanLyResponse> SuaAsync(int id, LoaiSanRequest yeuCau, CancellationToken ct = default);
    Task XoaAsync(int id, CancellationToken ct = default);
}

public class LoaiSanService(AppDbContext db) : ILoaiSanService
{
    public async Task<IReadOnlyList<LoaiSanResponse>> DanhSachCongKhaiAsync(CancellationToken ct = default)
        => await db.LoaiSan.AsNoTracking().OrderBy(l => l.SoNguoiMoiDoi).ThenBy(l => l.TenLoai)
            .Select(l => new LoaiSanResponse(l.Id, l.TenLoai, l.SoNguoiMoiDoi, l.MoTa)).ToListAsync(ct);

    public async Task<IReadOnlyList<LoaiSanQuanLyResponse>> DanhSachQuanLyAsync(CancellationToken ct = default)
        => await db.LoaiSan.AsNoTracking().OrderBy(l => l.SoNguoiMoiDoi).ThenBy(l => l.TenLoai)
            .Select(l => new LoaiSanQuanLyResponse(l.Id, l.TenLoai, l.SoNguoiMoiDoi, l.MoTa, l.Sans.Count)).ToListAsync(ct);

    public async Task<LoaiSanQuanLyResponse> TaoAsync(LoaiSanRequest yeuCau, CancellationToken ct = default)
    {
        var ten = yeuCau.TenLoai.Trim();
        await KiemTraTrungTenAsync(ten, null, ct);
        var loai = new LoaiSan { TenLoai = ten, SoNguoiMoiDoi = yeuCau.SoNguoiMoiDoi, MoTa = Chuan(yeuCau.MoTa) };
        db.LoaiSan.Add(loai);
        await LuuAsync(ct);
        return new LoaiSanQuanLyResponse(loai.Id, loai.TenLoai, loai.SoNguoiMoiDoi, loai.MoTa, 0);
    }

    public async Task<LoaiSanQuanLyResponse> SuaAsync(int id, LoaiSanRequest yeuCau, CancellationToken ct = default)
    {
        var loai = await db.LoaiSan.FindAsync([id], ct) ?? throw new KhongTimThayException("Không tìm thấy loại sân");
        var ten = yeuCau.TenLoai.Trim();
        await KiemTraTrungTenAsync(ten, id, ct);
        loai.TenLoai = ten;
        loai.SoNguoiMoiDoi = yeuCau.SoNguoiMoiDoi;
        loai.MoTa = Chuan(yeuCau.MoTa);
        await LuuAsync(ct);
        var soSan = await db.San.CountAsync(s => s.LoaiSanId == id, ct);
        return new LoaiSanQuanLyResponse(loai.Id, loai.TenLoai, loai.SoNguoiMoiDoi, loai.MoTa, soSan);
    }

    public async Task XoaAsync(int id, CancellationToken ct = default)
    {
        var loai = await db.LoaiSan.FindAsync([id], ct) ?? throw new KhongTimThayException("Không tìm thấy loại sân");
        var soSan = await db.San.CountAsync(s => s.LoaiSanId == id, ct);
        if (soSan > 0) throw new XungDotException($"Còn {soSan} sân thuộc loại này, không thể xóa");
        db.LoaiSan.Remove(loai);
        await LuuAsync(ct);
    }

    private async Task KiemTraTrungTenAsync(string ten, int? boQuaId, CancellationToken ct)
    {
        if (await db.LoaiSan.AnyAsync(l => l.TenLoai == ten && l.Id != boQuaId, ct))
            throw new XungDotException("Tên loại sân đã tồn tại");
    }

    private async Task LuuAsync(CancellationToken ct)
    {
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException ex) when (ex.LaTrungKhoa()) { throw new XungDotException("Tên loại sân đã tồn tại"); }
    }

    private static string? Chuan(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();
}
