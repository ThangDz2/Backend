import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';
import { ISinhVienDTO } from '../dtos/sinhVien.dto.js';

export class SinhVien extends Model<ISinhVienDTO> implements ISinhVienDTO {
  declare maSV: string;
  declare hoTen: string;
  declare email: string;
  declare maLop: string;
}

SinhVien.init(
  {
    maSV: {
      type: DataTypes.STRING(5),
      primaryKey: true,
      allowNull: false,
      field: 'maSV',
    },
    hoTen: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: 'hoTen',
    },
    email: {
      type: DataTypes.STRING(254),
      allowNull: false,
      field: 'email',
    },
    maLop: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'maLop',
    },
  },
  {
    sequelize,
    tableName: 'SinhVien',
    schema: 'dbo',
    timestamps: false,
  }
);
