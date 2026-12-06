using System.Text;
using System.Threading.RateLimiting;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using QuanLySanBong.Api.Common;
using QuanLySanBong.Api.Data;
using QuanLySanBong.Api.Middleware;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Options;
using QuanLySanBong.Api.Services;
using QuanLySanBong.Api.Services.Email;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

// ---------- Cấu hình (Options) ----------
builder.Services.Configure<JwtOptions>(config.GetSection(JwtOptions.Section));
builder.Services.Configure<EmailOptions>(config.GetSection(EmailOptions.Section));
var jwt = config.GetSection(JwtOptions.Section).Get<JwtOptions>() ?? new JwtOptions();
if (jwt.Key.Length < 32)
    throw new InvalidOperationException("Jwt:Key phải có ít nhất 32 ký tự (đặt biến môi trường Jwt__Key / JWT_KEY trong .env)");

// ---------- CSDL: MySQL qua Pomelo ----------
var chuoiKetNoi = config.GetConnectionString("MacDinh");
if (string.IsNullOrWhiteSpace(chuoiKetNoi))
    throw new InvalidOperationException("Thiếu chuỗi kết nối ConnectionStrings:MacDinh");

builder.Services.AddDbContext<AppDbContext>(o =>
    // Khai báo phiên bản cố định (không AutoDetect) để không phải kết nối MySQL lúc khởi động/tạo migration
    o.UseMySql(chuoiKetNoi, new MySqlServerVersion(new Version(8, 4, 0))));

// ---------- Identity ----------
builder.Services
    .AddIdentityCore<NguoiDung>(o =>
    {
        o.User.RequireUniqueEmail = true;
        o.Password.RequiredLength = 8;
        o.Password.RequireDigit = true;
        o.Password.RequireLowercase = true;
        o.Password.RequireUppercase = false;
        o.Password.RequireNonAlphanumeric = false;
        o.Lockout.MaxFailedAccessAttempts = 5;
        o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
        o.Lockout.AllowedForNewUsers = true;
    })
    .AddRoles<VaiTro>()
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// ---------- Xác thực JWT + phân quyền ----------
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.MapInboundClaims = false; // giữ nguyên tên claim: sub, email, role
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30),
            NameClaimType = JwtRegisteredClaimNames.Sub,
            RoleClaimType = TokenService.ClaimVaiTro,
        };
    });
builder.Services.AddAuthorization();
// Liên kết đặt lại mật khẩu có hiệu lực 30 phút (TK2)
builder.Services.Configure<DataProtectionTokenProviderOptions>(o => o.TokenLifespan = TimeSpan.FromMinutes(30));

// ---------- Controllers + JSON + lỗi validate ----------
builder.Services
    .AddControllers()
    .AddJsonOptions(o =>
    {
        o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        o.JsonSerializerOptions.Converters.Add(new TimeOnlyJsonConverter());
    })
    .ConfigureApiBehaviorOptions(o =>
    {
        o.InvalidModelStateResponseFactory = context =>
        {
            var problem = new ValidationProblemDetails(context.ModelState)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Dữ liệu không hợp lệ",
                Instance = context.HttpContext.Request.Path,
            };
            return new BadRequestObjectResult(problem) { ContentTypes = { "application/problem+json" } };
        };
    });

// ---------- Swagger ----------
var batSwagger = builder.Environment.IsDevelopment() || config.GetValue<bool>("BatSwagger");
if (batSwagger)
{
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "API Quản lý sân bóng đá mini",
            Version = "v1",
            Description = "Đăng nhập tại POST /api/xac-thuc/dang-nhap, chép accessToken rồi bấm Authorize.",
        });
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Dán access token (không cần chữ 'Bearer ')",
        });
        c.AddSecurityRequirement(document => new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = [],
        });
    });
}

// ---------- CORS (cho trường hợp chạy frontend khác origin) ----------
var corsOrigins = config.GetSection("Cors:Origins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddPolicy("Frontend", p =>
    p.WithOrigins(corsOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials().WithExposedHeaders("Content-Disposition")));

