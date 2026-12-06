using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services.DatSan;

/// <summary>Quy tắc thời gian và trạng thái của đơn đặt sân – dùng chung cho khách, nhân viên và tác vụ nền.</summary>
public static class QuyTacDatSan
{
    /// <summary>BR12: mọi mốc thời gian tính theo khung sớm nhất của đơn.</summary>
    public static DateTime BatDauSomNhat(DateOnly ngayDa, IEnumerable<TimeOnly> gioBatDau) =>
        ngayDa.ToDateTime(gioBatDau.Min());

    private static readonly Dictionary<TrangThaiDatSan, TrangThaiDatSan[]> BangChuyen = new()
    {
        [TrangThaiDatSan.ChoXacNhan] = [TrangThaiDatSan.DaXacNhan, TrangThaiDatSan.DaHuy],
        [TrangThaiDatSan.DaXacNhan] = [TrangThaiDatSan.DaNhanSan, TrangThaiDatSan.DaHuy, TrangThaiDatSan.KhongDen],
        [TrangThaiDatSan.DaNhanSan] = [TrangThaiDatSan.HoanThanh],
    };

    public static bool CoTheChuyen(TrangThaiDatSan tu, TrangThaiDatSan den) =>
        BangChuyen.TryGetValue(tu, out var ds) && ds.Contains(den);

    /// <summary>Hạn cuối để khách tự hủy (BR07).</summary>
    public static DateTime HanHuy(DateTime batDauSomNhat, int soGioDuocHuy) => batDauSomNhat.AddHours(-soGioDuocHuy);

    /// <summary>BR07: khách hủy được khi đơn Chờ xác nhận/Đã xác nhận và chưa quá hạn.</summary>
    public static bool KhachCoTheHuy(TrangThaiDatSan trangThai, DateTime batDauSomNhat, DateTime bayGio, int soGioDuocHuy) =>
        CoTheChuyen(trangThai, TrangThaiDatSan.DaHuy) && bayGio <= HanHuy(batDauSomNhat, soGioDuocHuy);

    /// <summary>Thời điểm kết thúc khung muộn nhất của đơn.</summary>
    public static DateTime KetThucMuonNhat(DateOnly ngayDa, IEnumerable<TimeOnly> gioKetThuc) =>
        ngayDa.ToDateTime(gioKetThuc.Max());

    public const int SoPhutNhanSanSom = 30;

    /// <summary>BR14 – nhận sân: từ 30 phút trước khung sớm nhất đến hết khung muộn nhất.</summary>
    public static bool CoTheNhanSan(TrangThaiDatSan tt, DateTime batDauSomNhat, DateTime ketThucMuonNhat, DateTime bayGio) =>
        CoTheChuyen(tt, TrangThaiDatSan.DaNhanSan) && bayGio >= batDauSomNhat.AddMinutes(-SoPhutNhanSanSom) && bayGio < ketThucMuonNhat;

    /// <summary>BR14 – không đến: đã tới giờ bắt đầu khung sớm nhất.</summary>
    public static bool CoTheGhiKhongDen(TrangThaiDatSan tt, DateTime batDauSomNhat, DateTime bayGio) =>
        CoTheChuyen(tt, TrangThaiDatSan.KhongDen) && bayGio >= batDauSomNhat;

    /// <summary>X1 – xác nhận: chỉ đơn chờ và chưa tới giờ bắt đầu.</summary>
    public static bool CoTheXacNhan(TrangThaiDatSan tt, DateTime batDauSomNhat, DateTime bayGio) =>
        CoTheChuyen(tt, TrangThaiDatSan.DaXacNhan) && bayGio < batDauSomNhat;

    /// <summary>Các thao tác nhân viên được phép với đơn ở thời điểm hiện tại – FE dùng để hiện nút.</summary>
    /// <summary>
    /// TT1/TT2: thanh toán khi đơn Đã xác nhận hoặc Đã nhận sân và chưa có hóa đơn;
    /// đơn chưa nhận sân chỉ được thanh toán từ 30 phút trước khung sớm nhất.
    /// </summary>
    public static bool CoTheThanhToan(TrangThaiDatSan tt, bool daCoHoaDon, DateTime batDauSomNhat, DateTime bayGio) =>
        !daCoHoaDon && (tt == TrangThaiDatSan.DaNhanSan
            || (tt == TrangThaiDatSan.DaXacNhan && bayGio >= batDauSomNhat.AddMinutes(-SoPhutNhanSanSom)));

    public static List<string> ThaoTacHopLe(TrangThaiDatSan tt, DateTime batDauSomNhat, DateTime ketThucMuonNhat, DateTime bayGio, bool daCoHoaDon = false)
    {
        var ds = new List<string>();
        if (CoTheXacNhan(tt, batDauSomNhat, bayGio)) ds.Add("XacNhan");
        if (tt == TrangThaiDatSan.ChoXacNhan) ds.Add("TuChoi");
        if (CoTheNhanSan(tt, batDauSomNhat, ketThucMuonNhat, bayGio)) ds.Add("NhanSan");
        if (CoTheGhiKhongDen(tt, batDauSomNhat, bayGio)) ds.Add("KhongDen");
        if (CoTheThanhToan(tt, daCoHoaDon, batDauSomNhat, bayGio)) ds.Add("ThanhToan");
        if (CoTheChuyen(tt, TrangThaiDatSan.DaHuy)) ds.Add("Huy");
        return ds;
    }
}
