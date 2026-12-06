using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Services;

public interface IXuatExcelService
{
    Task<byte[]> TaoAsync(DateOnly tu, DateOnly den, int nguoiXuatId, CancellationToken ct = default);
}

public class XuatExcelService(AppDbContext db, IDongHo dongHo, ICauHinhService cauHinh, IThongKeKhoangService tk) : IXuatExcelService
{
    private static readonly XLColor MauTieuDe = XLColor.FromHtml("#dcfce7");
    private const string DangTien = "#,##0", DangNgay = "dd/MM/yyyy", DangPhanTram = "0.0%";

    private static void DinhDangTieuDe(IXLRange r)
    {
        r.Style.Font.Bold = true;
        r.Style.Fill.BackgroundColor = MauTieuDe;
        r.Style.Border.BottomBorder = XLBorderStyleValues.Thin;
    }

    public async Task<byte[]> TaoAsync(DateOnly tu, DateOnly den, int nguoiXuatId, CancellationToken ct = default)
    {
        var nguoiXuat = await db.Users.AsNoTracking().Where(u => u.Id == nguoiXuatId).Select(u => u.HoTen).FirstOrDefaultAsync(ct) ?? "Admin";
        var tongQuan = await tk.TongQuanAsync(tu, den, ct);
        var theoNgay = await tk.DoanhThuTheoNgayAsync(tu, den, ct);
        var theoSan = await tk.TheoSanAsync(tu, den, ct);
        var tenCoSo = await cauHinh.LayChuoiAsync(KhoaCauHinh.TenCoSo, ct);
        var t0 = tu.ToDateTime(TimeOnly.MinValue); var t1 = den.AddDays(1).ToDateTime(TimeOnly.MinValue);
        var hoaDon = await db.HoaDon.AsNoTracking().Where(h => h.NgayLap >= t0 && h.NgayLap < t1).OrderBy(h => h.NgayLap)
            .Select(h => new
            {
                h.MaHoaDon, h.DatSan.MaDon, h.NgayLap, Khach = h.DatSan.KhachHang.HoTen, h.DatSan.KhachHang.SoDienThoai,
                San = h.DatSan.San.TenSan, h.DatSan.NgayDa, h.TongTien, h.TienCoc, h.SoTienThanhToan, h.HinhThucThanhToan, NV = h.NhanVien.HoTen,
            }).ToListAsync(ct);

        using var wb = new XLWorkbook();

        // ---- Tổng quan ----
        var ws = wb.AddWorksheet("Tổng quan");
        ws.Cell("A1").Value = tenCoSo; ws.Cell("A1").Style.Font.Bold = true; ws.Cell("A1").Style.Font.FontSize = 14;
        ws.Cell("A2").Value = $"Thống kê từ {tu:dd/MM/yyyy} đến {den:dd/MM/yyyy}";
        ws.Cell("A3").Value = $"Xuất lúc {dongHo.BayGio:HH:mm dd/MM/yyyy} bởi {nguoiXuat}";
        ws.Cell("A5").Value = "Chỉ số"; ws.Cell("B5").Value = "Giá trị"; DinhDangTieuDe(ws.Range("A5:B5"));
        var dong = 6;
        void Them(string ten, object v, string? dang = null)
        {
            ws.Cell(dong, 1).Value = ten;
            ws.Cell(dong, 2).Value = XLCellValue.FromObject(v);
            if (dang != null) ws.Cell(dong, 2).Style.NumberFormat.Format = dang;
            dong++;
        }
        Them("Doanh thu (đ)", tongQuan.DoanhThu, DangTien);
        Them("Tổng số đơn (theo ngày đá)", tongQuan.SoDon);
        foreach (var (k, v) in tongQuan.SoDonTheoTrangThai) Them($"  Đơn {k}", v);
        foreach (var (k, v) in tongQuan.SoDonTheoNguon) Them($"  Nguồn {k}", v);
        Them("Tỷ lệ hủy (hủy + không đến)", (double)tongQuan.TyLeHuy, DangPhanTram);
        Them("Tỷ lệ lấp đầy", (double)tongQuan.TyLeLapDay, DangPhanTram);
        Them("Khách mới", tongQuan.SoKhachMoi);
        ws.Columns().AdjustToContents();
        ws.SheetView.FreezeRows(5);

        // ---- Theo ngày ----
        ws = wb.AddWorksheet("Theo ngày");
        ws.Cell(1, 1).Value = "Ngày"; ws.Cell(1, 2).Value = "Số hóa đơn"; ws.Cell(1, 3).Value = "Doanh thu (đ)";
        DinhDangTieuDe(ws.Range("A1:C1"));
        for (var i = 0; i < theoNgay.Count; i++)
        {
            ws.Cell(i + 2, 1).Value = theoNgay[i].Ngay.ToDateTime(TimeOnly.MinValue);
            ws.Cell(i + 2, 2).Value = theoNgay[i].SoHoaDon;
            ws.Cell(i + 2, 3).Value = theoNgay[i].DoanhThu;
        }
        var cuoi = theoNgay.Count + 2;
        ws.Cell(cuoi, 1).Value = "Tổng";
        ws.Cell(cuoi, 2).FormulaA1 = $"SUM(B2:B{cuoi - 1})"; ws.Cell(cuoi, 3).FormulaA1 = $"SUM(C2:C{cuoi - 1})";
        ws.Range(cuoi, 1, cuoi, 3).Style.Font.Bold = true;
        ws.Range(2, 1, cuoi - 1, 1).Style.DateFormat.Format = DangNgay;
        ws.Range(2, 3, cuoi, 3).Style.NumberFormat.Format = DangTien;
        ws.SheetView.FreezeRows(1); ws.Columns().AdjustToContents();

        // ---- Theo sân ----
        ws = wb.AddWorksheet("Theo sân");
        string[] ths = ["Sân", "Loại", "Doanh thu (đ)", "Số khung đã đặt", "Tỷ lệ lấp đầy"];
        for (var c = 0; c < ths.Length; c++) ws.Cell(1, c + 1).Value = ths[c];
        DinhDangTieuDe(ws.Range(1, 1, 1, ths.Length));
        for (var i = 0; i < theoSan.Count; i++)
        {
            var s = theoSan[i];
            ws.Cell(i + 2, 1).Value = s.TenSan; ws.Cell(i + 2, 2).Value = s.LoaiSan; ws.Cell(i + 2, 3).Value = s.DoanhThu;
            ws.Cell(i + 2, 4).Value = s.SoKhungDaDat; ws.Cell(i + 2, 5).Value = (double)s.TyLeLapDay;
        }
        if (theoSan.Count > 0)
        {
            ws.Range(2, 3, theoSan.Count + 1, 3).Style.NumberFormat.Format = DangTien;
            ws.Range(2, 5, theoSan.Count + 1, 5).Style.NumberFormat.Format = DangPhanTram;
        }
        ws.SheetView.FreezeRows(1); ws.Columns().AdjustToContents();

        // ---- Hóa đơn ----
        ws = wb.AddWorksheet("Hóa đơn");
        string[] thh = ["Mã HĐ", "Mã đơn", "Ngày lập", "Khách", "SĐT", "Sân", "Ngày đá", "Tổng (đ)", "Cọc (đ)", "Đã thu (đ)", "Hình thức", "NV lập"];
        for (var c = 0; c < thh.Length; c++) ws.Cell(1, c + 1).Value = thh[c];
        DinhDangTieuDe(ws.Range(1, 1, 1, thh.Length));
        for (var i = 0; i < hoaDon.Count; i++)
        {
            var h = hoaDon[i]; var r = i + 2;
            ws.Cell(r, 1).Value = h.MaHoaDon; ws.Cell(r, 2).Value = h.MaDon; ws.Cell(r, 3).Value = h.NgayLap;
            ws.Cell(r, 4).Value = h.Khach; ws.Cell(r, 5).SetValue(h.SoDienThoai); ws.Cell(r, 6).Value = h.San;
            ws.Cell(r, 7).Value = h.NgayDa.ToDateTime(TimeOnly.MinValue);
            ws.Cell(r, 8).Value = h.TongTien; ws.Cell(r, 9).Value = h.TienCoc; ws.Cell(r, 10).Value = h.SoTienThanhToan;
            ws.Cell(r, 11).Value = h.HinhThucThanhToan == HinhThucThanhToan.TienMat ? "Tiền mặt" : "Chuyển khoản"; ws.Cell(r, 12).Value = h.NV;
        }
        if (hoaDon.Count > 0)
        {
            var n = hoaDon.Count + 1;
            ws.Range(2, 3, n, 3).Style.DateFormat.Format = "dd/MM/yyyy HH:mm";
            ws.Range(2, 7, n, 7).Style.DateFormat.Format = DangNgay;
            ws.Range(2, 8, n, 10).Style.NumberFormat.Format = DangTien;
            ws.Range(1, 1, n, thh.Length).SetAutoFilter();
        }
        ws.SheetView.FreezeRows(1); ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }
}
