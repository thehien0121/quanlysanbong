using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.Email.MauEmail;
using DatSanEntity = QuanLySanBong.Api.Models.Entities.DatSan;

namespace QuanLySanBong.Api.Services.DatSan;

public interface IDatSanService
{
    Task<DatSanResponse> TaoDonOnlineAsync(int nguoiDungId, TaoDatSanRequest yeuCau, CancellationToken ct = default);
    Task<DatSanResponse> TaoDonTaiQuayAsync(int nhanVienId, TaoDatTaiQuayRequest yeuCau, CancellationToken ct = default);
    Task<KetQuaPhanTrang<DatSanTomTatResponse>> DanhSachCuaToiAsync(int nguoiDungId, LocDonCuaToiRequest loc, CancellationToken ct = default);
    Task<DatSanResponse> ChiTietCuaToiAsync(int nguoiDungId, int id, CancellationToken ct = default);
    Task<DatSanResponse> HuyCuaToiAsync(int nguoiDungId, int id, string lyDo, CancellationToken ct = default);
}

public class DatSanService(AppDbContext db, IDongHo dongHo, ICauHinhService cauHinh, DatSanChung chung) : IDatSanService
{
    public const int ToiDaKhung = 6;

    private sealed record DuLieuDat(San San, List<KhungGio> Khungs, DateOnly Ngay, List<int> Ids);

    /// <summary>Kiểm tra chung cho đặt online và tại quầy: BR15, sân hoạt động, khung bật, BR03, BR02.</summary>
    private async Task<DuLieuDat> KiemTraTruocAsync(int? sanId, DateOnly? ngayDa, List<int>? khungGioIds, CancellationToken ct)
    {
        var danhSach = khungGioIds ?? [];
        if (danhSach.Count == 0) throw new LoiNghiepVuException("Vui lòng chọn ít nhất một khung giờ");
        var ids = danhSach.Distinct().ToList();
        if (ids.Count != danhSach.Count) throw new LoiNghiepVuException("Danh sách khung giờ bị trùng nhau");
        if (ids.Count > ToiDaKhung) throw new LoiNghiepVuException($"Mỗi đơn chỉ đặt tối đa {ToiDaKhung} khung giờ");

        var san = await db.San.AsNoTracking().FirstOrDefaultAsync(s => s.Id == sanId, ct)
            ?? throw new LoiNghiepVuException("Sân không tồn tại");
        if (san.TrangThai != TrangThaiSan.HoatDong) throw new LoiNghiepVuException($"{san.TenSan} hiện không nhận đặt");

        var khungs = await db.KhungGio.AsNoTracking().Where(k => ids.Contains(k.Id)).ToListAsync(ct);
        if (khungs.Count != ids.Count) throw new LoiNghiepVuException("Có khung giờ không tồn tại");
        var tat = khungs.FirstOrDefault(k => !k.KichHoat);
        if (tat is not null) throw new LoiNghiepVuException($"Khung giờ {tat.GioBatDau:HH\\:mm} hiện không nhận đặt");

        var ngay = ngayDa!.Value;
        var soNgayToiDa = await cauHinh.LaySoNguyenAsync(KhoaCauHinh.SoNgayDatTruocToiDa, ct);
        if (ngay > dongHo.HomNay.AddDays(soNgayToiDa)) throw new LoiNghiepVuException($"Chỉ được đặt trước tối đa {soNgayToiDa} ngày");
        var bayGio = dongHo.BayGio;
        var daQua = khungs.Where(k => ngay.ToDateTime(k.GioBatDau) <= bayGio).OrderBy(k => k.GioBatDau).ToList();
        if (daQua.Count > 0) throw new LoiNghiepVuException($"Khung {DatSanChung.Gio(daQua)} đã qua giờ bắt đầu, không thể đặt");
        return new DuLieuDat(san, khungs, ngay, ids);
    }

