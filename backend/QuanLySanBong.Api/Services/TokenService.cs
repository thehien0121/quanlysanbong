using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using QuanLySanBong.Api.Models.Entities;
using QuanLySanBong.Api.Options;

namespace QuanLySanBong.Api.Services;

public interface ITokenService
{
    /// <summary>Tạo access token JWT chứa Id, email, họ tên và vai trò.</summary>
    (string Token, DateTime HetHan) TaoAccessToken(NguoiDung nguoiDung, IEnumerable<string> vaiTros);

    /// <summary>Sinh chuỗi refresh token ngẫu nhiên (64 byte, base64url).</summary>
    string TaoRefreshToken();

    /// <summary>Băm SHA-256 (hex) – chỉ giá trị băm được lưu vào CSDL.</summary>
    string BamToken(string token);
}

public class TokenService(IOptions<JwtOptions> jwtOptions) : ITokenService
{
    public const string ClaimHoTen = "hoTen";
    public const string ClaimVaiTro = "role";

    private readonly JwtOptions _jwt = jwtOptions.Value;

    public (string Token, DateTime HetHan) TaoAccessToken(NguoiDung nguoiDung, IEnumerable<string> vaiTros)
    {
        var hetHan = DateTime.UtcNow.AddMinutes(_jwt.AccessTokenPhut);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, nguoiDung.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, nguoiDung.Email ?? string.Empty),
            new(ClaimHoTen, nguoiDung.HoTen),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N")),
        };
        claims.AddRange(vaiTros.Select(v => new Claim(ClaimVaiTro, v)));

        var moTa = new SecurityTokenDescriptor
        {
            Issuer = _jwt.Issuer,
            Audience = _jwt.Audience,
            Subject = new ClaimsIdentity(claims),
            Expires = hetHan,
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Key)),
                SecurityAlgorithms.HmacSha256),
        };

        var token = new JsonWebTokenHandler().CreateToken(moTa);
        return (token, hetHan);
    }

    public string TaoRefreshToken()
        => Base64UrlEncoder.Encode(RandomNumberGenerator.GetBytes(64));

    public string BamToken(string token)
        => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}
