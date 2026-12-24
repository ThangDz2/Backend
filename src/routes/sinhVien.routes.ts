import { Router } from 'express';
import {
  deleteXoaSinhVien,
  getChiTietSinhVien,
  getDanhSachSinhVien,
  postTaoSinhVien,
  putCapNhatSinhVien,
} from '../controllers/sinhVien.controller.js';

const router = Router();

router.get('/', getDanhSachSinhVien);
router.get('/:maSV', getChiTietSinhVien);
router.post('/', postTaoSinhVien);
router.put('/:maSV', putCapNhatSinhVien);
router.delete('/:maSV', deleteXoaSinhVien);

export default router;
