using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.Email;
using QuanLySanBong.Api.Services.Email.MauEmail;
using DatSanEntity = QuanLySanBong.Api.Models.Entities.DatSan;

namespace QuanLySanBong.Api.Services.DatSan;

/// <summary>Các hàm dùng chung cho khách, nhân viên và tác vụ nền: dựng response, hủy có điều kiện, gửi email.</summary>
public class DatSanChung(AppDbContext db, IDongHo dongHo, ICauHinhService cauHinh, IHangDoiEmail hangDoi,
    IConfiguration config, ILogger<DatSanChung> log)
{
    public static string Gio(IEnumerable<KhungGio> ks) => string.Join(", ", ks.Select(k => k.GioBatDau.ToString("HH\\:mm")));

    public static string TaoMaDon(DatSanEntity d) => $"DS{d.NgayTao:yyMMdd}{d.Id:D4}";

    public static string ThongBaoTrung(List<KhungGio> trung) =>
        $"{(trung.Count > 1 ? "Các khung" : "Khung")} {Gio(trung)} vừa có người đặt";

    public async Task<List<KhungGio>> KhungBiTrungAsync(int sanId, DateOnly ngay, List<int> khungGioIds, CancellationToken ct) =>
        await db.ChiTietDatSan.AsNoTracking()
            .Where(c => c.SanId == sanId && c.NgayDa == ngay && c.ConHieuLuc == true && khungGioIds.Contains(c.KhungGioId))
            .Select(c => c.KhungGio).OrderBy(k => k.GioBatDau).ToListAsync(ct);

    /// <summary>Tải đơn đầy đủ và dựng DatSanResponse (kèm coTheHuy cho khách và thaoTacHopLe cho nhân viên).</summary>
    public async Task<DatSanResponse> TaiPhanHoiAsync(int id, bool tenKhacVoiHoSo = false, CancellationToken ct = default)
    {
        var d = await db.DatSan.AsNoTracking().AsSplitQuery()
            .Include(x => x.KhachHang).Include(x => x.San).ThenInclude(s => s.LoaiSan)
            .Include(x => x.ChiTiets).ThenInclude(c => c.KhungGio).Include(x => x.HoaDon)
            .FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new KhongTimThayException("Không tìm thấy đơn đặt sân");

        var idNguoi = new[] { d.NguoiTaoId, d.NguoiXacNhanId, d.NguoiHuyId }.Where(x => x != null).Select(x => x!.Value).Distinct().ToList();
        var ten = await db.Users.AsNoTracking().Where(u => idNguoi.Contains(u.Id)).ToDictionaryAsync(u => u.Id, u => u.HoTen, ct);
        string? Ten(int? i) => i is not null && ten.TryGetValue(i.Value, out var t) ? t : null;

        var soDt = await cauHinh.LayChuoiAsync(KhoaCauHinh.SoDienThoai, ct);
        var soGio = await cauHinh.LaySoNguyenAsync(KhoaCauHinh.SoGioDuocHuy, ct);
        var chiTiet = d.ChiTiets.OrderBy(c => c.KhungGio.GioBatDau)
            .Select(c => new KhungGioTrongDon(c.KhungGioId, c.KhungGio.GioBatDau, c.KhungGio.GioKetThuc, c.DonGia)).ToList();
        var batDau = QuyTacDatSan.BatDauSomNhat(d.NgayDa, chiTiet.Select(c => c.GioBatDau));
        var ketThuc = QuyTacDatSan.KetThucMuonNhat(d.NgayDa, chiTiet.Select(c => c.GioKetThuc));
        var bayGio = dongHo.BayGio;
        var hd = d.HoaDon is null ? null
            : new HoaDonTrongDon(d.HoaDon.Id, d.HoaDon.MaHoaDon, d.HoaDon.TongTien, d.HoaDon.TienCoc, d.HoaDon.SoTienThanhToan,
                d.HoaDon.HinhThucThanhToan, d.HoaDon.NgayLap);

        return new DatSanResponse(d.Id, d.MaDon,
            new KhachTrongDon(d.KhachHang.Id, d.KhachHang.HoTen, d.KhachHang.SoDienThoai, d.KhachHang.Email, d.KhachHang.NguoiDungId != null),
            new SanTrongDon(d.San.Id, d.San.TenSan, d.San.LoaiSan.TenLoai, soDt), d.NgayDa, chiTiet, d.TongTien, d.TienCoc,
            d.TrangThai, d.NguonDat, d.GhiChu, d.NgayTao, Ten(d.NguoiTaoId),
            d.ThoiGianXacNhan, Ten(d.NguoiXacNhanId), d.ThoiGianNhanSan,
            d.ThoiGianHuy, d.ThoiGianHuy is null ? null : Ten(d.NguoiHuyId) ?? "Hệ thống", d.LyDoHuy,
            QuyTacDatSan.KhachCoTheHuy(d.TrangThai, batDau, bayGio, soGio), QuyTacDatSan.HanHuy(batDau, soGio),
            d.TrangThai == TrangThaiDatSan.ChoXacNhan ? batDau : null, hd,
            QuyTacDatSan.ThaoTacHopLe(d.TrangThai, batDau, ketThuc, bayGio, d.HoaDon != null), tenKhacVoiHoSo);
    }

    /// <summary>Hủy có điều kiện: chỉ thành công nếu trạng thái chưa đổi kể từ lúc đọc (chống hai thao tác ghi đè nhau).</summary>
    public async Task HuyCoDieuKienAsync(int donId, TrangThaiDatSan trangThaiDaDoc, int? nguoiHuyId, string lyDo, DateTime bayGio, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var soDong = await db.DatSan.Where(d => d.Id == donId && d.TrangThai == trangThaiDaDoc)
            .ExecuteUpdateAsync(s => s
                .SetProperty(d => d.TrangThai, TrangThaiDatSan.DaHuy)
                .SetProperty(d => d.NguoiHuyId, nguoiHuyId)
                .SetProperty(d => d.ThoiGianHuy, bayGio)
                .SetProperty(d => d.LyDoHuy, lyDo)
                .SetProperty(d => d.NgayCapNhat, bayGio)
                .SetProperty(d => d.NguoiCapNhatId, nguoiHuyId), ct);
        if (soDong != 1) throw new XungDotException("Đơn vừa được cập nhật, vui lòng tải lại");
        await db.ChiTietDatSan.Where(c => c.DatSanId == donId)
            .ExecuteUpdateAsync(s => s.SetProperty(c => c.ConHieuLuc, (bool?)null), ct);
        await tx.CommitAsync(ct);
    }

    // ---------- Email ----------
    public ThongTinDonEmail ThongTinEmail(DatSanResponse d) =>
        new(d.KhachHang.HoTen, d.MaDon, d.San.TenSan, d.NgayDa,
            d.ChiTiet.Select(c => $"{c.GioBatDau:HH\\:mm}–{c.GioKetThuc:HH\\:mm}").ToList(), d.TongTien,
            $"{(config["FrontendUrl"] ?? "http://localhost:5173").TrimEnd('/')}/tai-khoan/don-dat/{d.Id}");

    /// <summary>Đưa thư vào hàng đợi; lỗi chỉ ghi log, không làm hỏng thao tác chính.</summary>
    public void GuiMail(DatSanResponse d, string tieuDe, Func<ThongTinDonEmail, string> tao)
    {
        if (string.IsNullOrWhiteSpace(d.KhachHang.Email)) return;
        try { hangDoi.Them(d.KhachHang.Email, tieuDe, tao(ThongTinEmail(d))); }
        catch (Exception ex) { log.LogWarning(ex, "Không đưa được email '{TieuDe}' của {MaDon} vào hàng đợi", tieuDe, d.MaDon); }
    }

    public async Task GuiMailDaNhanAsync(DatSanResponse d, CancellationToken ct)
    {
        var nganHang = await cauHinh.LayChuoiAsync(KhoaCauHinh.NganHang, ct);
        var soTk = await cauHinh.LayChuoiAsync(KhoaCauHinh.SoTaiKhoan, ct);
        var chuTk = await cauHinh.LayChuoiAsync(KhoaCauHinh.ChuTaiKhoan, ct);
        GuiMail(d, MauDonDat.TieuDeDaNhan, t => MauDonDat.DaNhan(t, d.HanXacNhan ?? d.NgayTao, nganHang, soTk, chuTk));
    }
}