// ---------- Dịch vụ của ứng dụng (DI) ----------
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<INguoiDungHienTai, NguoiDungHienTai>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IQuanLyTaiKhoanService, QuanLyTaiKhoanService>();
builder.Services.AddScoped<ILoaiSanService, LoaiSanService>();
builder.Services.AddScoped<IKhungGioService, KhungGioService>();
builder.Services.AddScoped<ILuuTruAnhService, LuuTruAnhService>();
builder.Services.AddScoped<ISanCongKhaiService, SanCongKhaiService>();
builder.Services.AddScoped<ILichSanService, LichSanService>();
builder.Services.AddScoped<QuanLySanBong.Api.Services.DatSan.DatSanChung>();
builder.Services.AddScoped<QuanLySanBong.Api.Services.DatSan.IDatSanService, QuanLySanBong.Api.Services.DatSan.DatSanService>();
builder.Services.AddScoped<QuanLySanBong.Api.Services.DatSan.IXuLyDatSanService, QuanLySanBong.Api.Services.DatSan.XuLyDatSanService>();
builder.Services.AddScoped<QuanLySanBong.Api.Services.DatSan.IQuanLyDatSanService, QuanLySanBong.Api.Services.DatSan.QuanLyDatSanService>();
builder.Services.AddScoped<IKhachHangService, KhachHangService>();
builder.Services.AddScoped<IThongKeService, ThongKeService>();
builder.Services.AddScoped<IHoaDonService, HoaDonService>();
builder.Services.AddScoped<IThongKeKhoangService, ThongKeKhoangService>();
builder.Services.AddScoped<IXuatExcelService, XuatExcelService>();
builder.Services.AddScoped<IQuanLySanService, QuanLySanService>();
builder.Services.AddScoped<IQuanLyCauHinhService, QuanLyCauHinhService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddSingleton<IDongHo, DongHo>();
builder.Services.AddMemoryCache();
builder.Services.AddScoped<ICauHinhService, CauHinhService>();
builder.Services.AddSingleton<IHangDoiEmail, HangDoiEmail>();
builder.Services.AddHostedService<GuiEmailNenService>();
builder.Services.AddHostedService<QuanLySanBong.Api.Services.Nen.TuHuyDonQuaHanService>();

// ---------- Giới hạn tần suất theo IP (chống dò mật khẩu / spam) ----------
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    void Them(string ten, int soLan) => o.AddPolicy(ten, ctx =>
        RateLimitPartition.GetFixedWindowLimiter(
            $"{ten}:{ctx.Connection.RemoteIpAddress}",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = soLan, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
    Them("dang-nhap", 10);
    Them("quen-mat-khau", 3);
    Them("dang-ky", 5);
    o.OnRejected = async (ctx, ct) =>
    {
        ctx.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        ctx.HttpContext.Response.ContentType = "application/problem+json";
        await ctx.HttpContext.Response.WriteAsJsonAsync(new
        {
            status = 429,
            title = "Thao tác quá nhanh",
            detail = "Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút."
        }, ct);
    };
});

var app = builder.Build();

// ---------- Khởi tạo CSDL: migrate + seed (thử lại khi MySQL chưa sẵn sàng) ----------
if (config.GetValue("CoSoDuLieu:TuDongMigrate", true))
{
    await KhoiTaoCoSoDuLieuAsync(app);
}

// ---------- Pipeline ----------
app.UseMiddleware<XuLyLoiMiddleware>();

if (batSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "API v1");
        c.DocumentTitle = "API Quản lý sân bóng";
    });
}

app.UseStaticFiles(); // phục vụ /uploads/... (ảnh sân)
app.UseRouting();
app.UseCors("Frontend");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

static async Task KhoiTaoCoSoDuLieuAsync(WebApplication app)
{
    var logger = app.Services.GetRequiredService<ILoggerFactory>().CreateLogger("KhoiTaoCsdl");
    const int soLanThu = 10;

    for (var lan = 1; ; lan++)
    {
        try
        {
            using var scope = app.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await db.Database.MigrateAsync();
            await SeedData.KhoiTaoAsync(scope.ServiceProvider, app.Configuration, logger);
            logger.LogInformation("Đã migrate và seed CSDL");
            return;
        }
        catch (Exception ex) when (lan < soLanThu && ex is MySqlConnector.MySqlException or InvalidOperationException)
        {
            logger.LogWarning("Chưa kết nối được MySQL (lần {Lan}/{Tong}): {Loi}. Thử lại sau 3 giây…",
                lan, soLanThu, ex.Message);
            await Task.Delay(TimeSpan.FromSeconds(3));
        }
    }
}
