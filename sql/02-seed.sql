-- 02-seed.sql
-- Nạp dữ liệu mẫu SV001, SV002 (UTF-8, chạy lại không trùng, không DROP)

USE [QuanLySinhVienDB];
GO

IF NOT EXISTS (SELECT 1 FROM [dbo].[SinhVien] WHERE [maSV] = 'SV001')
BEGIN
    INSERT INTO [dbo].[SinhVien] ([maSV], [hoTen], [email], [maLop])
    VALUES ('SV001', N'Minh Nhật', N'a@ex.com', N'25CT114');
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[SinhVien] WHERE [maSV] = 'SV002')
BEGIN
    INSERT INTO [dbo].[SinhVien] ([maSV], [hoTen], [email], [maLop])
    VALUES ('SV002', N'Nguyễn Thảo Vy', N'vy.nt@lhu.edu.vn', N'25CT114');
END
GO

SELECT [maSV], [hoTen], [email], [maLop]
FROM [dbo].[SinhVien]
ORDER BY [maSV] ASC;
GO
