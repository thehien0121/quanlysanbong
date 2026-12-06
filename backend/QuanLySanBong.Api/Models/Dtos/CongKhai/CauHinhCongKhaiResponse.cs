namespace QuanLySanBong.Api.Models.Dtos.CongKhai;

/// <summary>Cấu hình hiển thị cho khách (không gồm thông tin nội bộ như BatGuiEmail).</summary>
public record CauHinhCongKhaiResponse(
    string TenCoSo, string DiaChi, string SoDienThoai, string EmailLienHe,
    string GioMoCua, string GioDongCua,
    int SoGioDuocHuy, int SoNgayDatTruocToiDa, int SoDonChoToiDa,
    string NganHang, string SoTaiKhoan, string ChuTaiKhoan);
