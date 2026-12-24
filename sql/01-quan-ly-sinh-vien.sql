-- 01-quan-ly-sinh-vien.sql
-- Tạo database QuanLySinhVienDB và bảng dbo.SinhVien (UTF-8, chạy lại an toàn, không DROP)

IF DB_ID(N'QuanLySinhVienDB') IS NULL
BEGIN
    CREATE DATABASE [QuanLySinhVienDB];
END
GO

USE [QuanLySinhVienDB];
GO

IF OBJECT_ID(N'dbo.SinhVien', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[SinhVien] (
        [maSV]  VARCHAR(5)    NOT NULL,
        [hoTen] NVARCHAR(150) NOT NULL,
        [email] NVARCHAR(254) NOT NULL,
        [maLop] NVARCHAR(50)  NOT NULL,
        CONSTRAINT [PK_SinhVien] PRIMARY KEY CLUSTERED ([maSV] ASC)
    );
END
GO
