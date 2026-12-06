namespace QuanLySanBong.Api.Common;

/// <summary>Tên các vai trò trong hệ thống – dùng trong [Authorize(Roles = ...)].</summary>
public static class TenVaiTro
{
    public const string Admin = "Admin";
    public const string NhanVien = "NhanVien";
    public const string KhachHang = "KhachHang";

    /// <summary>Nhân viên hoặc Admin (Admin kế thừa quyền nhân viên).</summary>
    public const string NhanVienHoacAdmin = Admin + "," + NhanVien;

    public static readonly string[] TatCa = [Admin, NhanVien, KhachHang];
}