    /// <summary>
    /// Lõi tạo đơn: kiểm tra trùng trong transaction, ghi, gán mã đơn. Chỉ mục unique là chốt chặn cuối (lỗi 1062 → 409).
    /// Nếu khachMoi != null thì khách được tạo cùng transaction (hủy nếu đơn thất bại).
    /// </summary>
    private async Task<DatSanEntity> TaoDonAsync(int? khachHangId, KhachHang? khachMoi, DuLieuDat dl, NguonDat nguon,
        TrangThaiDatSan trangThai, decimal tienCoc, int? nguoiXacNhanId, string? ghiChu, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        try
        {
            var trung = await chung.KhungBiTrungAsync(dl.San.Id, dl.Ngay, dl.Ids, ct);
            if (trung.Count > 0) throw new XungDotException(DatSanChung.ThongBaoTrung(trung));

            if (khachMoi is not null) db.KhachHang.Add(khachMoi);
            var bayGio = dongHo.BayGio;
            var don = new DatSanEntity
            {
                MaDon = "T" + Guid.NewGuid().ToString("N")[..15],
                SanId = dl.San.Id, NgayDa = dl.Ngay,
                TongTien = dl.San.GiaThue * dl.Khungs.Count, TienCoc = tienCoc, TrangThai = trangThai, NguonDat = nguon,
                GhiChu = string.IsNullOrWhiteSpace(ghiChu) ? null : ghiChu.Trim(),
                NguoiXacNhanId = nguoiXacNhanId, ThoiGianXacNhan = nguoiXacNhanId is null ? null : bayGio,
                ChiTiets = dl.Khungs.Select(k => new ChiTietDatSan
                {
                    KhungGioId = k.Id, SanId = dl.San.Id, NgayDa = dl.Ngay, DonGia = dl.San.GiaThue, ConHieuLuc = true,
                }).ToList(),
            };
            if (khachMoi is not null) don.KhachHang = khachMoi;
            else don.KhachHangId = khachHangId!.Value;
            db.DatSan.Add(don);
            await db.SaveChangesAsync(ct);
            don.MaDon = DatSanChung.TaoMaDon(don);
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
            return don;
        }
        catch (DbUpdateException ex) when (ex.LaTrungKhoa())
        {
            await tx.RollbackAsync(ct);
            db.ChangeTracker.Clear();
            var trung = await chung.KhungBiTrungAsync(dl.San.Id, dl.Ngay, dl.Ids, ct);
            throw new XungDotException(trung.Count > 0 ? DatSanChung.ThongBaoTrung(trung)
                : khachMoi is not null ? "Số điện thoại này vừa được đăng ký, vui lòng thử lại" : "Khung giờ vừa có người đặt, vui lòng chọn lại");
        }
    }

    // ===================== Đặt online (khách) =====================
    public async Task<DatSanResponse> TaoDonOnlineAsync(int nguoiDungId, TaoDatSanRequest yc, CancellationToken ct = default)
    {
        var khach = await db.KhachHang.AsNoTracking().FirstOrDefaultAsync(k => k.NguoiDungId == nguoiDungId, ct)
            ?? throw new LoiNghiepVuException("Không tìm thấy hồ sơ khách hàng của tài khoản này");
        var dl = await KiemTraTruocAsync(yc.SanId, yc.NgayDa, yc.KhungGioIds, ct);

        // BR13 chỉ áp dụng cho đặt online
        var toiDaCho = await cauHinh.LaySoNguyenAsync(KhoaCauHinh.SoDonChoToiDa, ct);
        var dangCho = await db.DatSan.CountAsync(d => d.KhachHangId == khach.Id && d.TrangThai == TrangThaiDatSan.ChoXacNhan, ct);
        if (dangCho >= toiDaCho)
            throw new LoiNghiepVuException($"Bạn đang có {dangCho} đơn chờ xác nhận, vui lòng đợi nhân viên xử lý (tối đa {toiDaCho} đơn)");

        var don = await TaoDonAsync(khach.Id, null, dl, NguonDat.Online, TrangThaiDatSan.ChoXacNhan, 0, null, yc.GhiChu, ct);
        var kq = await chung.TaiPhanHoiAsync(don.Id, ct: ct);
        await chung.GuiMailDaNhanAsync(kq, ct);
        return kq;
    }

    // ===================== Đặt tại quầy (nhân viên) =====================
    public async Task<DatSanResponse> TaoDonTaiQuayAsync(int nhanVienId, TaoDatTaiQuayRequest yc, CancellationToken ct = default)
    {
        var dl = await KiemTraTruocAsync(yc.SanId, yc.NgayDa, yc.KhungGioIds, ct);
        var tong = dl.San.GiaThue * dl.Khungs.Count;
        if (yc.TienCoc > tong) throw new LoiNghiepVuException("Tiền cọc không được lớn hơn tổng tiền");
        if (yc.TienCoc % 1000 != 0) throw new LoiNghiepVuException("Tiền cọc phải là bội số của 1.000 đ");

        // X3: tìm khách theo SĐT; có thì dùng bản ghi cũ (giữ nguyên họ tên), chưa có thì tạo mới
        var sdt = yc.SoDienThoai.Trim();
        var hoTen = yc.HoTen.Trim();
        var khach = await db.KhachHang.AsNoTracking().FirstOrDefaultAsync(k => k.SoDienThoai == sdt, ct);
        var khachMoi = khach is null
            ? new KhachHang { HoTen = hoTen, SoDienThoai = sdt, Email = string.IsNullOrWhiteSpace(yc.Email) ? null : yc.Email.Trim() }
            : null;
        var tenKhac = khach is not null && !string.Equals(khach.HoTen.Trim(), hoTen, StringComparison.OrdinalIgnoreCase);

        var don = await TaoDonAsync(khach?.Id, khachMoi, dl, NguonDat.TaiQuay, TrangThaiDatSan.DaXacNhan, yc.TienCoc, nhanVienId, yc.GhiChu, ct);
        var kq = await chung.TaiPhanHoiAsync(don.Id, tenKhac, ct);
        chung.GuiMail(kq, MauDonDat.TieuDeDaXacNhan, t => MauDonDat.DaXacNhan(t, kq.TienCoc));
        return kq;
    }

