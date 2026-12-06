using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Data.Configurations;

public class LoaiSanConfiguration : IEntityTypeConfiguration<LoaiSan>
{
    public void Configure(EntityTypeBuilder<LoaiSan> b)
    {
        b.ToTable("LoaiSan", t => t.HasCheckConstraint("CK_LoaiSan_SoNguoiMoiDoi", "`SoNguoiMoiDoi` > 0"));
        b.Property(x => x.TenLoai).HasMaxLength(50).IsRequired();
        b.Property(x => x.MoTa).HasMaxLength(255);
        b.HasIndex(x => x.TenLoai).IsUnique();
    }
}

public class SanConfiguration : IEntityTypeConfiguration<San>
{
    public void Configure(EntityTypeBuilder<San> b)
    {
        b.ToTable("San", t => t.HasCheckConstraint("CK_San_GiaThue", "`GiaThue` >= 0"));
        b.Property(x => x.TenSan).HasMaxLength(50).IsRequired();
        b.Property(x => x.GiaThue).HasPrecision(12, 0);
        b.Property(x => x.MoTa).HasColumnType("text");
        b.Property(x => x.TrangThai).HasConversion<string>().HasMaxLength(20);
        b.HasIndex(x => x.TenSan).IsUnique();

        b.HasOne(x => x.LoaiSan)
            .WithMany(l => l.Sans)
            .HasForeignKey(x => x.LoaiSanId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class HinhAnhSanConfiguration : IEntityTypeConfiguration<HinhAnhSan>
{
    public void Configure(EntityTypeBuilder<HinhAnhSan> b)
    {
        b.ToTable("HinhAnhSan");
        b.Property(x => x.DuongDan).HasMaxLength(255).IsRequired();

        b.HasOne(x => x.San)
            .WithMany(s => s.HinhAnhs)
            .HasForeignKey(x => x.SanId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class KhungGioConfiguration : IEntityTypeConfiguration<KhungGio>
{
    public void Configure(EntityTypeBuilder<KhungGio> b)
    {
        b.ToTable("KhungGio");
        b.HasIndex(x => x.GioBatDau).IsUnique();
    }
}
