using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace QuanLySanBong.Api.Common;

/// <summary>Đọc/ghi TimeOnly theo định dạng "HH:mm" (VD "17:30").</summary>
public class TimeOnlyJsonConverter : JsonConverter<TimeOnly>
{
    private const string DinhDang = "HH:mm";

    public override TimeOnly Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var chuoi = reader.GetString();
        if (TimeOnly.TryParseExact(chuoi, DinhDang, CultureInfo.InvariantCulture, DateTimeStyles.None, out var gio)
            || TimeOnly.TryParse(chuoi, CultureInfo.InvariantCulture, out gio))
        {
            return gio;
        }
        throw new JsonException($"Giờ không hợp lệ: '{chuoi}'. Định dạng đúng: HH:mm");
    }

    public override void Write(Utf8JsonWriter writer, TimeOnly value, JsonSerializerOptions options)
        => writer.WriteStringValue(value.ToString(DinhDang, CultureInfo.InvariantCulture));
}