    // ===================== Đơn của tôi =====================
    public async Task<KetQuaPhanTrang<DatSanTomTatResponse>> DanhSachCuaToiAsync(int nguoiDungId, LocDonCuaToiRequest loc, CancellationToken ct = default)
    {
        var q = db.DatSan.AsNoTracking().Where(d => d.KhachHang.NguoiDungId == nguoiDungId);
        if (loc.TrangThai is { Count: > 0 }) q = q.Where(d => loc.TrangThai.Contains(d.TrangThai));
        var tong = await q.CountAsync(ct);
        var ds = await q.OrderByDescending(d => d.NgayTao).ThenByDescending(d => d.Id)
            .Skip((loc.Trang - 1) * loc.KichThuoc).Take(loc.KichThuoc)
            .Select(d => new
            {
                d.Id, d.MaDon, d.San.TenSan, d.NgayDa, d.TongTien, d.TrangThai, d.NgayTao,
                Khung = d.ChiTiets.OrderBy(c => c.KhungGio.GioBatDau).Select(c => new { c.KhungGio.GioBatDau, c.KhungGio.GioKetThuc }).ToList(),
            }).ToListAsync(ct);
        var duLieu = ds.Select(d => new DatSanTomTatResponse(d.Id, d.MaDon, d.TenSan, d.NgayDa,
            d.Khung.Select(k => $"{k.GioBatDau:HH\\:mm}–{k.GioKetThuc:HH\\:mm}").ToList(), d.TongTien, d.TrangThai, d.NgayTao)).ToList();
        return new KetQuaPhanTrang<DatSanTomTatResponse>(duLieu, tong, loc.Trang, loc.KichThuoc);
    }

    public async Task<DatSanResponse> ChiTietCuaToiAsync(int nguoiDungId, int id, CancellationToken ct = default)
    {
        // Đơn của người khác → 404 (không tiết lộ đơn có tồn tại)
        var coQuyen = await db.DatSan.AnyAsync(d => d.Id == id && d.KhachHang.NguoiDungId == nguoiDungId, ct);
        if (!coQuyen) throw new KhongTimThayException("Không tìm thấy đơn đặt sân");
        return await chung.TaiPhanHoiAsync(id, ct: ct);
    }

    public async Task<DatSanResponse> HuyCuaToiAsync(int nguoiDungId, int id, string lyDo, CancellationToken ct = default)
    {
        var don = await db.DatSan.AsNoTracking().Include(d => d.ChiTiets).ThenInclude(c => c.KhungGio)
            .FirstOrDefaultAsync(d => d.Id == id && d.KhachHang.NguoiDungId == nguoiDungId, ct)
            ?? throw new KhongTimThayException("Không tìm thấy đơn đặt sân");

        var soDienThoai = await cauHinh.LayChuoiAsync(KhoaCauHinh.SoDienThoai, ct);
        if (!QuyTacDatSan.CoTheChuyen(don.TrangThai, TrangThaiDatSan.DaHuy))
            throw new LoiNghiepVuException($"Không thể hủy đơn ở trạng thái hiện tại. Vui lòng liên hệ {soDienThoai} để được hỗ trợ");

        var soGio = await cauHinh.LaySoNguyenAsync(KhoaCauHinh.SoGioDuocHuy, ct);
        var batDau = QuyTacDatSan.BatDauSomNhat(don.NgayDa, don.ChiTiets.Select(c => c.KhungGio.GioBatDau));
        var bayGio = dongHo.BayGio;
        if (!QuyTacDatSan.KhachCoTheHuy(don.TrangThai, batDau, bayGio, soGio))
            throw new LoiNghiepVuException($"Đã quá hạn hủy (phải hủy trước giờ đá {soGio} giờ). Vui lòng liên hệ {soDienThoai} để được hỗ trợ");

        await chung.HuyCoDieuKienAsync(don.Id, don.TrangThai, nguoiDungId, lyDo.Trim(), bayGio, ct);

        var kq = await chung.TaiPhanHoiAsync(don.Id, ct: ct);
        chung.GuiMail(kq, MauDonDat.TieuDeDaHuy, t => MauDonDat.DaHuy(t, lyDo.Trim(), kq.NguoiHuy ?? "Khách hàng"));
        return kq;
    }
}
