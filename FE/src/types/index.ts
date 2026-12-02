// Full ERP & Clinic Types for An Nhiên Y Quán

export interface Vitals {
  bp?: string;     // Huyết áp, e.g. "120/80"
  pulse?: string;  // Mạch, e.g. "85"
  temp?: string;   // Nhiệt độ, e.g. "36.5"
  weight?: string; // Cân nặng, e.g. "62"
  height?: string; // Chiều cao (cm)
  respiration?: string; // Nhịp thở (lần/phút)
}

export interface TuChan {
  vong?: string;   // Vọng chẩn (Sắc mặt, hình thể, lưỡi, rêu lưỡi...)
  van?: string;    // Văn chẩn (Tiếng nói, hơi thở, mùi vị...)
  vanAn?: string;  // Vấn chẩn (Hỏi bệnh sử, ăn uống, ngủ nghỉ...)
  thiet?: string;  // Thiết chẩn (Bắt mạch, sờ nắn các vùng đau...)
}

export interface PatientContact {
  name: string;
  relation: string;
  phone: string;
}

export interface PatientProcedure {
  id: string;
  name: string;
  price: number;
  date: string;
}

export interface PrescriptionItem {
  id?: string;
  name: string;
  qty: number;      // gam / thang
  unit: string;
  price: number;
}

export interface TimelineEntry {
  date: string;
  doctor: string;
  summary: string;
}

export interface PreviousVisit {
  id: string;
  date: string;
  doctor: string;
  diagnosis?: string;
  procedures?: string[];
  prescriptionCount: number;
  vitals?: Vitals;
  reason?: string;
}

export interface Patient {
  id: string;
  visitId?: string;
  visitCount?: number;
  queueTime?: string;
  name: string;
  yob: number;
  gender: 'Nam' | 'Nữ' | 'Khác';
  phone: string;
  bhyt?: string;
  address?: string;
  contact?: PatientContact;
  status: 'Đang khám' | 'Chờ khám' | 'Đã khám';
  symptom?: string;
  vitals: Vitals;
  tuChan: TuChan;
  diagnosis?: string;
  procedures: PatientProcedure[];
  prescription: PrescriptionItem[];
  packs?: number; // Số thang thuốc (mặc định 5 hoặc 7 thang)
  concoctionGuide?: string; // Cách sắc và uống thuốc
  timeline: TimelineEntry[];
  visitHistory?: PreviousVisit[];
}

export interface Procedure {
  id: string;
  code: string;
  name: string;
  price: number;
  desc?: string;
}

export interface Medicine {
  id: string;
  name: string;
  unit: string;
  price: number;
  costPrice?: number;
  stockQty: number; // tồn kho tính theo gam
  minStockAlert?: number;
  effect?: string;
  tasteProperty?: string; // Tính vị quy kinh
}

export interface MedicineLot {
  id: string;
  lotNumber: string;
  medicineId: string;
  medicineName: string;
  supplier: string;
  mfgDate: string;
  expDate: string;
  quantity: number;
  unit: string;
  status: 'VALID' | 'WARNING' | 'EXPIRED';
  receiptId?: string;
}

export interface StockInItem {
  medicineId: string;
  lotNumber: string;
  expDate: string;
  quantity: number;
  costPrice: number;
}

export interface StockMovement {
  id: string;
  date: string;
  type: 'IN' | 'OUT';
  reference: string;
  medicineName: string;
  lotNumber: string;
  quantity: number;
}

export interface StockInReceipt {
  id: string;
  code: string;
  supplierName: string;
  date: string;
  totalAmount: number;
  itemsCount: number;
  createdByName: string;
  note?: string;
  status?: 'DRAFT' | 'POSTED' | 'LEGACY';
  items?: StockInItem[];
}

export interface PresetFormula {
  id: string;
  name: string;
  source: string;
  effect: string;
  indications: string;
  items: {
    medicineName: string;
    qtyPerPack: number;
  }[];
}

export interface DispensingOrder {
  id: string;
  code: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  packs: number;
  totalGrams: number;
  totalAmount: number;
  status: 'CHO_BOC' | 'DANG_BOC' | 'DA_BOC' | 'DA_GIAO';
  createdAt: string;
  pharmacist?: string;
  items: {
    medicineName: string;
    qtyPerPack: number;
    totalQty: number;
    checked?: boolean;
  }[];
  guide?: string;
}

export interface Appointment {
  id: string;
  code: string;
  patientName: string;
  phone: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  reason: string;
  status: 'CHO_KHAM' | 'DANG_KHAM' | 'HOAN_THANH' | 'DA_HUY';
}

export interface Invoice {
  id: string;
  code: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  examFee: number;
  procedureFee: number;
  medicineFee: number;
  discount: number;
  total: number;
  status: 'CHUA_THANH_TOAN' | 'DA_THANH_TOAN' | 'HOAN_TIEN';
  paymentMethod?: 'CASH' | 'VIETQR' | 'POS';
  paidAt?: string;
  createdAt: string;
}

export interface Staff {
  id: string;
  code: string;
  name: string;
  role: string;
  roleCode: 'ADMIN' | 'DOCTOR' | 'PHARMACIST' | 'RECEPTIONIST';
  specialty?: string;
  licenseNumber?: string;
  phone: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface ClinicSetting {
  name: string;
  address: string;
  phone: string;
  email: string;
  taxCode: string;
  licenseNumber: string;
  defaultExamFee: number;
  enableAutoDispense: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  action: string;
  target: string;
  detail: string;
}

export interface RecentActivity {
  id: string;
  time: string;
  text: string;
  type?: 'patient' | 'procedure' | 'prescription' | 'billing' | 'dispense';
}

export interface AppUser {
  username: string;
  name: string;
  role: 'doctor' | 'receptionist' | 'admin' | 'pharmacist';
  roles?: string[];
  staffId?: string | null;
}

// ERD Compatibility Types
export interface DuocLieu {
  id: string;
  ma_duoc_lieu: string;
  ten_duoc_lieu: string;
  ten_khoa_hoc?: string;
  bo_phan_dung?: string;
  tinh_vi_quy_kinh?: string;
  cong_dung?: string;
  don_vi_tinh: string;
  gia_nhap: number;
  gia_ban: number;
  ton_kho: number;
}

export interface BenhNhan {
  id: string;
  ma_benh_nhan: string;
  ho_ten: string;
  ngay_sinh: string;
  gioi_tinh: 'NAM' | 'NU' | 'KHAC';
  so_dien_thoai: string;
  dia_chi?: string;
  tien_su_benh?: string;
  di_ung?: string;
  created_at: string;
}
