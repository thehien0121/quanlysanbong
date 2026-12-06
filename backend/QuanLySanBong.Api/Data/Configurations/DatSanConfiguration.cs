using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Data.Configurations;

public class DatSanConfiguration : IEntityTypeConfiguration<DatSan>
{
    public void Configure(EntityTypeBuilder<DatSan> b)
    {
        b.ToTable("DatSan", t =>
        {
            t.HasCheckConstraint("CK_DatSan_TongTien", "`TongTien` >= 0");
            t.HasCheckConstraint("CK_DatSan_TienCoc", "`TienCoc` >= 0 AND `TienCoc` <= `TongTien`");
        });
        b.Property(x => x.MaDon).HasMaxLength(20).IsRequired();
        b.Property(x => x.TongTien).HasPrecision(12, 0);
        b.Property(x => x.TienCoc).HasPrecision(12, 0).HasDefaultValue(0m);
        b.Property(x => x.TrangThai).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.NguonDat).HasConversion<string>().HasMaxLength(10);
        b.Property(x => x.GhiChu).HasMaxLength(255);
        b.Property(x => x.LyDoHuy).HasMaxLength(255);

        b.HasIndex(x => x.MaDon).IsUnique();
        b.HasIndex(x => new { x.NgayDa, x.TrangThai });

        b.HasOne(x => x.KhachHang)
            .WithMany(k => k.DatSans)
            .HasForeignKey(x => x.KhachHangId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.San)
            .WithMany()
            .HasForeignKey(x => x.SanId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class ChiTietDatSanConfiguration : IEntityTypeConfiguration<ChiTietDatSan>
{
    public void Configure(EntityTypeBuilder<ChiTietDatSan> b)
    {
        b.ToTable("ChiTietDatSan");
        b.Property(x => x.DonGia).HasPrecision(12, 0);

        // Chống đặt trùng lịch (BR04). MySQL cho phép nhiều NULL trong unique index,
        // nên đơn đã hủy (ConHieuLuc = NULL) không chặn lượt đặt mới.
        b.HasIndex(x => new { x.SanId, x.NgayDa, x.KhungGioId, x.ConHieuLuc })
            .IsUnique()
            .HasDatabaseName("UX_ChiTietDatSan_ChongTrungLich");

        b.HasOne(x => x.DatSan)
            .WithMany(d => d.ChiTiets)
            .HasForeignKey(x => x.DatSanId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.KhungGio)
            .WithMany()
            .HasForeignKey(x => x.KhungGioId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne<San>()
            .WithMany()
            .HasForeignKey(x => x.SanId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class HoaDonConfiguration : IEntityTypeConfiguration<HoaDon>
{
    public void Configure(EntityTypeBuilder<HoaDon> b)
    {
        b.ToTable("HoaDon", t => t.HasCheckConstraint("CK_HoaDon_SoTien", "`SoTienThanhToan` >= 0"));
        b.Property(x => x.MaHoaDon).HasMaxLength(20).IsRequired();
        b.Property(x => x.TongTien).HasPrecision(12, 0);
        b.Property(x => x.TienCoc).HasPrecision(12, 0);
        b.Property(x => x.SoTienThanhToan).HasPrecision(12, 0);
        b.Property(x => x.HinhThucThanhToan).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.GhiChu).HasMaxLength(255);

        b.HasIndex(x => x.MaHoaDon).IsUnique();
        b.HasIndex(x => x.NgayLap);

        // Mỗi đơn tối đa 1 hóa đơn
        b.HasOne(x => x.DatSan)
            .WithOne(d => d.HoaDon)
            .HasForeignKey<HoaDon>(x => x.DatSanId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.NhanVien)
            .WithMany()
            .HasForeignKey(x => x.NhanVienId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
