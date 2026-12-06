using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Services;

namespace QuanLySanBong.Api.Data;

public class AppDbContext : IdentityDbContext<NguoiDung, VaiTro, int>
{
    private readonly INguoiDungHienTai? _nguoiDungHienTai;
    private readonly IDongHo? _dongHo;

    public AppDbContext(DbContextOptions<AppDbContext> options, INguoiDungHienTai? nguoiDungHienTai = null,
        IDongHo? dongHo = null)
        : base(options)
    {
        _nguoiDungHienTai = nguoiDungHienTai;
        _dongHo = dongHo;
    }

    public DbSet<RefreshToken> RefreshToken => Set<RefreshToken>();
    public DbSet<KhachHang> KhachHang => Set<KhachHang>();
    public DbSet<LoaiSan> LoaiSan => Set<LoaiSan>();
    public DbSet<San> San => Set<San>();
    public DbSet<HinhAnhSan> HinhAnhSan => Set<HinhAnhSan>();
    public DbSet<KhungGio> KhungGio => Set<KhungGio>();
    public DbSet<DatSan> DatSan => Set<DatSan>();
    public DbSet<ChiTietDatSan> ChiTietDatSan => Set<ChiTietDatSan>();
    public DbSet<HoaDon> HoaDon => Set<HoaDon>();
    public DbSet<CauHinh> CauHinh => Set<CauHinh>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        GanThongTinTheoDoi();
        return base.SaveChangesAsync(cancellationToken);
    }

    public override int SaveChanges()
    {
        GanThongTinTheoDoi();
        return base.SaveChanges();
    }

    /// <summary>Tự gán NgayTao/NguoiTaoId khi thêm và NgayCapNhat/NguoiCapNhatId khi sửa.</summary>
    private void GanThongTinTheoDoi()
    {
        var bayGio = _dongHo?.BayGio ?? DateTime.UtcNow.AddHours(7);
        var nguoiDungId = _nguoiDungHienTai?.Id;

        foreach (var entry in ChangeTracker.Entries<ICoThongTinTheoDoi>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.NgayTao = bayGio;
                entry.Entity.NguoiTaoId ??= nguoiDungId;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.NgayCapNhat = bayGio;
                entry.Entity.NguoiCapNhatId = nguoiDungId;
                entry.Property(x => x.NgayTao).IsModified = false;
                entry.Property(x => x.NguoiTaoId).IsModified = false;
            }
        }
    }
}
