export interface ISinhVienDTO {
  maSV: string;
  hoTen: string;
  email: string;
  maLop: string;
}

export interface ICreateSinhVienDTO {
  maSV: string;
  hoTen: string;
  email: string;
  maLop: string;
}

export interface IUpdateSinhVienDTO {
  hoTen?: string;
  email?: string;
  maLop?: string;
}
