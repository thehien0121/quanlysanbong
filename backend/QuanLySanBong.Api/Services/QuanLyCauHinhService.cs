using System.Globalization;
using System.Net.Mail;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Dtos.CauHinh;

namespace QuanLySanBong.Api.Services;

public interface IQuanLyCauHinhService
{
    Task<IReadOnlyList<CauHinhQuanLyResponse>> LayAsync(CancellationToken ct = default);
    Task<IReadOnlyList<CauHinhQuanLyResponse>> CapNhatAsync(IDictionary<string, string> thayDoi, CancellationToken ct = default);
}

public partial class QuanLyCauHinhService(AppDbContext db, ICauHinhService cauHinh, IDongHo dongHo, INguoiDungHienTai nguoiDung)
    : IQuanLyCauHinhService
{
    [GeneratedRegex(@"^0\d{9}$")] private static partial Regex MauSdt();
    [GeneratedRegex(@"^\d{6,20}$")] private static partial Regex MauTaiKhoan();

    public async Task<IReadOnlyList<CauHinhQuanLyResponse>> LayAsync(CancellationToken ct = default)
    {
        var dong = await db.CauHinh.AsNoTracking().ToListAsync(ct);
        return DanhSachCauHinh.TatCa
            .Select(d => (d, dong: dong.FirstOrDefault(x => x.Khoa == d.Khoa)))
            .Select(x => new CauHinhQuanLyResponse(x.d.Khoa, x.dong?.GiaTri ?? string.Empty, x.dong?.MoTa, x.d.Nhom, x.d.Kieu.ToString()))
            .ToList();
    }

    public async Task<IReadOnlyList<CauHinhQuanLyResponse>> CapNhatAsync(IDictionary<string, string> thayDoi, CancellationToken ct = default)
    {
        if (thayDoi.Count == 0) throw new LoiNghiepVuException("Không có thay đổi nào để lưu");

        var loi = new List<string>();
        var giaTriMoi = new Dictionary<string, string>();
        foreach (var (khoa, giaTri) in thayDoi)
        {
            var dn = DanhSachCauHinh.TatCa.FirstOrDefault(d => d.Khoa == khoa);
            if (dn is null) throw new LoiNghiepVuException($"Khóa cấu hình “{khoa}” không tồn tại");
            var (hopLe, chuan, thongBao) = KiemTra(dn, giaTri ?? string.Empty);
            if (!hopLe) loi.Add(thongBao!); else giaTriMoi[khoa] = chuan!;
        }
        if (loi.Count > 0) throw new LoiNghiepVuException(string.Join(". ", loi));

        // CH1: giờ mở cửa < giờ đóng cửa và chứa trọn mọi khung giờ
        if (giaTriMoi.ContainsKey(KhoaCauHinh.GioMoCua) || giaTriMoi.ContainsKey(KhoaCauHinh.GioDongCua))
        {
            var mo = ParseGio(giaTriMoi.TryGetValue(KhoaCauHinh.GioMoCua, out var m) ? m : await cauHinh.LayChuoiAsync(KhoaCauHinh.GioMoCua, ct));
            var dong = ParseGio(giaTriMoi.TryGetValue(KhoaCauHinh.GioDongCua, out var d) ? d : await cauHinh.LayChuoiAsync(KhoaCauHinh.GioDongCua, ct));
            if (mo >= dong) throw new LoiNghiepVuException("Giờ mở cửa phải sớm hơn giờ đóng cửa");

            var ngoai = await db.KhungGio.AsNoTracking().Where(k => k.GioBatDau < mo || k.GioKetThuc > dong)
                .OrderBy(k => k.GioBatDau).ToListAsync(ct);
            if (ngoai.Count > 0)
                throw new LoiNghiepVuException("Các khung giờ sau nằm ngoài giờ mở cửa mới: "
                    + string.Join(", ", ngoai.Select(k => $"{k.GioBatDau:HH\\:mm}–{k.GioKetThuc:HH\\:mm}"))
                    + ". Hãy tắt/xóa các khung này trước");
        }

        var cacDong = await db.CauHinh.Where(c => giaTriMoi.Keys.Contains(c.Khoa)).ToListAsync(ct);
        var bayGio = dongHo.BayGio;
        foreach (var (khoa, giaTri) in giaTriMoi)
        {
            var dong = cacDong.FirstOrDefault(c => c.Khoa == khoa);
            if (dong is null) { dong = new Models.Entities.CauHinh { Khoa = khoa }; db.CauHinh.Add(dong); }
            dong.GiaTri = giaTri;
            dong.NgayCapNhat = bayGio;
            dong.NguoiCapNhatId = nguoiDung.Id;
        }
        await db.SaveChangesAsync(ct);
        cauHinh.XoaCache();
        return await LayAsync(ct);
    }

    private static (bool HopLe, string? Chuan, string? ThongBao) KiemTra(DinhNghiaCauHinh dn, string giaTri)
    {
        var v = giaTri.Trim();
        if (v.Length == 0)
            return dn.BatBuoc ? (false, null, $"{Nhan(dn.Khoa)} không được để trống") : (true, string.Empty, null);
        if (v.Length > dn.DoDaiToiDa) return (false, null, $"{Nhan(dn.Khoa)} tối đa {dn.DoDaiToiDa} ký tự");

        switch (dn.Kieu)
        {
            case KieuCauHinh.SoDienThoai when !MauSdt().IsMatch(v):
                return (false, null, "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0");
            case KieuCauHinh.SoTaiKhoan when !MauTaiKhoan().IsMatch(v):
                return (false, null, "Số tài khoản gồm 6–20 chữ số");
            case KieuCauHinh.Email when !MailAddress.TryCreate(v, out var a) || a.Address != v:
                return (false, null, "Email liên hệ không hợp lệ");
            case KieuCauHinh.Bool when v is not ("true" or "false"):
                return (false, null, $"{Nhan(dn.Khoa)} chỉ nhận true hoặc false");
            case KieuCauHinh.Gio when !TimeOnly.TryParseExact(v, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out _):
                return (false, null, $"{Nhan(dn.Khoa)} phải có dạng HH:mm");
            case KieuCauHinh.SoNguyen:
                if (!int.TryParse(v, CultureInfo.InvariantCulture, out var so) || so < dn.Min || so > dn.Max)
                    return (false, null, $"{Nhan(dn.Khoa)} phải là số nguyên từ {dn.Min} đến {dn.Max}");
                return (true, so.ToString(CultureInfo.InvariantCulture), null);
        }
        if (dn.Khoa == KhoaCauHinh.ChuTaiKhoan) v = v.ToUpper(new CultureInfo("vi-VN"));
        return (true, v, null);
    }

    private static TimeOnly ParseGio(string s) => TimeOnly.ParseExact(s, "HH:mm", CultureInfo.InvariantCulture);

    private static string Nhan(string khoa) => khoa switch
    {
        KhoaCauHinh.TenCoSo => "Tên cơ sở",
        KhoaCauHinh.DiaChi => "Địa chỉ",
        KhoaCauHinh.GioMoCua => "Giờ mở cửa",
        KhoaCauHinh.GioDongCua => "Giờ đóng cửa",
        KhoaCauHinh.SoGioDuocHuy => "Số giờ được hủy",
        KhoaCauHinh.SoNgayDatTruocToiDa => "Số ngày đặt trước tối đa",
        KhoaCauHinh.SoDonChoToiDa => "Số đơn chờ tối đa",
        KhoaCauHinh.NganHang => "Ngân hàng",
        KhoaCauHinh.ChuTaiKhoan => "Chủ tài khoản",
        KhoaCauHinh.BatGuiEmail => "Bật gửi email",
        KhoaCauHinh.SoDienThoai => "Số điện thoại",
        _ => khoa,
    };
}
