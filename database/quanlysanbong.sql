CREATE TABLE IF NOT EXISTS `__EFMigrationsHistory` (
    `MigrationId` varchar(150) CHARACTER SET utf8mb4 NOT NULL,
    `ProductVersion` varchar(32) CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK___EFMigrationsHistory` PRIMARY KEY (`MigrationId`)
) CHARACTER SET=utf8mb4;

START TRANSACTION;
DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    ALTER DATABASE CHARACTER SET utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetRoles` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `Name` varchar(256) CHARACTER SET utf8mb4 NULL,
        `NormalizedName` varchar(256) CHARACTER SET utf8mb4 NULL,
        `ConcurrencyStamp` longtext CHARACTER SET utf8mb4 NULL,
        CONSTRAINT `PK_AspNetRoles` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetUsers` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `HoTen` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `NgayTao` datetime(6) NOT NULL,
        `UserName` varchar(256) CHARACTER SET utf8mb4 NULL,
        `NormalizedUserName` varchar(256) CHARACTER SET utf8mb4 NULL,
        `Email` varchar(256) CHARACTER SET utf8mb4 NULL,
        `NormalizedEmail` varchar(256) CHARACTER SET utf8mb4 NULL,
        `EmailConfirmed` tinyint(1) NOT NULL,
        `PasswordHash` longtext CHARACTER SET utf8mb4 NULL,
        `SecurityStamp` longtext CHARACTER SET utf8mb4 NULL,
        `ConcurrencyStamp` longtext CHARACTER SET utf8mb4 NULL,
        `PhoneNumber` varchar(15) CHARACTER SET utf8mb4 NULL,
        `PhoneNumberConfirmed` tinyint(1) NOT NULL,
        `TwoFactorEnabled` tinyint(1) NOT NULL,
        `LockoutEnd` datetime(6) NULL,
        `LockoutEnabled` tinyint(1) NOT NULL,
        `AccessFailedCount` int NOT NULL,
        CONSTRAINT `PK_AspNetUsers` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `CauHinh` (
        `Khoa` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `GiaTri` varchar(500) CHARACTER SET utf8mb4 NOT NULL,
        `MoTa` varchar(255) CHARACTER SET utf8mb4 NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_CauHinh` PRIMARY KEY (`Khoa`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `KhungGio` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `GioBatDau` time(6) NOT NULL,
        `GioKetThuc` time(6) NOT NULL,
        `KichHoat` tinyint(1) NOT NULL,
        `NgayTao` datetime(6) NOT NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiTaoId` int NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_KhungGio` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `LoaiSan` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `TenLoai` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `SoNguoiMoiDoi` int NOT NULL,
        `MoTa` varchar(255) CHARACTER SET utf8mb4 NULL,
        `NgayTao` datetime(6) NOT NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiTaoId` int NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_LoaiSan` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_LoaiSan_SoNguoiMoiDoi` CHECK (`SoNguoiMoiDoi` > 0)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetRoleClaims` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `RoleId` int NOT NULL,
        `ClaimType` longtext CHARACTER SET utf8mb4 NULL,
        `ClaimValue` longtext CHARACTER SET utf8mb4 NULL,
        CONSTRAINT `PK_AspNetRoleClaims` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_AspNetRoleClaims_AspNetRoles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `AspNetRoles` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetUserClaims` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `UserId` int NOT NULL,
        `ClaimType` longtext CHARACTER SET utf8mb4 NULL,
        `ClaimValue` longtext CHARACTER SET utf8mb4 NULL,
        CONSTRAINT `PK_AspNetUserClaims` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_AspNetUserClaims_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetUserLogins` (
        `LoginProvider` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
        `ProviderKey` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
        `ProviderDisplayName` longtext CHARACTER SET utf8mb4 NULL,
        `UserId` int NOT NULL,
        CONSTRAINT `PK_AspNetUserLogins` PRIMARY KEY (`LoginProvider`, `ProviderKey`),
        CONSTRAINT `FK_AspNetUserLogins_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetUserRoles` (
        `UserId` int NOT NULL,
        `RoleId` int NOT NULL,
        CONSTRAINT `PK_AspNetUserRoles` PRIMARY KEY (`UserId`, `RoleId`),
        CONSTRAINT `FK_AspNetUserRoles_AspNetRoles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `AspNetRoles` (`Id`) ON DELETE CASCADE,
        CONSTRAINT `FK_AspNetUserRoles_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `AspNetUserTokens` (
        `UserId` int NOT NULL,
        `LoginProvider` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
        `Name` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
        `Value` longtext CHARACTER SET utf8mb4 NULL,
        CONSTRAINT `PK_AspNetUserTokens` PRIMARY KEY (`UserId`, `LoginProvider`, `Name`),
        CONSTRAINT `FK_AspNetUserTokens_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `KhachHang` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `HoTen` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `SoDienThoai` varchar(15) CHARACTER SET utf8mb4 NOT NULL,
        `Email` varchar(100) CHARACTER SET utf8mb4 NULL,
        `NguoiDungId` int NULL,
        `GhiChu` varchar(255) CHARACTER SET utf8mb4 NULL,
        `NgayTao` datetime(6) NOT NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiTaoId` int NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_KhachHang` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_KhachHang_AspNetUsers_NguoiDungId` FOREIGN KEY (`NguoiDungId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE SET NULL
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `RefreshToken` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `NguoiDungId` int NOT NULL,
        `TokenHash` varchar(128) CHARACTER SET utf8mb4 NOT NULL,
        `HetHan` datetime(6) NOT NULL,
        `NgayTao` datetime(6) NOT NULL,
        `ThuHoiLuc` datetime(6) NULL,
        CONSTRAINT `PK_RefreshToken` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_RefreshToken_AspNetUsers_NguoiDungId` FOREIGN KEY (`NguoiDungId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `San` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `TenSan` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `LoaiSanId` int NOT NULL,
        `GiaThue` decimal(12,0) NOT NULL,
        `MoTa` text CHARACTER SET utf8mb4 NULL,
        `TrangThai` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `NgayTao` datetime(6) NOT NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiTaoId` int NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_San` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_San_GiaThue` CHECK (`GiaThue` >= 0),
        CONSTRAINT `FK_San_LoaiSan_LoaiSanId` FOREIGN KEY (`LoaiSanId`) REFERENCES `LoaiSan` (`Id`) ON DELETE RESTRICT
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `DatSan` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `MaDon` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `KhachHangId` int NOT NULL,
        `SanId` int NOT NULL,
        `NgayDa` date NOT NULL,
        `TongTien` decimal(12,0) NOT NULL,
        `TienCoc` decimal(12,0) NOT NULL DEFAULT 0.0,
        `TrangThai` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `NguonDat` varchar(10) CHARACTER SET utf8mb4 NOT NULL,
        `GhiChu` varchar(255) CHARACTER SET utf8mb4 NULL,
        `NguoiXacNhanId` int NULL,
        `ThoiGianXacNhan` datetime(6) NULL,
        `ThoiGianNhanSan` datetime(6) NULL,
        `NguoiHuyId` int NULL,
        `ThoiGianHuy` datetime(6) NULL,
        `LyDoHuy` varchar(255) CHARACTER SET utf8mb4 NULL,
        `NgayTao` datetime(6) NOT NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiTaoId` int NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_DatSan` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_DatSan_TienCoc` CHECK (`TienCoc` >= 0 AND `TienCoc` <= `TongTien`),
        CONSTRAINT `CK_DatSan_TongTien` CHECK (`TongTien` >= 0),
        CONSTRAINT `FK_DatSan_KhachHang_KhachHangId` FOREIGN KEY (`KhachHangId`) REFERENCES `KhachHang` (`Id`) ON DELETE RESTRICT,
        CONSTRAINT `FK_DatSan_San_SanId` FOREIGN KEY (`SanId`) REFERENCES `San` (`Id`) ON DELETE RESTRICT
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `HinhAnhSan` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `SanId` int NOT NULL,
        `DuongDan` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
        `LaAnhDaiDien` tinyint(1) NOT NULL,
        `ThuTu` int NOT NULL,
        `NgayTao` datetime(6) NOT NULL,
        CONSTRAINT `PK_HinhAnhSan` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_HinhAnhSan_San_SanId` FOREIGN KEY (`SanId`) REFERENCES `San` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `ChiTietDatSan` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `DatSanId` int NOT NULL,
        `KhungGioId` int NOT NULL,
        `SanId` int NOT NULL,
        `NgayDa` date NOT NULL,
        `DonGia` decimal(12,0) NOT NULL,
        `ConHieuLuc` tinyint(1) NULL,
        CONSTRAINT `PK_ChiTietDatSan` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_ChiTietDatSan_DatSan_DatSanId` FOREIGN KEY (`DatSanId`) REFERENCES `DatSan` (`Id`) ON DELETE CASCADE,
        CONSTRAINT `FK_ChiTietDatSan_KhungGio_KhungGioId` FOREIGN KEY (`KhungGioId`) REFERENCES `KhungGio` (`Id`) ON DELETE RESTRICT,
        CONSTRAINT `FK_ChiTietDatSan_San_SanId` FOREIGN KEY (`SanId`) REFERENCES `San` (`Id`) ON DELETE RESTRICT
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE TABLE `HoaDon` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `MaHoaDon` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `DatSanId` int NOT NULL,
        `TongTien` decimal(12,0) NOT NULL,
        `TienCoc` decimal(12,0) NOT NULL,
        `SoTienThanhToan` decimal(12,0) NOT NULL,
        `HinhThucThanhToan` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `GhiChu` varchar(255) CHARACTER SET utf8mb4 NULL,
        `NhanVienId` int NOT NULL,
        `NgayLap` datetime(6) NOT NULL,
        `NgayTao` datetime(6) NOT NULL,
        `NgayCapNhat` datetime(6) NULL,
        `NguoiTaoId` int NULL,
        `NguoiCapNhatId` int NULL,
        CONSTRAINT `PK_HoaDon` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_HoaDon_SoTien` CHECK (`SoTienThanhToan` >= 0),
        CONSTRAINT `FK_HoaDon_AspNetUsers_NhanVienId` FOREIGN KEY (`NhanVienId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE RESTRICT,
        CONSTRAINT `FK_HoaDon_DatSan_DatSanId` FOREIGN KEY (`DatSanId`) REFERENCES `DatSan` (`Id`) ON DELETE RESTRICT
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_AspNetRoleClaims_RoleId` ON `AspNetRoleClaims` (`RoleId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `RoleNameIndex` ON `AspNetRoles` (`NormalizedName`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_AspNetUserClaims_UserId` ON `AspNetUserClaims` (`UserId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_AspNetUserLogins_UserId` ON `AspNetUserLogins` (`UserId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_AspNetUserRoles_RoleId` ON `AspNetUserRoles` (`RoleId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `EmailIndex` ON `AspNetUsers` (`NormalizedEmail`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `UserNameIndex` ON `AspNetUsers` (`NormalizedUserName`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_ChiTietDatSan_DatSanId` ON `ChiTietDatSan` (`DatSanId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_ChiTietDatSan_KhungGioId` ON `ChiTietDatSan` (`KhungGioId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `UX_ChiTietDatSan_ChongTrungLich` ON `ChiTietDatSan` (`SanId`, `NgayDa`, `KhungGioId`, `ConHieuLuc`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_DatSan_KhachHangId` ON `DatSan` (`KhachHangId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_DatSan_MaDon` ON `DatSan` (`MaDon`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_DatSan_NgayDa_TrangThai` ON `DatSan` (`NgayDa`, `TrangThai`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_DatSan_SanId` ON `DatSan` (`SanId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_HinhAnhSan_SanId` ON `HinhAnhSan` (`SanId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_HoaDon_DatSanId` ON `HoaDon` (`DatSanId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_HoaDon_MaHoaDon` ON `HoaDon` (`MaHoaDon`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_HoaDon_NgayLap` ON `HoaDon` (`NgayLap`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_HoaDon_NhanVienId` ON `HoaDon` (`NhanVienId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_KhachHang_NguoiDungId` ON `KhachHang` (`NguoiDungId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_KhachHang_SoDienThoai` ON `KhachHang` (`SoDienThoai`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_KhungGio_GioBatDau` ON `KhungGio` (`GioBatDau`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_LoaiSan_TenLoai` ON `LoaiSan` (`TenLoai`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_RefreshToken_NguoiDungId` ON `RefreshToken` (`NguoiDungId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_RefreshToken_TokenHash` ON `RefreshToken` (`TokenHash`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE INDEX `IX_San_LoaiSanId` ON `San` (`LoaiSanId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    CREATE UNIQUE INDEX `IX_San_TenSan` ON `San` (`TenSan`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261206142935_KhoiTao') THEN

    INSERT INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`)
    VALUES ('20261206142935_KhoiTao', '9.0.23');

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

COMMIT;

