import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';

dotenv.config();

const dbHost = process.env.DB_HOST ?? '127.0.0.1';
const dbPort = Number(process.env.DB_PORT ?? 1433);
const dbName = process.env.DB_NAME ?? 'QuanLySinhVienDB';
const dbUser = process.env.DB_USER ?? '';
const dbPass = process.env.DB_PASS ?? '';

export const sequelize = new Sequelize(dbName, dbUser, dbPass, {
  host: dbHost,
  port: dbPort,
  dialect: 'mssql',
  logging: false,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});
