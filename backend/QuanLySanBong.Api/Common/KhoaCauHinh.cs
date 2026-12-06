namespace QuanLySanBong.Api.Common;

/// <summary>Tên các khóa trong bảng CauHinh – dùng hằng số để không gõ chuỗi tay ở nhiều nơi.</summary>
public static class KhoaCauHinh
{
    public const string TenCoSo = "TenCoSo";
    public const string DiaChi = "DiaChi";
    public const string SoDienThoai = "SoDienThoai";
    public const string EmailLienHe = "EmailLienHe";
    public const string GioMoCua = "GioMoCua";
    public const string GioDongCua = "GioDongCua";
    public const string SoGioDuocHuy = "SoGioDuocHuy";
    public const string SoNgayDatTruocToiDa = "SoNgayDatTruocToiDa";
    public const string SoDonChoToiDa = "SoDonChoToiDa";
    public const string NganHang = "NganHang";
    public const string SoTaiKhoan = "SoTaiKhoan";
    public const string ChuTaiKhoan = "ChuTaiKhoan";
    public const string BatGuiEmail = "BatGuiEmail";
}

public enum KieuCauHinh { Chuoi, Email, SoDienThoai, SoTaiKhoan, SoNguyen, Gio, Bool }

/// <summary>Định nghĩa từng khóa cấu hình: nhóm hiển thị, kiểu và ràng buộc (dùng khi Admin cập nhật).</summary>
public record DinhNghiaCauHinh(string Khoa, string Nhom, KieuCauHinh Kieu, bool BatBuoc = true, int Min = 0, int Max = 0, int DoDaiToiDa = 255);

public static class DanhSachCauHinh
{
    public static readonly IReadOnlyList<DinhNghiaCauHinh> TatCa =
    [
        new(KhoaCauHinh.TenCoSo, "Thông tin cơ sở", KieuCauHinh.Chuoi, DoDaiToiDa: 100),
        new(KhoaCauHinh.DiaChi, "Thông tin cơ sở", KieuCauHinh.Chuoi, BatBuoc: false, DoDaiToiDa: 255),
        new(KhoaCauHinh.SoDienThoai, "Thông tin cơ sở", KieuCauHinh.SoDienThoai),
        new(KhoaCauHinh.EmailLienHe, "Thông tin cơ sở", KieuCauHinh.Email, BatBuoc: false),
        new(KhoaCauHinh.GioMoCua, "Giờ hoạt động", KieuCauHinh.Gio),
        new(KhoaCauHinh.GioDongCua, "Giờ hoạt động", KieuCauHinh.Gio),
        new(KhoaCauHinh.SoGioDuocHuy, "Quy định đặt/hủy", KieuCauHinh.SoNguyen, Min: 0, Max: 72),
        new(KhoaCauHinh.SoNgayDatTruocToiDa, "Quy định đặt/hủy", KieuCauHinh.SoNguyen, Min: 1, Max: 60),
        new(KhoaCauHinh.SoDonChoToiDa, "Quy định đặt/hủy", KieuCauHinh.SoNguyen, Min: 1, Max: 10),
        new(KhoaCauHinh.NganHang, "Chuyển khoản", KieuCauHinh.Chuoi, BatBuoc: false, DoDaiToiDa: 50),
        new(KhoaCauHinh.SoTaiKhoan, "Chuyển khoản", KieuCauHinh.SoTaiKhoan, BatBuoc: false),
        new(KhoaCauHinh.ChuTaiKhoan, "Chuyển khoản", KieuCauHinh.Chuoi, BatBuoc: false, DoDaiToiDa: 100),
        new(KhoaCauHinh.BatGuiEmail, "Email", KieuCauHinh.Bool),
    ];
}
