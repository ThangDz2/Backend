import { Request, Response, NextFunction } from 'express';

/**
 * Middleware ghi log mỗi request đi qua server (theo tài liệu Express & API).
 */
export const loggerMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const thoiGian = new Date().toLocaleTimeString('vi-VN');
  console.log(`[${thoiGian}] [${req.method}] ${req.originalUrl}`);
  next();
};
