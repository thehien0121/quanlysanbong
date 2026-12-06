using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.San;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface ISanCongKhaiService
{
    Task<IReadOnlyList<SanCongKhaiResponse>> DanhSachAsync(int? loaiSanId, CancellationToken ct = default);
    Task<SanChiTietCongKhaiResponse> ChiTietAsync(int id, CancellationToken ct = default);
}

/// <summary>Sân hiển thị cho khách: chỉ sân Hoạt động và Bảo trì (L4: Ngừng hoạt động bị ẩn).</summary>
public class SanCongKhaiService(AppDbContext db) : ISanCongKhaiService
{
    public async Task<IReadOnlyList<SanCongKhaiResponse>> DanhSachAsync(int? loaiSanId, CancellationToken ct = default)
    {
        var q = db.San.AsNoTracking().Where(s => s.TrangThai != TrangThaiSan.NgungHoatDong);
        if (loaiSanId is not null) q = q.Where(s => s.LoaiSanId == loaiSanId);
        return await q.OrderBy(s => s.TenSan).Select(s => new SanCongKhaiResponse(
            s.Id, s.TenSan, new LoaiSanTomTat(s.LoaiSan.Id, s.LoaiSan.TenLoai, s.LoaiSan.SoNguoiMoiDoi), s.GiaThue, s.TrangThai,
            s.HinhAnhs.OrderByDescending(h => h.LaAnhDaiDien).ThenBy(h => h.ThuTu).Select(h => h.DuongDan).FirstOrDefault()))
            .ToListAsync(ct);
    }

    public async Task<SanChiTietCongKhaiResponse> ChiTietAsync(int id, CancellationToken ct = default)
    {
        var san = await db.San.AsNoTracking().Include(s => s.LoaiSan).Include(s => s.HinhAnhs)
            .FirstOrDefaultAsync(s => s.Id == id && s.TrangThai != TrangThaiSan.NgungHoatDong, ct)
            ?? throw new KhongTimThayException("Không tìm thấy sân");
        return new SanChiTietCongKhaiResponse(san.Id, san.TenSan,
            new LoaiSanTomTat(san.LoaiSan.Id, san.LoaiSan.TenLoai, san.LoaiSan.SoNguoiMoiDoi), san.GiaThue, san.TrangThai, san.MoTa,
            san.HinhAnhs.OrderBy(h => h.ThuTu).Select(h => new AnhCongKhai(h.DuongDan, h.LaAnhDaiDien)).ToList());
    }
}
