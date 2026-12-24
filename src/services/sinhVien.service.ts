import { Op, UniqueConstraintError, WhereOptions } from 'sequelize';
import {
  ICreateSinhVienDTO,
  ISinhVienDTO,
  IUpdateSinhVienDTO,
} from '../dtos/sinhVien.dto.js';
import { SinhVien } from '../models/SinhVien.js';
import { AppError } from '../utils/AppError.js';

export interface IBoLocSinhVien {
  maLop?: string;
  tuKhoa?: string;
}

const toDTO = (row: SinhVien): ISinhVienDTO => ({
  maSV: row.maSV,
  hoTen: row.hoTen,
  email: row.email,
  maLop: row.maLop,
});

const isDuplicateKeyError = (error: unknown): boolean => {
  if (error instanceof UniqueConstraintError) {
    return true;
  }
  if (error && typeof error === 'object' && 'original' in error) {
    const original = (error as { original?: { number?: number } }).original;
    return original?.number === 2627 || original?.number === 2601;
  }
  return false;
};

export const layDanhSachSinhVien = async (
  boLoc: IBoLocSinhVien = {}
): Promise<ISinhVienDTO[]> => {
  const whereClause: WhereOptions<ISinhVienDTO> = {};

  if (boLoc.maLop && boLoc.maLop.trim()) {
    whereClause.maLop = boLoc.maLop.trim().toUpperCase();
  }

  if (boLoc.tuKhoa && boLoc.tuKhoa.trim()) {
    const kw = `%${boLoc.tuKhoa.trim()}%`;
    Object.assign(whereClause, {
      [Op.or]: [
        { maSV: { [Op.like]: kw } },
        { hoTen: { [Op.like]: kw } },
        { email: { [Op.like]: kw } },
        { maLop: { [Op.like]: kw } },
      ],
    });
  }

  const rows = await SinhVien.findAll({
    where: whereClause,
    order: [['maSV', 'ASC']],
  });

  return rows.map(toDTO);
};

export const laySinhVienTheoMa = async (maSV: string): Promise<ISinhVienDTO> => {
  const maChuan = maSV.trim().toUpperCase();
  const sv = await SinhVien.findByPk(maChuan);
  if (!sv) {
    throw new AppError(`Không tìm thấy sinh viên có mã '${maSV}'`, 404);
  }
  return toDTO(sv);
};

export const taoSinhVienMoi = async (
  payload: ICreateSinhVienDTO
): Promise<ISinhVienDTO> => {
  if (!payload || !payload.maSV || !payload.hoTen || !payload.email || !payload.maLop) {
    throw new AppError('Thiếu thông tin bắt buộc: maSV, hoTen, email, maLop', 400);
  }

  const maChuan = payload.maSV.trim().toUpperCase();
  const hoTenChuan = payload.hoTen.trim();
  const emailChuan = payload.email.trim().toLowerCase();
  const maLopChuan = payload.maLop.trim().toUpperCase();

  if (!maChuan || !hoTenChuan || !emailChuan || !maLopChuan) {
    throw new AppError('Thiếu thông tin bắt buộc: maSV, hoTen, email, maLop', 400);
  }

  if (maChuan.length > 5) {
    throw new AppError('Mã sinh viên không được vượt quá 5 ký tự', 400);
  }
  if (hoTenChuan.length > 150) {
    throw new AppError('Họ tên không được vượt quá 150 ký tự', 400);
  }
  if (emailChuan.length > 254) {
    throw new AppError('Email không được vượt quá 254 ký tự', 400);
  }
  if (maLopChuan.length > 50) {
    throw new AppError('Mã lớp không được vượt quá 50 ký tự', 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailChuan)) {
    throw new AppError('Địa chỉ email không hợp lệ', 400);
  }

  const trungMa = await SinhVien.findByPk(maChuan);
  if (trungMa) {
    throw new AppError(`Mã sinh viên '${maChuan}' đã tồn tại`, 409);
  }

  const trungEmail = await SinhVien.findOne({ where: { email: emailChuan } });
  if (trungEmail) {
    throw new AppError(`Email '${emailChuan}' đã được sử dụng`, 409);
  }

  const svMoi: ISinhVienDTO = {
    maSV: maChuan,
    hoTen: hoTenChuan,
    email: emailChuan,
    maLop: maLopChuan,
  };

  try {
    const created = await SinhVien.create(svMoi);
    return toDTO(created);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(`Mã sinh viên '${maChuan}' đã tồn tại`, 409);
    }
    throw error;
  }
};

export const capNhatSinhVien = async (
  maSV: string,
  payload: IUpdateSinhVienDTO
): Promise<ISinhVienDTO> => {
  const maChuan = maSV.trim().toUpperCase();
  const sv = await SinhVien.findByPk(maChuan);
  if (!sv) {
    throw new AppError(`Không tìm thấy sinh viên có mã '${maSV}'`, 404);
  }

  const updates: IUpdateSinhVienDTO = {};

  if (payload.email !== undefined) {
    const emailMoi = payload.email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailMoi) || emailMoi.length > 254) {
      throw new AppError('Địa chỉ email không hợp lệ', 400);
    }
    const trungEmail = await SinhVien.findOne({
      where: {
        email: emailMoi,
        maSV: { [Op.ne]: sv.maSV },
      },
    });
    if (trungEmail) {
      throw new AppError(`Email '${emailMoi}' đã thuộc về sinh viên khác`, 409);
    }
    updates.email = emailMoi;
  }

  if (payload.hoTen !== undefined) {
    const hoTenMoi = payload.hoTen.trim();
    if (!hoTenMoi) {
      throw new AppError('Họ tên không được để trống', 400);
    }
    if (hoTenMoi.length > 150) {
      throw new AppError('Họ tên không được vượt quá 150 ký tự', 400);
    }
    updates.hoTen = hoTenMoi;
  }

  if (payload.maLop !== undefined) {
    const maLopMoi = payload.maLop.trim().toUpperCase();
    if (!maLopMoi) {
      throw new AppError('Mã lớp không được để trống', 400);
    }
    if (maLopMoi.length > 50) {
      throw new AppError('Mã lớp không được vượt quá 50 ký tự', 400);
    }
    updates.maLop = maLopMoi;
  }

  await sv.update(updates);
  return toDTO(sv);
};

export const xoaSinhVien = async (maSV: string): Promise<ISinhVienDTO> => {
  const maChuan = maSV.trim().toUpperCase();
  const sv = await SinhVien.findByPk(maChuan);
  if (!sv) {
    throw new AppError(`Không tìm thấy sinh viên có mã '${maSV}' để xóa`, 404);
  }
  const daXoa = toDTO(sv);
  await sv.destroy();
  return daXoa;
};
