using QuanLySanBong.Api.Common;

namespace QuanLySanBong.Api.Services;

public interface ILuuTruAnhService
{
    /// <summary>Kiểm tra từng file (định dạng, dung lượng, chữ ký). Ném LoiNghiepVuException nêu tên file lỗi.</summary>
    Task KiemTraAsync(IReadOnlyList<IFormFile> tepAnh, CancellationToken ct = default);

    /// <summary>Lưu file vào /uploads/san/{sanId}/{guid}.ext, trả về đường dẫn tương đối để lưu CSDL.</summary>
    Task<string> LuuAsync(int sanId, IFormFile tep, CancellationToken ct = default);

    void XoaTep(string duongDan);
    void XoaThuMucSan(int sanId);
}

public class LuuTruAnhService(IWebHostEnvironment env, ILogger<LuuTruAnhService> logger) : ILuuTruAnhService
{
    public const long DungLuongToiDa = 2 * 1024 * 1024;
    private static readonly string[] PhanMoRongHopLe = [".jpg", ".jpeg", ".png", ".webp"];

    private string GocUploads => Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), "uploads");

    public async Task KiemTraAsync(IReadOnlyList<IFormFile> tepAnh, CancellationToken ct = default)
    {
        foreach (var tep in tepAnh)
        {
            var ten = Path.GetFileName(tep.FileName);
            if (tep.Length == 0) throw new LoiNghiepVuException($"Tệp “{ten}” rỗng");
            if (tep.Length > DungLuongToiDa) throw new LoiNghiepVuException($"Tệp “{ten}” vượt quá 2 MB");
            var ext = Path.GetExtension(ten).ToLowerInvariant();
            if (!PhanMoRongHopLe.Contains(ext))
                throw new LoiNghiepVuException($"Tệp “{ten}” không đúng định dạng (chỉ nhận JPG, PNG, WEBP)");

            // Kiểm tra chữ ký (magic bytes) để chặn file giả đuôi
            var dau = new byte[12];
            await using (var luong = tep.OpenReadStream())
            {
                var doc = await luong.ReadAtLeastAsync(dau, dau.Length, throwOnEndOfStream: false, ct);
                if (doc < 12 || !ChuKyHopLe(dau, ext))
                    throw new LoiNghiepVuException($"Tệp “{ten}” không phải ảnh hợp lệ");
            }
        }
    }

    public async Task<string> LuuAsync(int sanId, IFormFile tep, CancellationToken ct = default)
    {
        var ext = Path.GetExtension(tep.FileName).ToLowerInvariant();
        if (ext == ".jpeg") ext = ".jpg";
        var thuMuc = Path.Combine(GocUploads, "san", sanId.ToString());
        Directory.CreateDirectory(thuMuc);
        var tenTep = $"{Guid.NewGuid():N}{ext}";
        await using (var dich = File.Create(Path.Combine(thuMuc, tenTep)))
            await tep.CopyToAsync(dich, ct);
        return $"/uploads/san/{sanId}/{tenTep}";
    }

    public void XoaTep(string duongDan)
    {
        var tuyetDoi = TuyetDoi(duongDan);
        if (tuyetDoi is null) return;
        try { if (File.Exists(tuyetDoi)) File.Delete(tuyetDoi); }
        catch (IOException ex) { logger.LogWarning(ex, "Không xóa được tệp {DuongDan}", duongDan); }
    }

    public void XoaThuMucSan(int sanId)
    {
        var thuMuc = Path.Combine(GocUploads, "san", sanId.ToString());
        try { if (Directory.Exists(thuMuc)) Directory.Delete(thuMuc, true); }
        catch (IOException ex) { logger.LogWarning(ex, "Không xóa được thư mục ảnh của sân {SanId}", sanId); }
    }

    /// <summary>Đổi "/uploads/san/1/x.jpg" thành đường dẫn tuyệt đối, chặn thoát khỏi thư mục uploads.</summary>
    private string? TuyetDoi(string duongDan)
    {
        if (!duongDan.StartsWith("/uploads/", StringComparison.Ordinal)) return null;
        var goc = Path.GetFullPath(GocUploads);
        var tep = Path.GetFullPath(Path.Combine(goc, duongDan["/uploads/".Length..].Replace('/', Path.DirectorySeparatorChar)));
        return tep.StartsWith(goc, StringComparison.Ordinal) ? tep : null;
    }

    private static bool ChuKyHopLe(byte[] b, string ext) => ext switch
    {
        ".jpg" or ".jpeg" => b[0] == 0xFF && b[1] == 0xD8 && b[2] == 0xFF,
        ".png" => b[0] == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47,
        ".webp" => b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P',
        _ => false,
    };
}
