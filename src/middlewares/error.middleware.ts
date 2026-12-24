import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError.js';

/**
 * Middleware xử lý lỗi tập trung — đặt ở cuối chuỗi app.use() trong server.ts.
 */
export const errorMiddleware = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
    });
    return;
  }

  // Lỗi cú pháp JSON khi client gửi body không hợp lệ
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      success: false,
      message: 'Dữ liệu JSON gửi lên không hợp lệ',
      data: null,
    });
    return;
  }

  console.error('❌ Lỗi hệ thống (500):', err);
  res.status(500).json({
    success: false,
    message: 'Lỗi hệ thống phía Server (500 Internal Server Error)',
    data: null,
  });
};
