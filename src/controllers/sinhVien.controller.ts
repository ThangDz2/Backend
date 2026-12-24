import { NextFunction, Request, Response } from 'express';
import {
  capNhatSinhVien,
  layDanhSachSinhVien,
  laySinhVienTheoMa,
  taoSinhVienMoi,
  xoaSinhVien,
} from '../services/sinhVien.service.js';

export const getDanhSachSinhVien = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { maLop, tuKhoa } = req.query;
    const ds = await layDanhSachSinhVien({
      maLop: typeof maLop === 'string' ? maLop : undefined,
      tuKhoa: typeof tuKhoa === 'string' ? tuKhoa : undefined,
    });

    res.status(200).json({
      success: true,
      message: `Thành công (${ds.length} sinh viên)`,
      data: ds,
    });
  } catch (error) {
    next(error);
  }
};

export const getChiTietSinhVien = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const maSV = String(req.params.maSV);
    const sv = await laySinhVienTheoMa(maSV);

    res.status(200).json({
      success: true,
      message: 'Lấy thông tin sinh viên thành công',
      data: sv,
    });
  } catch (error) {
    next(error);
  }
};

export const postTaoSinhVien = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const svMoi = await taoSinhVienMoi(req.body);

    res.status(201).json({
      success: true,
      message: 'Thêm sinh viên mới thành công',
      data: svMoi,
    });
  } catch (error) {
    next(error);
  }
};

export const putCapNhatSinhVien = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const maSV = String(req.params.maSV);
    const svCapNhat = await capNhatSinhVien(maSV, req.body);

    res.status(200).json({
      success: true,
      message: 'Cập nhật thông tin sinh viên thành công',
      data: svCapNhat,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteXoaSinhVien = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const maSV = String(req.params.maSV);
    const svDaXoa = await xoaSinhVien(maSV);

    res.status(200).json({
      success: true,
      message: `Đã xóa sinh viên '${svDaXoa.maSV}' thành công`,
      data: svDaXoa,
    });
  } catch (error) {
    next(error);
  }
};
