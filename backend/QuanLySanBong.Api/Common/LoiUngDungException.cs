namespace QuanLySanBong.Api.Common;

/// <summary>
/// Lỗi có chủ đích do Service ném ra. XuLyLoiMiddleware chuyển thành ProblemDetails
/// với mã trạng thái tương ứng và thông báo tiếng Việt.
/// </summary>
public abstract class LoiUngDungException(int maTrangThai, string thongBao) : Exception(thongBao)
{
    public int MaTrangThai { get; } = maTrangThai;
}

/// <summary>400 – dữ liệu hoặc quy tắc nghiệp vụ không thỏa.</summary>
public class LoiNghiepVuException(string thongBao) : LoiUngDungException(StatusCodes.Status400BadRequest, thongBao);

/// <summary>401 – chưa đăng nhập / thông tin đăng nhập không hợp lệ.</summary>
public class ChuaXacThucException(string thongBao) : LoiUngDungException(StatusCodes.Status401Unauthorized, thongBao);

/// <summary>403 – không có quyền với tài nguyên này.</summary>
public class KhongCoQuyenException(string thongBao = "Bạn không có quyền thực hiện thao tác này")
    : LoiUngDungException(StatusCodes.Status403Forbidden, thongBao);

/// <summary>404 – không tìm thấy.</summary>
public class KhongTimThayException(string thongBao) : LoiUngDungException(StatusCodes.Status404NotFound, thongBao);

/// <summary>409 – xung đột dữ liệu (trùng lịch, trùng email/SĐT…).</summary>
public class XungDotException(string thongBao) : LoiUngDungException(StatusCodes.Status409Conflict, thongBao);
