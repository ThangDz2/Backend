import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { sequelize } from './config/database.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { loggerMiddleware } from './middlewares/logger.middleware.js';
import sinhVienRoutes from './routes/sinhVien.routes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');

// 1. Middleware dùng chung
app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);

// 2. Phục vụ trang Test API kiểu Postman tại http://localhost:5000/
app.use(express.static(publicDir));

// 3. Health check
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server Quản lý Sinh viên đang hoạt động bình thường',
    data: {
      service: 'student-management-api',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

// 4. Gắn Route tài nguyên Sinh viên (tiền tố '/api/v1/sinh-vien')
app.use('/api/v1/sinh-vien', sinhVienRoutes);

// 5. Xử lý 404 khi gọi sai đường dẫn API
app.use('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}`,
    data: null,
  });
});

// 6. Middleware gom lỗi tập trung (luôn đặt cuối cùng)
app.use(errorMiddleware);

const start = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('✅ SQL Server kết nối thành công.');

    app.listen(PORT, () => {
      console.log(`🚀 API running at http://localhost:${PORT}`);
      console.log(`🧪 Trang Test API (Postman Mini): http://localhost:${PORT}/`);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`❌ Không thể kết nối SQL Server, dừng khởi động API: ${message}`);
    process.exit(1);
  }
};

void start();
