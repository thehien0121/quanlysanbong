using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services.DatSan;
using QuanLySanBong.Api.Services.Email.MauEmail;

namespace QuanLySanBong.Api.Services.Nen;

/// <summary>
/// UC20: tự hủy đơn Chờ xác nhận khi đã tới giờ bắt đầu khung sớm nhất (BR09, BR12).
/// Chạy một lần khi khởi động, sau đó mỗi TacVuNen:ChuKyPhut phút (mặc định 5).
/// </summary>
public class TuHuyDonQuaHanService(IServiceScopeFactory scopeFactory, IConfiguration config, ILogger<TuHuyDonQuaHanService> log) : BackgroundService
{
    public const string LyDo = "Tự hủy do quá hạn xác nhận";

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var chuKy = TimeSpan.FromMinutes(Math.Max(1, config.GetValue("TacVuNen:ChuKyPhut", 5)));
        using var timer = new PeriodicTimer(chuKy);
        do
        {
            try { await ChayMotLanAsync(stoppingToken); }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
            catch (Exception ex) { log.LogError(ex, "Lỗi khi tự hủy đơn quá hạn, sẽ thử lại ở chu kỳ sau"); } // service không được chết
        }
        while (await WaitAsync(timer, stoppingToken));
    }

    private static async Task<bool> WaitAsync(PeriodicTimer timer, CancellationToken ct)
    {
        try { return await timer.WaitForNextTickAsync(ct); }
        catch (OperationCanceledException) { return false; }
    }

    /// <summary>Công khai để kiểm thử/gọi tay. Trả về mã các đơn đã hủy.</summary>
    public async Task<IReadOnlyList<string>> ChayMotLanAsync(CancellationToken ct)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var dongHo = scope.ServiceProvider.GetRequiredService<IDongHo>();
        var chung = scope.ServiceProvider.GetRequiredService<DatSanChung>();
        var bayGio = dongHo.BayGio;

        // Lọc thô bằng SQL theo ngày, rồi tính giờ bắt đầu sớm nhất trong bộ nhớ
        var ungVien = await db.DatSan.AsNoTracking()
            .Where(d => d.TrangThai == TrangThaiDatSan.ChoXacNhan && d.NgayDa <= dongHo.HomNay)
            .Select(d => new { d.Id, d.MaDon, d.NgayDa, Gio = d.ChiTiets.Select(c => c.KhungGio.GioBatDau).ToList() })
            .ToListAsync(ct);
        var quaHan = ungVien.Where(d => d.Gio.Count > 0 && QuyTacDatSan.BatDauSomNhat(d.NgayDa, d.Gio) <= bayGio).ToList();

        var daHuy = new List<string>();
        foreach (var d in quaHan)
        {
            try
            {
                // Cập nhật có điều kiện: nếu nhân viên vừa xác nhận thì thao tác nào tới trước thắng
                await chung.HuyCoDieuKienAsync(d.Id, TrangThaiDatSan.ChoXacNhan, null, LyDo, bayGio, ct);
                daHuy.Add(d.MaDon);
                var kq = await chung.TaiPhanHoiAsync(d.Id, ct: ct);
                chung.GuiMail(kq, MauDonDat.TieuDeTuHuy, MauDonDat.TuHuy);
            }
            catch (XungDotException) { /* đơn vừa được xử lý ở nơi khác */ }
        }
        if (daHuy.Count > 0) log.LogInformation("Tự hủy {SoDon} đơn quá hạn: {DanhSachMa}", daHuy.Count, string.Join(", ", daHuy));
        return daHuy;
    }
}
