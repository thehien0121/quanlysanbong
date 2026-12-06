using Microsoft.EntityFrameworkCore;
using MySqlConnector;

namespace QuanLySanBong.Api.Common;

public static class LoiCoSoDuLieu
{
    /// <summary>Lỗi vi phạm ràng buộc duy nhất của MySQL (mã 1062).</summary>
    public static bool LaTrungKhoa(this DbUpdateException ex)
        => ex.InnerException is MySqlException { ErrorCode: MySqlErrorCode.DuplicateKeyEntry };
}
