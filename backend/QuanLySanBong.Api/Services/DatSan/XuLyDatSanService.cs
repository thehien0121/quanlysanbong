using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.DatSan;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.Email.MauEmail;

namespace QuanLySanBong.Api.Services.DatSan;

public interface IXuLyDatSanService
{
    Task<DatSanResponse> XacNhanAsync(int nhanVienId, int id, decimal tienCoc, CancellationToken ct = default);
    Task<DatSanResponse> TuChoiAsync(int nhanVienId, int id, string lyDo, CancellationToken ct = default);
    Task<DatSanResponse> NhanSanAsync(int nhanVienId, int id, CancellationToken ct = default);
    Task<DatSanResponse> KhongDenAsync(int nhanVienId, int id, CancellationToken ct = default);
    Task<DatSanResponse> HuyAsync(int nhanVienId, int id, string lyDo, CancellationToken ct = default);
}

/// <summary>Thao tác của nhân viên trên đơn: tải đơn → kiểm tra quy tắc → cập nhật có điều kiện → email.</summary>
public class XuLyDatSanService(AppDbContext db, IDongHo dongHo, DatSanChung chung) : IXuLyDatSanService
{
    private sealed record DonDaDoc(int Id, TrangThaiDatSan TrangThai, decimal TongTien, DateTime BatDau, DateTime KetThuc);

    private async Task<DonDaDoc> TaiAsync(int id, CancellationToken ct)
    {
        var d = await db.DatSan.AsNoTracking().Include(x => x.ChiTiets).ThenInclude(c => c.KhungGio)
            .FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new KhongTimThayException("Không tìm thấy đơn đặt sân");
        return new DonDaDoc(d.Id, d.TrangThai, d.TongTien,
            QuyTacDatSan.BatDauSomNhat(d.NgayDa, d.ChiTiets.Select(c => c.KhungGio.GioBatDau)),
            QuyTacDatSan.KetThucMuonNhat(d.NgayDa, d.ChiTiets.Select(c => c.KhungGio.GioKetThuc)));
    }

    private static string Ten(TrangThaiDatSan t) => t switch
    {
        TrangThaiDatSan.ChoXacNhan => "Chờ xác nhận",
        TrangThaiDatSan.DaXacNhan => "Đã xác nhận",
        TrangThaiDatSan.DaNhanSan => "Đã nhận sân",
        TrangThaiDatSan.HoanThanh => "Hoàn thành",
        TrangThaiDatSan.DaHuy => "Đã hủy",
        _ => "Không đến",
    };

    private static void KiemTraChuyen(DonDaDoc d, TrangThaiDatSan den)
    {
        if (!QuyTacDatSan.CoTheChuyen(d.TrangThai, den))
            throw new LoiNghiepVuException($"Không thể thực hiện thao tác này với đơn ở trạng thái “{Ten(d.TrangThai)}”");
    }

    private static void KiemTraDaCapNhat(int soDong)
    {
        if (soDong != 1) throw new XungDotException("Đơn vừa được cập nhật, vui lòng tải lại");
    }

    public async Task<DatSanResponse> XacNhanAsync(int nhanVienId, int id, decimal tienCoc, CancellationToken ct = default)
    {
        var d = await TaiAsync(id, ct);
        KiemTraChuyen(d, TrangThaiDatSan.DaXacNhan);
        var bayGio = dongHo.BayGio;
        if (!QuyTacDatSan.CoTheXacNhan(d.TrangThai, d.BatDau, bayGio))
            throw new LoiNghiepVuException("Đã quá giờ bắt đầu, không thể xác nhận. Hãy từ chối hoặc hủy đơn");
        if (tienCoc < 0 || tienCoc > d.TongTien) throw new LoiNghiepVuException("Tiền cọc phải từ 0 đến tổng tiền của đơn");
        if (tienCoc % 1000 != 0) throw new LoiNghiepVuException("Tiền cọc phải là bội số của 1.000 đ");

        var n = await db.DatSan.Where(x => x.Id == id && x.TrangThai == d.TrangThai).ExecuteUpdateAsync(s => s
            .SetProperty(x => x.TrangThai, TrangThaiDatSan.DaXacNhan)
            .SetProperty(x => x.TienCoc, tienCoc)
            .SetProperty(x => x.NguoiXacNhanId, nhanVienId)
            .SetProperty(x => x.ThoiGianXacNhan, bayGio)
            .SetProperty(x => x.NgayCapNhat, bayGio)
            .SetProperty(x => x.NguoiCapNhatId, nhanVienId), ct);
        KiemTraDaCapNhat(n);

        var kq = await chung.TaiPhanHoiAsync(id, ct: ct);
        chung.GuiMail(kq, MauDonDat.TieuDeDaXacNhan, t => MauDonDat.DaXacNhan(t, kq.TienCoc));
        return kq;
    }

