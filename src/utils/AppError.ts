/**
 * Lớp lỗi chuẩn dùng trong toàn bộ ứng dụng Express.
 * Khi Service/Controller ném AppError, errorMiddleware sẽ bắt và trả JSON gọn gàng.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
