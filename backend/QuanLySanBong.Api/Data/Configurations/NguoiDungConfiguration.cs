using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using QuanLySanBong.Api.Models.Entities;

namespace QuanLySanBong.Api.Data.Configurations;

public class NguoiDungConfiguration : IEntityTypeConfiguration<NguoiDung>
{
    public void Configure(EntityTypeBuilder<NguoiDung> b)
    {
        b.Property(x => x.HoTen).HasMaxLength(100).IsRequired();
        b.Property(x => x.PhoneNumber).HasMaxLength(15);
    }
}

public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> b)
    {
        b.ToTable("RefreshToken");
        b.Property(x => x.TokenHash).HasMaxLength(128).IsRequired();
        b.HasIndex(x => x.TokenHash).IsUnique();

        b.HasOne(x => x.NguoiDung)
            .WithMany(u => u.RefreshTokens)
            .HasForeignKey(x => x.NguoiDungId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class KhachHangConfiguration : IEntityTypeConfiguration<KhachHang>
{
    public void Configure(EntityTypeBuilder<KhachHang> b)
    {
        b.ToTable("KhachHang");
        b.Property(x => x.HoTen).HasMaxLength(100).IsRequired();
        b.Property(x => x.SoDienThoai).HasMaxLength(15).IsRequired();
        b.Property(x => x.Email).HasMaxLength(100);
        b.Property(x => x.GhiChu).HasMaxLength(255);
        b.HasIndex(x => x.SoDienThoai).IsUnique();

        // 1 tài khoản – tối đa 1 khách hàng; xóa tài khoản thì giữ lại khách hàng
        b.HasOne(x => x.NguoiDung)
            .WithOne(u => u.KhachHang)
            .HasForeignKey<KhachHang>(x => x.NguoiDungId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class CauHinhConfiguration : IEntityTypeConfiguration<CauHinh>
{
    public void Configure(EntityTypeBuilder<CauHinh> b)
    {
        b.ToTable("CauHinh");
        b.HasKey(x => x.Khoa);
        b.Property(x => x.Khoa).HasMaxLength(50);
        b.Property(x => x.GiaTri).HasMaxLength(500).IsRequired();
        b.Property(x => x.MoTa).HasMaxLength(255);
    }
}
