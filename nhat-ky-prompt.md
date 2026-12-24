# Nhật ký thực hiện Prompt CTCO — Chương 3 (SQL Server & Sequelize ORM)

> Lưu ý bảo mật: Tài liệu này không chứa mật khẩu hay chuỗi bí mật. Thông tin đăng nhập thật chỉ nằm trong `.env` (đã được `.gitignore` loại trừ).

## 1. Tóm tắt các bước đã thực hiện (Phần A)

| Bước | Nội dung | Tệp tạo/sửa | Trạng thái |
|---|---|---|---|
| B1 | Kiểm tra SQL Server local (`MSSQLSERVER`, `127.0.0.1:1433`, Mixed Mode), tạo DB `QuanLySinhVienDB`, bảng `dbo.SinhVien`, nạp `SV001`, `SV002` (UTF-8, không trùng), tạo login app `sv_app` quyền tối thiểu trên `dbo.SinhVien`. | `sql/01-quan-ly-sinh-vien.sql`, `sql/02-seed.sql` | Đạt |
| B2 | Cài `sequelize@6`, `tedious@18` (tương thích Node 20.14.0), tạo cấu hình Sequelize đọc `.env`, cập nhật `.env.example`. | `package.json`, `package-lock.json`, `.env.example`, `src/config/database.ts` | Đạt |
| B3 | Tạo script kiểm tra kết nối độc lập gọi `authenticate()`, `SELECT DB_NAME()`, đọc `dbo.SinhVien` và đóng kết nối sạch. | `src/scripts/check-db.ts` | Đạt |
| B4 | Tạo Model `SinhVien` (`tableName: 'SinhVien'`, `schema: 'dbo'`, `timestamps: false`, khóa chính `maSV`), chuyển Service bỏ mảng RAM sang `async` dùng Sequelize (`findAll`, `findByPk`, `create`, `update`, `destroy`), giữ DTO 4 trường và lỗi `409`/`400`/`404`. | `src/models/SinhVien.ts`, `src/services/sinhVien.service.ts` | Đạt |
| B5 | Thêm `async`/`await` + `try/catch -> next(error)` trong Controller (bắt buộc với Express 4), sửa `server.ts` gọi `await sequelize.authenticate()` trước `app.listen()`, không gọi `sequelize.sync()`. Giữ nguyên `routes/sinhVien.routes.ts` và `dtos/sinhVien.dto.ts`. | `src/controllers/sinhVien.controller.ts`, `src/server.ts` | Đạt |
| B6 | Build TypeScript, chạy API thật, kiểm chứng `POST SV003` -> SQL `SELECT` -> Restart Node.js -> `GET SV003`, kiểm tra ca trùng mã `409`, thiếu `hoTen` `400`, bổ sung request Postman Chương 3. | `Quản lý Sinh viên - Express REST API/*.request.yaml` | Đạt |

## 2. Điều đã phát hiện và sửa thực tế

1. **Tương thích `tedious` với Node.js 20**: Bản `tedious@20` yêu cầu Node >= 22 và gây lỗi `Promise.withResolvers is not a function` khi chạy `check:db` trên Node `v20.14.0`. Đã hạ xuống `tedious@18` và kiểm chứng `npm run check:db` chạy thành công, thoát mã `0`.
2. **UTF-8 BOM trong `.env`**: Khi tạo `.env` bằng PowerShell 5.1, BOM đầu file có thể ảnh hưởng việc đọc biến đầu tiên (`PORT`). Đã ghi lại `.env` dạng UTF-8 không BOM.
3. **Express 4 và async handler**: Do dự án dùng `express@^4.21.2`, mọi hàm Controller `async` được bọc `try { ... } catch (error) { next(error); }` để lỗi `AppError` (400/404/409) đi đúng vào `errorMiddleware`.
4. **Cổng `5000` trên máy phòng lab**: Tiến trình `PdhLab.Client.exe` đang chiếm cổng `5000`, nên khi chạy kiểm thử thực tế đã đặt `PORT=5001` (vẫn giữ `PORT=5000` trong `.env.example` và `.env`).
5. **Quyền tài khoản `sv_app`**: Vì dự án Chương 2 đã có sẵn route `PUT /:maSV` và `DELETE /:maSV`, tài khoản `sv_app` được cấp `SELECT, INSERT, UPDATE, DELETE` chỉ trên đúng bảng `dbo.SinhVien` trong `QuanLySinhVienDB`.

## 3. Kết quả kiểm thử (T01–T07)

| Mã | Kiểm tra | Kết quả thực tế | Đạt |
|---|---|---|---|
| T01 | `02-seed.sql` chạy 2 lần + `SELECT` tiếng Việt | `SV001` (`Minh Nhật`), `SV002` (`Nguyễn Thảo Vy`), mỗi mã đúng 1 dòng, Unicode chuẩn (`ậ` = `U+1EAD`). | ✅ |
| T02 | `npm run check:db` | `[OK] Kết nối SQL Server thành công — Database: QuanLySinhVienDB, số dòng dbo.SinhVien: 2`, tự thoát mã `0`. | ✅ |
| T03 | `npm run build` | `0` lỗi TypeScript, biên dịch ra `dist/`. | ✅ |
| T04 | `GET /api/v1/sinh-vien` | HTTP `200`, khớp dữ liệu SQL Server. | ✅ |
| T05 | `POST SV003` -> Restart Node.js -> `GET /api/v1/sinh-vien/SV003` | `POST` trả `201`, SQL Server thấy `SV003` (`Ngọc Mai`), sau khi tắt & khởi động lại server `GET SV003` vẫn trả `200`. | ✅ |
| T06 | `POST SV003` lần 2 (trùng mã) | HTTP `409`, SQL Server vẫn chỉ có `1` dòng `SV003`. | ✅ |
| T07 | `POST` thiếu `hoTen` | HTTP `400`, SQL Server không lưu bản ghi lỗi. | ✅ |

## 4. Gợi ý trả lời nhanh 4 câu hỏi bảo vệ

1. **Vì sao `02-seed.sql` chạy lại không trùng?** Vì mỗi lệnh `INSERT` được bảo vệ bằng `IF NOT EXISTS (SELECT 1 FROM [dbo].[SinhVien] WHERE [maSV] = '...')` và cột `maSV` có khóa chính `PK_SinhVien`.
2. **Database Engine khác SSMS thế nào?** Database Engine (`MSSQLSERVER`) là dịch vụ lưu trữ và xử lý truy vấn SQL thật (tắt Node.js dữ liệu vẫn còn). SSMS chỉ là phần mềm giao diện (client) giúp người dùng kết nối vào Engine để xem bảng và chạy câu lệnh SQL.
3. **Vì sao Controller phải `await`?** Vì truy vấn SQL Server qua Sequelize là bất đồng bộ và trả về `Promise`. Nếu quên `await`, Express sẽ gửi đối tượng `Promise` rỗng (`data: {}`) trước khi dữ liệu từ DB kịp trả về.
4. **Bằng chứng nào cho thấy `SV003` đã lưu trong SQL Server?** Khi `POST SV003` trả `201`, truy vấn `SELECT * FROM dbo.SinhVien WHERE maSV = 'SV003'` trong SQL Server hiển thị dòng `Ngọc Mai`, và sau khi dừng hẳn tiến trình Node.js rồi chạy lại từ đầu, `GET /api/v1/sinh-vien/SV003` vẫn trả `200` với đúng dữ liệu đó.
