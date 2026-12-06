using System.Threading.Channels;

namespace QuanLySanBong.Api.Services.Email;

/// <summary>Một thư chờ gửi. NoiDungHtml là phần thân; khung (header/footer) được thêm lúc gửi.</summary>
public record ThuEmail(string Den, string TieuDe, string NoiDungHtml);

/// <summary>Hàng đợi email: request chỉ bỏ thư vào hàng đợi rồi trả kết quả ngay, không chờ Gmail.</summary>
public interface IHangDoiEmail
{
    void Them(string den, string tieuDe, string noiDungHtml);
    ChannelReader<ThuEmail> Reader { get; }
}

public class HangDoiEmail : IHangDoiEmail
{
    private readonly Channel<ThuEmail> _kenh = Channel.CreateBounded<ThuEmail>(
        new BoundedChannelOptions(500) { FullMode = BoundedChannelFullMode.DropOldest, SingleReader = true });

    public ChannelReader<ThuEmail> Reader => _kenh.Reader;

    public void Them(string den, string tieuDe, string noiDungHtml)
    {
        if (string.IsNullOrWhiteSpace(den)) return;
        _kenh.Writer.TryWrite(new ThuEmail(den.Trim(), tieuDe, noiDungHtml));
    }
}