    public async Task<DatSanResponse> TuChoiAsync(int nhanVienId, int id, string lyDo, CancellationToken ct = default)
    {
        var d = await TaiAsync(id, ct);
        if (d.TrangThai != TrangThaiDatSan.ChoXacNhan) throw new LoiNghiepVuException("Chỉ từ chối được đơn đang chờ xác nhận");
        await chung.HuyCoDieuKienAsync(id, d.TrangThai, nhanVienId, lyDo.Trim(), dongHo.BayGio, ct);
        var kq = await chung.TaiPhanHoiAsync(id, ct: ct);
        chung.GuiMail(kq, MauDonDat.TieuDeBiTuChoi, t => MauDonDat.BiTuChoi(t, lyDo.Trim()));
        return kq;
    }

    public async Task<DatSanResponse> NhanSanAsync(int nhanVienId, int id, CancellationToken ct = default)
    {
        var d = await TaiAsync(id, ct);
        KiemTraChuyen(d, TrangThaiDatSan.DaNhanSan);
        var bayGio = dongHo.BayGio;
        if (bayGio < d.BatDau.AddMinutes(-QuyTacDatSan.SoPhutNhanSanSom))
            throw new LoiNghiepVuException($"Chưa tới giờ nhận sân (nhận sân từ {d.BatDau.AddMinutes(-QuyTacDatSan.SoPhutNhanSanSom):HH:mm dd/MM/yyyy})");
        if (bayGio >= d.KetThuc) throw new LoiNghiepVuException("Đã quá giờ của đơn, không thể nhận sân");

        var n = await db.DatSan.Where(x => x.Id == id && x.TrangThai == d.TrangThai).ExecuteUpdateAsync(s => s
            .SetProperty(x => x.TrangThai, TrangThaiDatSan.DaNhanSan)
            .SetProperty(x => x.ThoiGianNhanSan, bayGio)
            .SetProperty(x => x.NgayCapNhat, bayGio)
            .SetProperty(x => x.NguoiCapNhatId, nhanVienId), ct);
        KiemTraDaCapNhat(n);
        return await chung.TaiPhanHoiAsync(id, ct: ct); // X5: không gửi mail
    }

    public async Task<DatSanResponse> KhongDenAsync(int nhanVienId, int id, CancellationToken ct = default)
    {
        var d = await TaiAsync(id, ct);
        KiemTraChuyen(d, TrangThaiDatSan.KhongDen);
        var bayGio = dongHo.BayGio;
        if (bayGio < d.BatDau) throw new LoiNghiepVuException("Chưa tới giờ bắt đầu, chưa thể ghi nhận không đến");

        // Khung vẫn bị chiếm (ConHieuLuc giữ nguyên) vì giờ đã bắt đầu
        var n = await db.DatSan.Where(x => x.Id == id && x.TrangThai == d.TrangThai).ExecuteUpdateAsync(s => s
            .SetProperty(x => x.TrangThai, TrangThaiDatSan.KhongDen)
            .SetProperty(x => x.NgayCapNhat, bayGio)
            .SetProperty(x => x.NguoiCapNhatId, nhanVienId), ct);
        KiemTraDaCapNhat(n);
        return await chung.TaiPhanHoiAsync(id, ct: ct);
    }

    public async Task<DatSanResponse> HuyAsync(int nhanVienId, int id, string lyDo, CancellationToken ct = default)
    {
        var d = await TaiAsync(id, ct);
        KiemTraChuyen(d, TrangThaiDatSan.DaHuy); // X2: không bị giới hạn bởi SoGioDuocHuy
        await chung.HuyCoDieuKienAsync(id, d.TrangThai, nhanVienId, lyDo.Trim(), dongHo.BayGio, ct);
        var kq = await chung.TaiPhanHoiAsync(id, ct: ct);
        chung.GuiMail(kq, MauDonDat.TieuDeBiHuyBoiSan, t => MauDonDat.BiHuyBoiSan(t, lyDo.Trim()));
        return kq;
    }
}
