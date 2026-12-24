import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

interface IDbNameRow {
  dbName: string;
}

interface ISinhVienRow {
  maSV: string;
  hoTen: string;
  email: string;
  maLop: string;
}

const checkDb = async (): Promise<void> => {
  try {
    await sequelize.authenticate();

    const [dbRow] = await sequelize.query<IDbNameRow>('SELECT DB_NAME() AS dbName', {
      type: QueryTypes.SELECT,
    });
    const rows = await sequelize.query<ISinhVienRow>(
      'SELECT [maSV], [hoTen], [email], [maLop] FROM [dbo].[SinhVien] ORDER BY [maSV] ASC',
      { type: QueryTypes.SELECT }
    );

    console.log(
      `[OK] Kết nối SQL Server thành công — Database: ${dbRow?.dbName ?? 'UNKNOWN'}, số dòng dbo.SinhVien: ${rows.length}`
    );
    for (const row of rows) {
      console.log(`  - ${row.maSV} | ${row.hoTen} | ${row.email} | ${row.maLop}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ERROR] Kiểm tra kết nối SQL Server thất bại: ${message}`);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

void checkDb();
