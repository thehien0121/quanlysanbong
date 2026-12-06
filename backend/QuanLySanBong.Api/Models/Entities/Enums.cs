namespace QuanLySanBong.Api.Models.Entities;

/// <summary>Trạng thái hoạt động của sân.</summary>
public enum TrangThaiSan
{
    HoatDong,
    BaoTri,
    NgungHoatDong
}

/// <summary>Vòng đời của đơn đặt sân (xem sơ đồ trạng thái – thiết kế mục 4.1).</summary>
public enum TrangThaiDatSan
{
    ChoXacNhan,
    DaXacNhan,
    DaNhanSan,
    HoanThanh,
    DaHuy,
    KhongDen
}

/// <summary>Nguồn tạo đơn.</summary>
public enum NguonDat
{
    Online,
    TaiQuay
}

/// <summary>Hình thức thanh toán khi lập hóa đơn.</summary>
public enum HinhThucThanhToan
{
    TienMat,
    ChuyenKhoan
}
