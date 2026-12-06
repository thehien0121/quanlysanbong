using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DanhMuc;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface IKhungGioService
{
    Task<IReadOnlyList<KhungGioResponse>> DanhSachCongKhaiAsync(CancellationToken ct = default);
    Task<IReadOnlyList<KhungGioQuanLyResponse>> DanhSachQuanLyAsync(CancellationToken ct = default);
    Task<KhungGioQuanLyResponse> TaoAsync(KhungGioRequest yeuCau, CancellationToken ct = default);
    Task<KhungGioQuanLyResponse> SuaAsync(int id, KhungGioRequest yeuCau, CancellationToken ct = default);
    Task XoaAsync(int id, CancellationToken ct = default);
}

public class KhungGioService(AppDbContext db, ICauHinhService cauHinh, IDongHo dongHo) : IKhungGioService
{
    public async Task<IReadOnlyList<KhungGioResponse>> DanhSachCongKhaiAsync(CancellationToken ct = default)
        => await db.KhungGio.AsNoTracking().Where(k => k.KichHoat).OrderBy(k => k.GioBatDau)
            .Select(k => new KhungGioResponse(k.Id, k.GioBatDau, k.GioKetThuc)).ToListAsync(ct);

    public async Task<IReadOnlyList<KhungGioQuanLyResponse>> DanhSachQuanLyAsync(CancellationToken ct = default)
    {
        var homNay = dongHo.HomNay;
        return await db.KhungGio.AsNoTracking().OrderBy(k => k.GioBatDau)
            .Select(k => new KhungGioQuanLyResponse(k.Id, k.GioBatDau, k.GioKetThuc, k.KichHoat,
                db.ChiTietDatSan.Count(c => c.KhungGioId == k.Id),
                db.ChiTietDatSan.Count(c => c.KhungGioId == k.Id && c.ConHieuLuc == true && c.NgayDa >= homNay)))
            .ToListAsync(ct);
    }

    public async Task<KhungGioQuanLyResponse> TaoAsync(KhungGioRequest yeuCau, CancellationToken ct = default)
    {
        var bat = yeuCau.GioBatDau!.Value;
        var ket = await KiemTraHopLeAsync(bat, null, ct);
        var khung = new KhungGio { GioBatDau = bat, GioKetThuc = ket, KichHoat = yeuCau.KichHoat };
        db.KhungGio.Add(khung);
        await LuuAsync(ct);
        return new KhungGioQuanLyResponse(khung.Id, bat, ket, khung.KichHoat, 0, 0);
    }

    public async Task<KhungGioQuanLyResponse> SuaAsync(int id, KhungGioRequest yeuCau, CancellationToken ct = default)
    {
        var khung = await db.KhungGio.FindAsync([id], ct) ?? throw new KhongTimThayException("Không tìm thấy khung giờ");
        var bat = yeuCau.GioBatDau!.Value;
        var soDon = await db.ChiTietDatSan.CountAsync(c => c.KhungGioId == id, ct);

        if (bat != khung.GioBatDau)
        {
            // DM2: khung đã có đơn thì không đổi giờ (làm sai lịch sử), chỉ bật/tắt
            if (soDon > 0) throw new XungDotException($"Khung giờ đã có {soDon} đơn, không thể đổi giờ. Hãy tắt khung này và tạo khung mới");
            khung.GioKetThuc = await KiemTraHopLeAsync(bat, id, ct);
            khung.GioBatDau = bat;
        }
        khung.KichHoat = yeuCau.KichHoat;
        await LuuAsync(ct);

        var sapToi = await db.ChiTietDatSan.CountAsync(
            c => c.KhungGioId == id && c.ConHieuLuc == true && c.NgayDa >= dongHo.HomNay, ct);
        return new KhungGioQuanLyResponse(khung.Id, khung.GioBatDau, khung.GioKetThuc, khung.KichHoat, soDon, sapToi);
    }

    public async Task XoaAsync(int id, CancellationToken ct = default)
    {
        var khung = await db.KhungGio.FindAsync([id], ct) ?? throw new KhongTimThayException("Không tìm thấy khung giờ");
        var soDon = await db.ChiTietDatSan.CountAsync(c => c.KhungGioId == id, ct);
        if (soDon > 0) throw new XungDotException($"Khung đã có {soDon} đơn, hãy tắt thay vì xóa");
        db.KhungGio.Remove(khung);
        await LuuAsync(ct);
    }

    /// <summary>BR01: 90 phút, bội số 5 phút, trong giờ mở cửa, không chồng lấn. Trả về giờ kết thúc.</summary>
    private async Task<TimeOnly> KiemTraHopLeAsync(TimeOnly bat, int? boQuaId, CancellationToken ct)
    {
        if (bat.Minute % 5 != 0) throw new LoiNghiepVuException("Giờ bắt đầu phải là bội số của 5 phút (VD 17:30)");

        var ket = bat.AddMinutes(KhungGio.SoPhut);
        if (ket <= bat) throw new LoiNghiepVuException("Khung giờ không được kéo dài qua nửa đêm");

        var mo = await cauHinh.LayGioAsync(KhoaCauHinh.GioMoCua, ct);
        var dong = await cauHinh.LayGioAsync(KhoaCauHinh.GioDongCua, ct);
        if (bat < mo || ket > dong)
            throw new LoiNghiepVuException($"Khung {bat:HH\\:mm}–{ket:HH\\:mm} nằm ngoài giờ mở cửa ({mo:HH\\:mm}–{dong:HH\\:mm})");

        var khungChong = await db.KhungGio.AsNoTracking()
            .Where(k => k.Id != boQuaId && k.GioBatDau < ket && bat < k.GioKetThuc).FirstOrDefaultAsync(ct);
        if (khungChong is not null)
            throw new LoiNghiepVuException($"Khung giờ bị chồng lấn với khung {khungChong.GioBatDau:HH\\:mm}–{khungChong.GioKetThuc:HH\\:mm}");
        return ket;
    }

    private async Task LuuAsync(CancellationToken ct)
    {
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException ex) when (ex.LaTrungKhoa()) { throw new XungDotException("Khung giờ này đã tồn tại"); }
    }
}
