import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Patient,
  Procedure,
  Medicine,
  MedicineLot,
  StockMovement,
  StockInReceipt,
  PresetFormula,
  DispensingOrder,
  Appointment,
  Invoice,
  Staff,
  ClinicSetting,
  AuditLog,
  RecentActivity,
  AppUser,
  Vitals,
  TuChan,
  TimelineEntry,
  PreviousVisit,
} from '@/types';
import { message } from 'antd';
import apiClient from '@/services/apiClient';

// Mock Initial Data matching ERP/ERD
const initialPatients: Patient[] = [
  {
    id: 'BN023',
    name: 'Phạm Thanh Tú',
    yob: 1994,
    gender: 'Nam',
    phone: '0905123456',
    bhyt: 'DN40192837',
    address: 'Hải Châu, Đà Nẵng',
    contact: { name: 'Phạm Văn Hùng', relation: 'Bố ruột', phone: '0905999888' },
    status: 'Đang khám',
    symptom: 'Đau mỏi thắt lưng lan xuống chân',
    vitals: { bp: '120/80', pulse: '85', temp: '36.5', weight: '62', height: '170', respiration: '18' },
    tuChan: {
      vong: 'Sắc mặt bình thường, Rêu lưỡi trắng mỏng, Thể trạng trung bình',
      van: 'Tiếng nói bình thường, Không có mùi đặc biệt',
      vanAn: 'Đau mỏi lưng thắt lưng, Ăn uống bình thường, Ngủ tốt',
      thiet: 'Mạch trầm hoãn, Xương khớp mỏi thắt lưng',
    },
    diagnosis: 'Đau thần kinh tọa / Thấp khớp thể hàn',
    procedures: [{ id: 'P01', name: 'Điện châm + Ôn châm', price: 150000, date: '21/07/2026' }],
    prescription: [
      { name: 'Thục địa', qty: 12, unit: 'gam', price: 600 },
      { name: 'Đương quy', qty: 10, unit: 'gam', price: 500 },
      { name: 'Bạch thược', qty: 10, unit: 'gam', price: 450 },
      { name: 'Xuyên khung', qty: 8, unit: 'gam', price: 550 },
    ],
    packs: 5,
    concoctionGuide: 'Sắc 3 chén nước lấy 1 chén uống ấm sau ăn 30 phút. Sắc 2 nước/ngày.',
    timeline: [
      {
        date: '21/07/2026 09:30',
        doctor: 'Bs. Trương Văn Hà',
        summary:
          'Khám lâm sàng: Đau mỏi thắt lưng lan xuống chân. Chỉ định Điện châm và kê đơn bài thuốc Độc hoạt tang ký sinh gia giảm.',
      },
    ],
  },
  {
    id: 'BN024',
    name: 'Lê Thị Mai',
    yob: 1982,
    gender: 'Nữ',
    phone: '0988776655',
    bhyt: 'DN40283746',
    address: 'Sơn Trà, Đà Nẵng',
    status: 'Chờ khám',
    symptom: 'Mất ngủ, hoa mắt chóng mặt',
    vitals: { bp: '110/70', pulse: '78', temp: '36.8', weight: '54', height: '158', respiration: '17' },
    tuChan: { vong: '', van: '', vanAn: '', thiet: '' },
    diagnosis: '',
    procedures: [],
    prescription: [],
    packs: 7,
    timeline: [
      {
        date: '21/07/2026 10:15',
        doctor: 'Hệ thống',
        summary: 'Tiếp nhận bệnh nhân đăng ký khám BHYT.',
      },
    ],
  },
];

const initialAppointments: Appointment[] = [
  {
    id: 'AP01',
    code: 'LH-2026-001',
    patientName: 'Phạm Thanh Tú',
    phone: '0905123456',
    doctorId: 'NV01',
    doctorName: 'Bs. Trương Văn Hà',
    date: '2026-11-30',
    time: '08:30',
    reason: 'Tái khám đau thần kinh tọa, bắt mạch',
    status: 'DANG_KHAM',
  },
  {
    id: 'AP02',
    code: 'LH-2026-002',
    patientName: 'Lê Thị Mai',
    phone: '0988776655',
    doctorId: 'NV01',
    doctorName: 'Bs. Trương Văn Hà',
    date: '2026-11-30',
    time: '09:15',
    reason: 'Mất ngủ kéo dài, bốc hỏa tiền mãn kinh',
    status: 'CHO_KHAM',
  },
  {
    id: 'AP03',
    code: 'LH-2026-003',
    patientName: 'Trần Văn Long',
    phone: '0912445566',
    doctorId: 'NV02',
    doctorName: 'Bs. Nguyễn Minh Tuệ',
    date: '2026-11-30',
    time: '10:00',
    reason: 'Đau khớp gối, viêm đa khớp dạng thấp',
    status: 'CHO_KHAM',
  },
];

const initialProcedures: Procedure[] = [
  { id: 'P01', code: 'TC01', name: 'Điện châm toàn thân', price: 150000, desc: 'Kích thích huyệt vị bằng dòng điện xung' },
  { id: 'P02', code: 'TC02', name: 'Xoa bóp bấm huyệt trị liệu', price: 120000, desc: 'Thông kinh hoạt lạc, giảm đau cơ xương khớp' },
  { id: 'P03', code: 'TC03', name: 'Giác hơi / Cạo gió', price: 80000, desc: 'Giải cảm, tán hàn, thông kinh mạch' },
  { id: 'P04', code: 'TC04', name: 'Cấy chỉ catgut huyệt đạo', price: 350000, desc: 'Duy trì kích thích huyệt kéo dài' },
  { id: 'P05', code: 'TC05', name: 'Xông ngải cứu & Thủy châm', price: 180000, desc: 'Ôn kinh thông lạc, giảm đau kháng viêm' },
];

const initialMedicines: Medicine[] = [
  { id: 'M01', name: 'Thục địa', unit: 'gam', price: 600, costPrice: 400, stockQty: 8500, minStockAlert: 2000, effect: 'Bổ huyết, tư âm dưỡng thận', tasteProperty: 'Ngọt, hơi ấm. Quy kinh Can, Thận' },
  { id: 'M02', name: 'Đương quy', unit: 'gam', price: 500, costPrice: 350, stockQty: 1800, minStockAlert: 3000, effect: 'Bổ huyết, hoạt huyết, điều kinh', tasteProperty: 'Ngọt, cay, ấm. Quy kinh Can, Tâm, Tỳ' },
  { id: 'M03', name: 'Bạch thược', unit: 'gam', price: 450, costPrice: 300, stockQty: 6200, minStockAlert: 2000, effect: 'Liễm âm, dưỡng huyết, bình can', tasteProperty: 'Chua, đắng, hơi hàn. Quy kinh Can, Tỳ' },
  { id: 'M04', name: 'Xuyên khung', unit: 'gam', price: 550, costPrice: 380, stockQty: 9400, minStockAlert: 2500, effect: 'Hành khí hoạt huyết, khứ phong chỉ thống', tasteProperty: 'Cay, ấm. Quy kinh Can, Đởm, Tâm bào' },
  { id: 'M05', name: 'Đảng sâm', unit: 'gam', price: 700, costPrice: 500, stockQty: 1400, minStockAlert: 2000, effect: 'Bổ trung ích khí, sinh tân dưỡng huyết', tasteProperty: 'Ngọt, bình. Quy kinh Tỳ, Phế' },
  { id: 'M06', name: 'Bạch truật', unit: 'gam', price: 480, costPrice: 320, stockQty: 5500, minStockAlert: 2000, effect: 'Kiện tỳ ích khí, táo thấp lợi thủy', tasteProperty: 'Đắng, ngọt, ấm. Quy kinh Tỳ, Vị' },
  { id: 'M07', name: 'Phục linh', unit: 'gam', price: 400, costPrice: 280, stockQty: 7200, minStockAlert: 2000, effect: 'Lợi thủy thẩm thấp, kiện tỳ, an thần', tasteProperty: 'Ngọt, nhạt, bình. Quy kinh Tâm, Tỳ, Thận' },
  { id: 'M08', name: 'Cam thảo bắc', unit: 'gam', price: 350, costPrice: 220, stockQty: 4800, minStockAlert: 1500, effect: 'Ích khí bổ trung, hoãn cấp chỉ thống', tasteProperty: 'Ngọt, bình. Quy 12 kinh' },
];

const initialMedicineLots: MedicineLot[] = [
  { id: 'L01', lotNumber: 'LO-TD2026-01', medicineId: 'M01', medicineName: 'Thục địa', supplier: 'Công ty Dược Liệu TW1', mfgDate: '2026-01-10', expDate: '2027-01-10', quantity: 5000, unit: 'gam', status: 'VALID' },
  { id: 'L02', lotNumber: 'LO-DQ2026-02', medicineId: 'M02', medicineName: 'Đương quy', supplier: 'Hợp Tác Xã Dược Liệu Bắc Hà', mfgDate: '2025-12-15', expDate: '2026-12-15', quantity: 1800, unit: 'gam', status: 'WARNING' },
  { id: 'L03', lotNumber: 'LO-DS2026-01', medicineId: 'M05', medicineName: 'Đảng sâm', supplier: 'Dược Liệu Tây Bắc', mfgDate: '2026-02-01', expDate: '2027-02-01', quantity: 1400, unit: 'gam', status: 'VALID' },
];

const initialStockInReceipts: StockInReceipt[] = [
  { id: 'NK01', code: 'PNK-202611-01', supplierName: 'Công ty Cổ Phần Dược Liệu TW1', date: '2026-11-20', totalAmount: 18500000, itemsCount: 6, createdByName: 'DS. Trần Hữu Phúc', note: 'Nhập định kỳ dược liệu loại 1' },
  { id: 'NK02', code: 'PNK-202611-02', supplierName: 'Hợp Tác Xã Dược Liệu Bắc Hà', date: '2026-11-25', totalAmount: 12200000, itemsCount: 4, createdByName: 'DS. Trần Hữu Phúc', note: 'Nhập Đương quy và Bạch truật' },
];

const initialPresetFormulas: PresetFormula[] = [
  {
    id: 'F01',
    name: 'Bát Trân Thang',
    source: 'Chính Thể Loại Yếu',
    effect: 'Bổ ích khí huyết lưỡng hư',
    indications: 'Người xanh xao, thiếu máu, mệt mỏi, mạch hư tế',
    items: [
      { medicineName: 'Đảng sâm', qtyPerPack: 12 },
      { medicineName: 'Bạch truật', qtyPerPack: 10 },
      { medicineName: 'Phục linh', qtyPerPack: 10 },
      { medicineName: 'Cam thảo bắc', qtyPerPack: 6 },
      { medicineName: 'Đương quy', qtyPerPack: 12 },
      { medicineName: 'Bạch thược', qtyPerPack: 12 },
      { medicineName: 'Xuyên khung', qtyPerPack: 8 },
      { medicineName: 'Thục địa', qtyPerPack: 16 },
    ],
  },
  {
    id: 'F02',
    name: 'Tứ Vật Thang',
    source: 'Thái Bình Huệ Dân Hòa Tễ Cục Phương',
    effect: 'Bổ huyết điều huyết',
    indications: 'Kinh nguyệt không đều, huyết hư, sắc mặt nhợt nhạt',
    items: [
      { medicineName: 'Thục địa', qtyPerPack: 16 },
      { medicineName: 'Đương quy', qtyPerPack: 12 },
      { medicineName: 'Bạch thược', qtyPerPack: 12 },
      { medicineName: 'Xuyên khung', qtyPerPack: 8 },
    ],
  },
];

const initialDispensingOrders: DispensingOrder[] = [
  {
    id: 'DISP01',
    code: 'PB-2026-001',
    patientId: 'BN023',
    patientName: 'Phạm Thanh Tú',
    doctorName: 'Bs. Trương Văn Hà',
    packs: 5,
    totalGrams: 200,
    totalAmount: 435000,
    status: 'DANG_BOC',
    createdAt: '2026-11-29 09:40',
    pharmacist: 'DS. Trần Hữu Phúc',
    guide: 'Sắc 3 chén lấy 1 chén uống ấm sau ăn 30 phút. Sắc 2 nước/ngày.',
    items: [
      { medicineName: 'Thục địa', qtyPerPack: 12, totalQty: 60, checked: true },
      { medicineName: 'Đương quy', qtyPerPack: 10, totalQty: 50, checked: true },
      { medicineName: 'Bạch thược', qtyPerPack: 10, totalQty: 50, checked: false },
      { medicineName: 'Xuyên khung', qtyPerPack: 8, totalQty: 40, checked: false },
    ],
  },
];

const initialInvoices: Invoice[] = [
  {
    id: 'INV01',
    code: 'HD-2026-001',
    patientId: 'BN023',
    patientName: 'Phạm Thanh Tú',
    doctorName: 'Bs. Trương Văn Hà',
    examFee: 150000,
    procedureFee: 150000,
    medicineFee: 435000,
    discount: 0,
    total: 735000,
    status: 'CHUA_THANH_TOAN',
    createdAt: '2026-11-29 10:00',
  },
  {
    id: 'INV02',
    code: 'HD-2026-002',
    patientId: 'BN020',
    patientName: 'Hoàng Văn Thắng',
    doctorName: 'Bs. Trương Văn Hà',
    examFee: 150000,
    procedureFee: 240000,
    medicineFee: 560000,
    discount: 50000,
    total: 900000,
    status: 'DA_THANH_TOAN',
    paymentMethod: 'VIETQR',
    paidAt: '2026-11-29 09:15',
    createdAt: '2026-11-29 08:50',
  },
];

const initialStaff: Staff[] = [
  { id: 'NV01', code: 'NV-001', name: 'Bs. Trương Văn Hà', role: 'Bác sĩ phụ trách chuyên môn', roleCode: 'DOCTOR', specialty: 'Y học Cổ truyền', licenseNumber: '012845/BYT-CCHN', phone: '0901234567', email: 'truongvanha@annhien.vn', status: 'ACTIVE' },
  { id: 'NV02', code: 'NV-002', name: 'Bs. Nguyễn Minh Tuệ', role: 'Bác sĩ điều trị', roleCode: 'DOCTOR', specialty: 'Nội tổng quát & Châm cứu', licenseNumber: '034891/BYT-CCHN', phone: '0902345678', email: 'minhtue@annhien.vn', status: 'ACTIVE' },
  { id: 'NV03', code: 'NV-003', name: 'DS. Trần Hữu Phúc', role: 'Dược sĩ phụ trách kho dược', roleCode: 'PHARMACIST', specialty: 'Dược học & Bào chế YHCT', licenseNumber: '055112/BYT-CCHN', phone: '0903456789', email: 'huuphuc@annhien.vn', status: 'ACTIVE' },
  { id: 'NV04', code: 'NV-004', name: 'Lê Thị Thu Thảo', role: 'Lễ tân & Thu ngân viện phí', roleCode: 'RECEPTIONIST', specialty: 'Tiếp đón & Quản trị dữ liệu', phone: '0904567890', email: 'thuthao@annhien.vn', status: 'ACTIVE' },
];

const initialClinicSetting: ClinicSetting = {
  name: 'Phòng khám Đa khoa & Y học Cổ truyền An Nhiên',
  address: 'Số 18 Phố An Nhiên, Quận Hải Châu, TP. Đà Nẵng',
  phone: '0236 3888 999',
  email: 'lienhe@annhienyquan.vn',
  taxCode: '0402198822',
  licenseNumber: 'GP-789/SYT-GPHĐ',
  defaultExamFee: 150000,
  enableAutoDispense: true,
};

const initialAuditLogs: AuditLog[] = [
  { id: '1', timestamp: '2026-11-29 10:00:15', userName: 'Bs. Trương Văn Hà', action: 'KÊ ĐƠN THUỐC', target: 'BN023', detail: 'Kê đơn 4 vị thuốc (5 thang) và tự động sinh phiếu bốc thuốc PB-2026-001' },
  { id: '2', timestamp: '2026-11-29 09:30:22', userName: 'Bs. Trương Văn Hà', action: 'CHỈ ĐỊNH THỦ THUẬT', target: 'BN023', detail: 'Chỉ định thủ thuật Điện châm + Ôn châm' },
  { id: '3', timestamp: '2026-11-29 09:15:00', userName: 'Lê Thị Thu Thảo', action: 'TIẾP ĐÓN', target: 'BN024', detail: 'Tiếp nhận bệnh nhân mới đăng ký khám BHYT' },
];

const mapApiPatient = (item: any): Patient => ({
  id: item.benh_nhan_id,
  visitId: item.lan_kham?.[0]?.lan_kham_id,
  visitCount: item.so_lan_kham ?? item.lan_kham?.length ?? 0,
  queueTime: item.lan_kham?.[0]?.tao_luc,
  name: item.ho_ten,
  yob: item.ngay_sinh ? new Date(item.ngay_sinh).getFullYear() : 0,
  gender: item.gioi_tinh === 'Nữ' ? 'Nữ' : item.gioi_tinh === 'Khác' ? 'Khác' : 'Nam',
  phone: item.so_dien_thoai || '',
  bhyt: item.so_dinh_danh || '',
  address: item.dia_chi || '',
  status: item.lan_kham?.[0]?.trang_thai === 'dang_kham' ? 'Đang khám' : item.lan_kham?.[0]?.trang_thai === 'dang_cho' ? 'Chờ khám' : 'Đã khám',
  symptom: item.ghi_chu_di_ung || '',
  vitals: {},
  tuChan: {},
  diagnosis: '',
  procedures: [],
  prescription: [],
  timeline: [],
});

const sortQueue = (items: Patient[]) => [...items].sort((a, b) => {
  const aTime = a.queueTime ? new Date(a.queueTime).getTime() : Number.MAX_SAFE_INTEGER;
  const bTime = b.queueTime ? new Date(b.queueTime).getTime() : Number.MAX_SAFE_INTEGER;
  return aTime - bTime;
});

const mapApiAppointment = (item: any): Appointment => {
  const start = new Date(item.bat_dau_luc);
  const visitStatus = item.lan_kham?.trang_thai;
  const status: Appointment['status'] = visitStatus === 'dang_kham' || item.trang_thai === 'da_den'
    ? 'DANG_KHAM'
    : item.trang_thai === 'da_hoan_tat' ? 'HOAN_THANH' : item.trang_thai === 'da_huy' || item.trang_thai === 'khong_den' ? 'DA_HUY' : 'CHO_KHAM';
  return {
    id: item.lich_hen_id,
    code: `LH-${item.lich_hen_id.slice(0, 8).toUpperCase()}`,
    patientName: item.benh_nhan?.ho_ten || 'Chưa có tên',
    phone: item.benh_nhan?.so_dien_thoai || '',
    doctorId: item.nhan_vien_id || '',
    doctorName: item.nhan_vien?.ho_ten || 'Chưa phân công',
    date: start.toISOString().slice(0, 10),
    time: start.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    reason: item.ly_do_kham || '',
    status,
  };
};

const mapVisitTimeline = (visits: any[]): TimelineEntry[] => visits.map((visit) => {
  const record = visit.ho_so_lam_sang;
  const prescription = visit.don_thuoc?.[0];
  const procedures = visit.chi_dinh_thu_thuat?.map((item: any) => item.thu_thuat?.ten_thu_thuat).filter(Boolean).join(', ');
  const diagnosis = record?.chan_doan_y_hoc_co_truyen || record?.chan_doan_y_hoc_hien_dai;
  return {
    date: new Date(visit.tao_luc).toLocaleString('vi-VN'),
    doctor: visit.nhan_vien?.ho_ten || 'Chưa phân công',
    summary: [
      diagnosis ? `Chẩn đoán: ${diagnosis}` : 'Có lần khám tại phòng khám',
      procedures ? `Thủ thuật: ${procedures}` : '',
      prescription ? `Đã kê đơn ${prescription.chi_tiet_don_thuoc?.length || 0} dược liệu` : '',
    ].filter(Boolean).join('. '),
  };
});

const mapPreviousVisits = (visits: any[]): PreviousVisit[] => visits.map((visit) => ({
  id: visit.lan_kham_id,
  date: new Date(visit.tao_luc).toLocaleString('vi-VN'),
  doctor: visit.nhan_vien?.ho_ten || 'Chưa phân công',
  diagnosis: visit.ho_so_lam_sang?.chan_doan_y_hoc_co_truyen || visit.ho_so_lam_sang?.chan_doan_y_hoc_hien_dai,
  procedures: visit.chi_dinh_thu_thuat?.map((item: any) => item.thu_thuat?.ten_thu_thuat).filter(Boolean),
  prescriptionCount: visit.don_thuoc?.[0]?.chi_tiet_don_thuoc?.length || 0,
  reason: visit.ho_so_lam_sang?.ly_do_kham,
  vitals: visit.ho_so_lam_sang?.chi_so_sinh_ton?.[0] ? {
    temp: String(visit.ho_so_lam_sang.chi_so_sinh_ton[0].nhiet_do ?? ''),
    bp: `${visit.ho_so_lam_sang.chi_so_sinh_ton[0].huyet_ap_tam_thu ?? ''}/${visit.ho_so_lam_sang.chi_so_sinh_ton[0].huyet_ap_tam_truong ?? ''}`,
    pulse: String(visit.ho_so_lam_sang.chi_so_sinh_ton[0].nhip_tim ?? ''),
    weight: String(visit.ho_so_lam_sang.chi_so_sinh_ton[0].can_nang_kg ?? ''),
  } : undefined,
}));

interface ClinicContextType {
  currentUser: AppUser | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  patients: Patient[];
  activePatientId: string | null;
  selectPatient: (id: string) => void;
  addPatient: (data: Partial<Patient>) => Promise<void>;
  updatePatient: (id: string, data: Partial<Patient>) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;
  claimPatient: (patientId: string) => Promise<void>;
  updatePatientExamination: (id: string, vitals: Vitals, tuChan: TuChan, diagnosis: string, packs?: number, guide?: string) => Promise<void>;
  addPatientProcedure: (patientId: string, procedureId: string) => void;
  removePatientProcedure: (patientId: string, index: number) => void;
  addPatientPrescription: (patientId: string, medicineId: string, qty: number) => void;
  applyPresetFormula: (patientId: string, formulaId: string) => void;
  removePatientPrescription: (patientId: string, index: number) => void;
  finalizePrescription: (patientId: string) => Promise<void>;
  procedures: Procedure[];
  addProcedure: (proc: Omit<Procedure, 'id'>) => void;
  updateProcedure: (id: string, proc: Omit<Procedure, 'id'>) => void;
  deleteProcedure: (id: string) => void;
  medicines: Medicine[];
  addMedicine: (med: Omit<Medicine, 'id'>) => void;
  updateMedicine: (id: string, med: Omit<Medicine, 'id'>) => void;
  deleteMedicine: (id: string) => void;
  medicineLots: MedicineLot[];
  stockMovements: StockMovement[];
  stockInReceipts: StockInReceipt[];
  addStockInReceipt: (receipt: Omit<StockInReceipt, 'id' | 'code'>) => void;
  updateStockInReceipt: (id: string, receipt: Omit<StockInReceipt, 'id' | 'code'>) => void;
  deleteStockInReceipt: (id: string) => void;
  postStockInReceipt: (id: string) => void;
  presetFormulas: PresetFormula[];
  addPresetFormula: (formula: Omit<PresetFormula, 'id'>) => void;
  updatePresetFormula: (id: string, formula: Omit<PresetFormula, 'id'>) => void;
  deletePresetFormula: (id: string) => void;
  appointments: Appointment[];
  addAppointment: (app: Omit<Appointment, 'id' | 'code' | 'status'>) => Promise<void>;
  checkInAppointment: (appointmentId: string) => Promise<void>;
  dispensingOrders: DispensingOrder[];
  updateDispensingStatus: (orderId: string, status: DispensingOrder['status']) => boolean;
  toggleDispensingItemCheck: (orderId: string, itemIndex: number) => void;
  invoices: Invoice[];
  payInvoice: (invoiceId: string, method: 'CASH' | 'VIETQR' | 'POS') => void;
  refundInvoice: (invoiceId: string) => void;
  staffList: Staff[];
  addStaff: (st: Omit<Staff, 'id' | 'code'>) => void;
  updateStaff: (id: string, st: Omit<Staff, 'id' | 'code'>) => void;
  deactivateStaff: (id: string) => void;
  clinicSettings: ClinicSetting;
  updateClinicSettings: (settings: ClinicSetting) => void;
  auditLogs: AuditLog[];
  activities: RecentActivity[];
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const s = localStorage.getItem('anhien_current_user');
    return s ? JSON.parse(s) : null;
  });

  const [patients, setPatients] = useState<Patient[]>(() => {
    const s = localStorage.getItem('anhien_patients');
    return s ? JSON.parse(s) : initialPatients;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const s = localStorage.getItem('anhien_appointments');
    return s ? JSON.parse(s) : initialAppointments;
  });

  const [procedures, setProcedures] = useState<Procedure[]>(() => {
    const s = localStorage.getItem('anhien_procedures');
    return s ? JSON.parse(s) : initialProcedures;
  });

  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const s = localStorage.getItem('anhien_medicines');
    if (!s) return initialMedicines;
    try {
      const parsed = JSON.parse(s);
      return parsed.map((m: any) => {
        const defaultItem = initialMedicines.find(im => im.id === m.id || im.name === m.name);
        return {
          ...m,
          price: Number(m.price ?? defaultItem?.price ?? 0),
          costPrice: Number(m.costPrice ?? defaultItem?.costPrice ?? Math.round(Number(m.price || 0) * 0.7)),
          stockQty: Number(m.stockQty !== undefined && m.stockQty !== null ? m.stockQty : (defaultItem?.stockQty ?? 5000)),
          minStockAlert: Number(m.minStockAlert ?? defaultItem?.minStockAlert ?? 2000),
          unit: m.unit || defaultItem?.unit || 'gam',
          tasteProperty: m.tasteProperty || defaultItem?.tasteProperty || '',
          effect: m.effect || defaultItem?.effect || '',
        };
      });
    } catch {
      return initialMedicines;
    }
  });

  const [medicineLots, setMedicineLots] = useState<MedicineLot[]>(() => {
    try {
      const saved = localStorage.getItem('anhien_medicine_lots');
      if (saved) return JSON.parse(saved);
    } catch { /* preserve initial data */ }
    const openingLots = medicines.flatMap((medicine) => {
      const tracked = initialMedicineLots.filter((lot) => lot.medicineId === medicine.id).reduce((sum, lot) => sum + lot.quantity, 0);
      const remainder = Math.max(0, Number(medicine.stockQty || 0) - tracked);
      return remainder ? [{ id: `OPEN-${medicine.id}`, lotNumber: `TON-DAU-${medicine.id}`, medicineId: medicine.id, medicineName: medicine.name, supplier: 'Tồn đầu kỳ', mfgDate: '', expDate: '', quantity: remainder, unit: medicine.unit, status: 'VALID' as const }] : [];
    });
    return [...initialMedicineLots, ...openingLots];
  });
  const [stockInReceipts, setStockInReceipts] = useState<StockInReceipt[]>(() => {
    const s = localStorage.getItem('anhien_stock_receipts');
    return s ? JSON.parse(s) : initialStockInReceipts;
  });
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    try { return JSON.parse(localStorage.getItem('anhien_stock_movements') || '[]'); }
    catch { return []; }
  });
  const [presetFormulas, setPresetFormulas] = useState<PresetFormula[]>(() => {
    try {
      const saved = localStorage.getItem('anhien_preset_formulas');
      return saved ? JSON.parse(saved) : initialPresetFormulas;
    } catch {
      return initialPresetFormulas;
    }
  });

  const [dispensingOrders, setDispensingOrders] = useState<DispensingOrder[]>(() => {
    const s = localStorage.getItem('anhien_dispensing');
    if (!s) return initialDispensingOrders;
    try {
      const parsed = JSON.parse(s);
      return parsed.map((d: any) => ({
        ...d,
        packs: Number(d.packs ?? 5),
        totalGrams: Number(d.totalGrams ?? 0),
        totalAmount: Number(d.totalAmount ?? 0),
        items: (d.items || []).map((it: any) => ({
          ...it,
          qtyPerPack: Number(it.qtyPerPack ?? 0),
          totalQty: Number(it.totalQty ?? 0),
          checked: Boolean(it.checked),
        })),
      }));
    } catch {
      return initialDispensingOrders;
    }
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const s = localStorage.getItem('anhien_invoices');
    if (!s) return initialInvoices;
    try {
      const parsed = JSON.parse(s);
      return parsed.map((i: any) => ({
        ...i,
        examFee: Number(i.examFee ?? 0),
        procedureFee: Number(i.procedureFee ?? 0),
        medicineFee: Number(i.medicineFee ?? 0),
        discount: Number(i.discount ?? 0),
        total: Number(i.total ?? 0),
      }));
    } catch {
      return initialInvoices;
    }
  });

  const [staffList, setStaffList] = useState<Staff[]>(() => {
    const s = localStorage.getItem('anhien_staff');
    return s ? JSON.parse(s) : initialStaff;
  });
  const [clinicSettings, setClinicSettings] = useState<ClinicSetting>(initialClinicSetting);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [activities, setActivities] = useState<RecentActivity[]>([]);

  const [activePatientId, setActivePatientId] = useState<string | null>(() => {
    return patients.length > 0 ? patients[0].id : null;
  });

  useEffect(() => {
    if (!currentUser) return;
    apiClient.get('/patients').then((raw: any) => {
      const data = raw?.data ?? raw;
      if (Array.isArray(data)) {
        const mapped = data.map(mapApiPatient);
        setPatients(mapped);
        const nextPatient = sortQueue(mapped).find((item) => item.status === 'Chờ khám')
          ?? sortQueue(mapped).find((item) => item.status === 'Đang khám');
        setActivePatientId(nextPatient?.id ?? null);
      }
    }).catch(() => undefined);
  }, [currentUser]);

  // Không giữ hồ sơ đã khám xong ở khu vực khám bệnh.
  // Chỉ được chọn bệnh nhân đang chờ hoặc đang khám.
  useEffect(() => {
    if (!activePatientId) return;
    const activePatient = patients.find((item) => item.id === activePatientId);
    if (activePatient && (activePatient.status === 'Chờ khám' || activePatient.status === 'Đang khám')) return;

    const orderedPatients = sortQueue(patients);
    const nextPatient = orderedPatients.find((item) => item.status === 'Chờ khám')
      ?? orderedPatients.find((item) => item.status === 'Đang khám');
    setActivePatientId(nextPatient?.id ?? null);
  }, [patients, activePatientId]);

  useEffect(() => {
    const selected = patients.find((item) => item.id === activePatientId);
    if (!selected?.phone) return;
    apiClient.get(`/patients/history/by-phone/${encodeURIComponent(selected.phone)}`).then((raw: any) => {
      const data = (raw as any)?.data ?? raw;
      const visits = data.lan_kham || [];
      const timeline = mapVisitTimeline(visits);
      const visitHistory = mapPreviousVisits(visits);
      setPatients((prev) => prev.map((item) => item.id === selected.id ? { ...item, timeline, visitHistory, visitCount: data.so_lan_kham ?? visitHistory.length } : item));
    }).catch(() => undefined);
  }, [activePatientId]);

  useEffect(() => {
    if (!currentUser) return;
    apiClient.get('/appointments').then((raw: any) => {
      const data = raw?.data ?? raw;
      if (Array.isArray(data)) setAppointments(data.map(mapApiAppointment));
    }).catch(() => undefined);
  }, [currentUser]);

  // LocalStorage Sync
  useEffect(() => {
    localStorage.setItem('anhien_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('anhien_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('anhien_dispensing', JSON.stringify(dispensingOrders));
  }, [dispensingOrders]);

  useEffect(() => {
    localStorage.setItem('anhien_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('anhien_procedures', JSON.stringify(procedures));
    localStorage.setItem('anhien_medicines', JSON.stringify(medicines));
    localStorage.setItem('anhien_stock_receipts', JSON.stringify(stockInReceipts));
    localStorage.setItem('anhien_staff', JSON.stringify(staffList));
  }, [procedures, medicines, stockInReceipts, staffList]);

  useEffect(() => {
    localStorage.setItem('anhien_preset_formulas', JSON.stringify(presetFormulas));
  }, [presetFormulas]);

  useEffect(() => {
    localStorage.setItem('anhien_medicine_lots', JSON.stringify(medicineLots));
  }, [medicineLots]);

  useEffect(() => {
    localStorage.setItem('anhien_stock_movements', JSON.stringify(stockMovements));
  }, [stockMovements]);

  const addAudit = (action: string, target: string, detail: string) => {
    const newLog: AuditLog = {
      id: String(Date.now()),
      timestamp: new Date().toLocaleString('vi-VN'),
      userName: currentUser?.name || 'Hệ thống',
      action,
      target,
      detail,
    };
    setAuditLogs((prev) => [newLog, ...prev.slice(0, 49)]);

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newAct: RecentActivity = {
      id: String(Date.now()),
      time,
      text: `${action}: ${detail}`,
    };
    setActivities((prev) => [newAct, ...prev.slice(0, 19)]);
  };

  const login = async (username: string, password: string) => {
    const rawResponse = await apiClient.post('/auth/login', { username, password });
    const response = (rawResponse as any)?.data ?? rawResponse;
    const roleCodes: string[] = response.user?.roles || [];
    const role: AppUser['role'] = roleCodes.includes('DOCTOR')
      ? 'doctor'
      : roleCodes.includes('PHARMACIST')
        ? 'pharmacist'
        : roleCodes.includes('ADMIN')
          ? 'admin'
          : 'receptionist';
    const user: AppUser = {
      username: response.user.username,
      name: response.user.name,
      role,
      roles: roleCodes,
      staffId: response.user.staffId,
    };
    setCurrentUser(user);
    localStorage.setItem('anhien_current_user', JSON.stringify(user));
    message.success(`Đăng nhập thành công, ${user.name}`);
  };

  const logout = () => {
    addAudit('ĐĂNG XUẤT', currentUser?.username || '', 'Đăng xuất khỏi hệ thống');
    setCurrentUser(null);
    localStorage.removeItem('anhien_current_user');
    message.info('Đã đăng xuất khỏi hệ thống');
  };

  const selectPatient = (id: string) => {
    setActivePatientId(id);
  };

  const addPatient = async (data: Partial<Patient>) => {
    const raw = await apiClient.post('/patients', {
      ho_ten: data.name || 'Bệnh nhân mới',
      ngay_sinh: data.yob ? `${data.yob}-01-01` : undefined,
      gioi_tinh: data.gender,
      so_dien_thoai: data.phone,
      dia_chi: data.address,
      so_dinh_danh: data.bhyt,
      ghi_chu_di_ung: data.symptom,
    });
    const createdPatient = (raw as any)?.data ?? raw;
    const visitRaw = await apiClient.post('/visits', { benh_nhan_id: createdPatient.benh_nhan_id });
    const createdVisit = (visitRaw as any)?.data ?? visitRaw;
    const newPat = {
      ...mapApiPatient({ ...createdPatient, lan_kham: [createdVisit] }),
      status: 'Chờ khám' as const,
      visitId: createdVisit.lan_kham_id,
      queueTime: createdVisit.tao_luc,
    };
    setPatients((prev) => [newPat, ...prev]);
    setActivePatientId(newPat.id);
    addAudit('TIẾP ĐÓN', newPat.id, `Tiếp nhận bệnh nhân ${newPat.name}`);
    message.success(`Đã tiếp nhận bệnh nhân ${newPat.name} (${newPat.id})`);
  };

  const deletePatient = async (id: string) => {
    const pat = patients.find((p) => p.id === id);
    try {
      await apiClient.delete(`/patients/${id}`);
    } catch {
      message.error('Không thể xóa bệnh nhân đã có lịch sử khám');
      return;
    }
    setPatients((prev) => prev.filter((p) => p.id !== id));
    if (activePatientId === id) {
      const remaining = patients.filter((p) => p.id !== id);
      setActivePatientId(remaining.length > 0 ? remaining[0].id : null);
    }
    addAudit('XÓA HỒ SƠ', id, `Xóa hồ sơ bệnh nhân ${pat?.name || id}`);
    message.success(`Đã xóa hồ sơ bệnh nhân ${pat?.name || id}`);
  };

  const updatePatient = async (id: string, data: Partial<Patient>) => {
    const raw = await apiClient.patch(`/patients/${id}`, {
      ho_ten: data.name,
      ngay_sinh: data.yob ? `${data.yob}-01-01` : undefined,
      gioi_tinh: data.gender,
      so_dien_thoai: data.phone,
      dia_chi: data.address,
      so_dinh_danh: data.bhyt,
      ghi_chu_di_ung: data.symptom,
    });
    const updated = mapApiPatient((raw as any)?.data ?? raw);
    setPatients((prev) => prev.map((patient) => patient.id === id ? { ...patient, ...updated, status: patient.status, visitId: patient.visitId, visitCount: patient.visitCount } : patient));
    message.success(`Đã cập nhật thông tin bệnh nhân ${updated.name}`);
  };

  const claimPatient = async (patientId: string) => {
    const patient = patients.find((item) => item.id === patientId);
    if (!patient?.visitId || !currentUser?.staffId) {
      message.error('Bệnh nhân chưa có lượt chờ khám hoặc tài khoản chưa gắn với nhân viên');
      return;
    }
    await apiClient.post(`/visits/${patient.visitId}/claim`, { nhan_vien_id: currentUser.staffId });
    setPatients((prev) => prev.map((item) => item.id === patientId ? { ...item, status: 'Đang khám' } : item));
    addAudit('TIẾP NHẬN BỆNH NHÂN', patientId, `Bác sĩ ${currentUser.name} nhận bệnh nhân ${patient.name}`);
    setActivePatientId(patientId);
    message.success(`Đã nhận bệnh nhân ${patient.name}`);
  };

  const updatePatientExamination = async (
    id: string,
    vitals: Vitals,
    tuChan: TuChan,
    diagnosis: string,
    packs?: number,
    guide?: string
  ) => {
    const patient = patients.find((item) => item.id === id);
    if (!patient?.visitId) {
      message.error('Bệnh nhân chưa có lượt khám để lưu hồ sơ lâm sàng');
      return;
    }
    const [systolic, diastolic] = (vitals.bp || '').split('/').map((value) => Number(value));
    try {
      await apiClient.patch(`/visits/${patient.visitId}/clinical`, {
        nhiet_do: vitals.temp ? Number(vitals.temp) : undefined,
        huyet_ap_tam_thu: Number.isFinite(systolic) ? systolic : undefined,
        huyet_ap_tam_truong: Number.isFinite(diastolic) ? diastolic : undefined,
        nhip_tim: vitals.pulse ? Number(vitals.pulse) : undefined,
        can_nang_kg: vitals.weight ? Number(vitals.weight) : undefined,
        chan_doan_y_hoc_co_truyen: diagnosis,
        ghi_chu_bac_si: JSON.stringify(tuChan),
      });
    } catch {
      message.error('Không thể lưu hồ sơ khám vào database');
      return;
    }
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const newTimeline = [...p.timeline];
        if (diagnosis && diagnosis !== p.diagnosis) {
          newTimeline.unshift({
            date: new Date().toLocaleString('vi-VN'),
            doctor: currentUser?.name || 'Bs. Trương Văn Hà',
            summary: `Cập nhật kết quả Tứ chẩn và chẩn đoán: ${diagnosis}`,
          });
        }
        return {
          ...p,
          status: 'Đang khám',
          vitals,
          tuChan,
          diagnosis,
          packs: packs || p.packs || 5,
          concoctionGuide: guide || p.concoctionGuide,
          timeline: newTimeline,
        };
      })
    );
    addAudit('LÂM SÀNG & TỨ CHẨN', id, `Cập nhật sinh hiệu, Tứ chẩn và chẩn đoán: ${diagnosis}`);
    message.success('Đã lưu kết quả khám lâm sàng & Tứ chẩn YHCT!');
  };

  const addPatientProcedure = (patientId: string, procedureId: string) => {
    const proc = procedures.find((pr) => pr.id === procedureId);
    if (!proc) return;
    const nowStr = new Date().toLocaleDateString('vi-VN');
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          procedures: [...p.procedures, { id: proc.id, name: proc.name, price: proc.price, date: nowStr }],
        };
      })
    );
    addAudit('CHỈ ĐỊNH THỦ THUẬT', patientId, `Chỉ định thủ thuật ${proc.name} (${proc.price.toLocaleString()} ₫)`);
    message.success(`Đã chỉ định thủ thuật: ${proc.name}`);
  };

  const removePatientProcedure = (patientId: string, index: number) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const updated = [...p.procedures];
        updated.splice(index, 1);
        return { ...p, procedures: updated };
      })
    );
    message.info('Đã hủy chỉ định thủ thuật');
  };

  const addPatientPrescription = (patientId: string, medicineId: string, qty: number) => {
    const med = medicines.find((m) => m.id === medicineId);
    if (!med) return;
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const existingIndex = p.prescription.findIndex((item) => item.name === med.name);
        const updatedPres = [...p.prescription];
        if (existingIndex > -1) {
          updatedPres[existingIndex].qty += qty;
        } else {
          updatedPres.push({
            id: med.id,
            name: med.name,
            qty,
            unit: med.unit,
            price: med.price,
          });
        }
        return { ...p, prescription: updatedPres };
      })
    );
    message.success(`Đã thêm ${qty}${med.unit} ${med.name} vào thang thuốc`);
  };

  const applyPresetFormula = (patientId: string, formulaId: string) => {
    const formula = presetFormulas.find((f) => f.id === formulaId);
    if (!formula) return;
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const newItems = formula.items.map((it) => {
          const med = medicines.find((m) => m.name === it.medicineName);
          return {
            id: med?.id,
            name: it.medicineName,
            qty: it.qtyPerPack,
            unit: 'gam',
            price: med?.price || 500,
          };
        });
        return { ...p, prescription: newItems };
      })
    );
    addAudit('KÊ ĐƠN CỔ PHƯƠNG', patientId, `Áp dụng bài thuốc cổ phương: ${formula.name}`);
    message.success(`Đã áp dụng công thức bài thuốc "${formula.name}" vào đơn!`);
  };

  const removePatientPrescription = (patientId: string, index: number) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const updated = [...p.prescription];
        updated.splice(index, 1);
        return { ...p, prescription: updated };
      })
    );
    message.info('Đã xóa vị thuốc khỏi đơn');
  };

  const finalizePrescription = async (patientId: string) => {
    const pat = patients.find((p) => p.id === patientId);
    if (!pat || pat.prescription.length === 0) {
      message.warning('Đơn thuốc chưa có vị thuốc nào');
      return;
    }
    if (!pat.visitId) {
      message.error('Bệnh nhân chưa có lượt khám để hoàn tất đơn');
      return;
    }
    const [systolic, diastolic] = (pat.vitals.bp || '').split('/').map((value) => Number(value));
    try {
      await apiClient.post(`/visits/${pat.visitId}/finalize`, {
        nhan_vien_ke_id: currentUser?.staffId,
        nhiet_do: pat.vitals.temp ? Number(pat.vitals.temp) : undefined,
        huyet_ap_tam_thu: pat.vitals.bp && Number.isFinite(systolic) ? systolic : undefined,
        huyet_ap_tam_truong: pat.vitals.bp && Number.isFinite(diastolic) ? diastolic : undefined,
        nhip_tim: pat.vitals.pulse ? Number(pat.vitals.pulse) : undefined,
        can_nang_kg: pat.vitals.weight ? Number(pat.vitals.weight) : undefined,
        chan_doan_y_hoc_co_truyen: pat.diagnosis,
        ghi_chu_bac_si: JSON.stringify(pat.tuChan),
        procedures: pat.procedures.map((procedure) => ({ name: procedure.name, price: procedure.price })),
        prescription: pat.prescription.map((item) => ({ name: item.name, qty: item.qty, unit: item.unit, price: item.price })),
      });
    } catch {
      message.error('Không thể lưu đầy đủ hồ sơ, thủ thuật và đơn thuốc vào database');
      return;
    }
    const packs = pat.packs || 5;
    const totalGrams = pat.prescription.reduce((s, it) => s + it.qty * packs, 0);
    const totalMedAmount = pat.prescription.reduce((s, it) => s + it.qty * it.price * packs, 0);

    // 1. Create Dispensing Order for the Pharmacy
    const newDispensingOrder: DispensingOrder = {
      id: `DISP0${dispensingOrders.length + 2}`,
      code: `PB-${new Date().getFullYear()}-${String(dispensingOrders.length + 2).padStart(3, '0')}`,
      patientId: pat.id,
      patientName: pat.name,
      doctorName: currentUser?.name || 'Bs. Trương Văn Hà',
      packs,
      totalGrams,
      totalAmount: totalMedAmount,
      status: 'CHO_BOC',
      createdAt: new Date().toLocaleString('vi-VN'),
      guide: pat.concoctionGuide || 'Sắc 3 chén lấy 1 chén uống ấm sau ăn 30 phút.',
      items: pat.prescription.map((it) => ({
        medicineName: it.name,
        qtyPerPack: it.qty,
        totalQty: it.qty * packs,
        checked: false,
      })),
    };
    setDispensingOrders((prev) => [newDispensingOrder, ...prev]);

    // 2. Create or Update Invoice for Billing / Cashier
    const totalProcAmount = pat.procedures.reduce((s, pr) => s + pr.price, 0);
    const newInvoice: Invoice = {
      id: `INV0${invoices.length + 3}`,
      code: `HD-${new Date().getFullYear()}-${String(invoices.length + 3).padStart(3, '0')}`,
      patientId: pat.id,
      patientName: pat.name,
      doctorName: currentUser?.name || 'Bs. Trương Văn Hà',
      examFee: clinicSettings.defaultExamFee,
      procedureFee: totalProcAmount,
      medicineFee: totalMedAmount,
      discount: 0,
      total: clinicSettings.defaultExamFee + totalProcAmount + totalMedAmount,
      status: 'CHUA_THANH_TOAN',
      createdAt: new Date().toLocaleString('vi-VN'),
    };
    setInvoices((prev) => [newInvoice, ...prev]);

    // 3. Mark patient as Đã khám
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          status: 'Đã khám',
          timeline: [
            {
              date: new Date().toLocaleString('vi-VN'),
              doctor: currentUser?.name || 'Bs. Trương Văn Hà',
              summary: `Hoàn tất kê đơn thuốc thang (${packs} thang - ${totalMedAmount.toLocaleString()} ₫). Đã chuyển Phiếu bốc thuốc ${newDispensingOrder.code} sang phòng sắc và tạo hóa đơn viện phí.`,
            },
            ...p.timeline,
          ],
        };
      })
    );

    addAudit('HOÀN TẤT KÊ ĐƠN', patientId, `Tạo phiếu bốc ${newDispensingOrder.code} và hóa đơn ${newInvoice.code}`);
    const nextPatient = sortQueue(patients).find((item) => item.id !== patientId && item.status === 'Chờ khám');
    setActivePatientId(nextPatient?.id || null);
    message.success(`Đã lưu đơn thuốc, tạo phiếu bốc thuốc và hóa đơn viện phí (${newInvoice.total.toLocaleString()} ₫)!`);
  };

  const addProcedure = (proc: Omit<Procedure, 'id'>) => {
    const newId = `P0${procedures.length + 1}`;
    setProcedures((prev) => [...prev, { ...proc, id: newId }]);
    addAudit('THÊM THỦ THUẬT', newId, `Thêm thủ thuật mới: ${proc.name}`);
    message.success(`Đã thêm thủ thuật: ${proc.name}`);
  };

  const updateProcedure = (id: string, proc: Omit<Procedure, 'id'>) => {
    setProcedures((prev) => prev.map((item) => item.id === id ? { ...proc, id } : item));
    addAudit('CẬP NHẬT THỦ THUẬT', id, `Cập nhật thủ thuật ${proc.name}`);
    message.success('Đã cập nhật thủ thuật');
  };

  const deleteProcedure = (id: string) => {
    setProcedures((prev) => prev.filter((item) => item.id !== id));
    addAudit('XÓA THỦ THUẬT', id, 'Xóa thủ thuật khỏi danh mục');
    message.success('Đã xóa thủ thuật');
  };

  const addMedicine = (med: Omit<Medicine, 'id'>) => {
    const newId = crypto.randomUUID();
    setMedicines((prev) => [...prev, { ...med, id: newId }]);
    addAudit('THÊM DƯỢC LIỆU', newId, `Thêm vị thuốc: ${med.name}`);
    message.success(`Đã thêm vị thuốc: ${med.name}`);
  };

  const updateMedicine = (id: string, med: Omit<Medicine, 'id'>) => {
    const current = medicines.find((item) => item.id === id);
    if (!current) return;
    if ((med.name !== current.name || med.unit !== current.unit) && (medicineLots.some((lot) => lot.medicineId === id) || stockInReceipts.some((receipt) => receipt.items?.some((item) => item.medicineId === id)))) {
      message.error('Dược liệu đã có lô hoặc phiếu nhập: không thể đổi tên và đơn vị tính');
      return;
    }
    setMedicines((prev) => prev.map((item) => item.id === id ? { ...med, id, stockQty: item.stockQty } : item));
    addAudit('CẬP NHẬT DƯỢC LIỆU', id, `Cập nhật dược liệu ${med.name}`);
    message.success('Đã cập nhật dược liệu');
  };

  const deleteMedicine = (id: string) => {
    const current = medicines.find((item) => item.id === id);
    if (medicineLots.some((lot) => lot.medicineId === id) || stockInReceipts.some((receipt) => receipt.items?.some((item) => item.medicineId === id)) || patients.some((patient) => patient.prescription.some((item) => item.name === current?.name))) {
      message.error('Dược liệu đang được sử dụng trong lô, phiếu nhập hoặc đơn thuốc');
      return;
    }
    setMedicines((prev) => prev.filter((item) => item.id !== id));
    addAudit('XÓA DƯỢC LIỆU', id, 'Xóa dược liệu khỏi danh mục');
    message.success('Đã xóa dược liệu');
  };

  const addStockInReceipt = (receipt: Omit<StockInReceipt, 'id' | 'code'>) => {
    const newCode = `PNK-${new Date().getFullYear()}-${Date.now()}`;
    const newRc: StockInReceipt = {
      ...receipt,
      id: crypto.randomUUID(),
      code: newCode,
      status: 'DRAFT',
    };
    setStockInReceipts((prev) => [newRc, ...prev]);
    addAudit('NHẬP KHO DƯỢC LIỆU', newCode, `Nhập kho từ ${receipt.supplierName} - ${receipt.totalAmount.toLocaleString()} ₫`);
    message.success(`Đã lưu nháp phiếu nhập ${newCode}`);
  };

  const updateStockInReceipt = (id: string, receipt: Omit<StockInReceipt, 'id' | 'code'>) => {
    const current = stockInReceipts.find((item) => item.id === id);
    if (!current || current.status !== 'DRAFT') return message.error('Chỉ sửa được phiếu nháp');
    setStockInReceipts((prev) => prev.map((item) => item.id === id ? { ...receipt, id, code: item.code, status: 'DRAFT' } : item));
    addAudit('CẬP NHẬT PHIẾU NHẬP', id, `Cập nhật phiếu nhập từ ${receipt.supplierName}`);
    message.success('Đã cập nhật phiếu nhập kho');
  };

  const deleteStockInReceipt = (id: string) => {
    if (stockInReceipts.find((item) => item.id === id)?.status !== 'DRAFT') return message.error('Chỉ xóa được phiếu nháp');
    setStockInReceipts((prev) => prev.filter((item) => item.id !== id));
    addAudit('XÓA PHIẾU NHẬP', id, 'Xóa phiếu nhập kho');
    message.success('Đã xóa phiếu nhập kho');
  };

  const postStockInReceipt = (id: string) => {
    const receipt = stockInReceipts.find((item) => item.id === id);
    if (!receipt || receipt.status !== 'DRAFT' || !receipt.items?.length) return message.error('Phiếu nhập không hợp lệ');
    const today = new Date().toISOString().slice(0, 10);
    if (receipt.items.some((item) => !medicines.some((med) => med.id === item.medicineId) || !item.lotNumber.trim() || !Number.isFinite(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.costPrice) || item.costPrice < 0 || !item.expDate || item.expDate < today)) return message.error('Kiểm tra dược liệu, số lô, số lượng và hạn dùng');
    const keys = receipt.items.map((item) => `${item.medicineId}:${item.lotNumber.trim()}`);
    if (new Set(keys).size !== keys.length) return message.error('Không được trùng số lô của cùng dược liệu trong phiếu');
    if (receipt.items.some((item) => medicineLots.some((lot) => lot.medicineId === item.medicineId && lot.lotNumber === item.lotNumber.trim() && lot.expDate !== item.expDate))) return message.error('Lô hiện có có hạn dùng khác với phiếu nhập');
    const lots: MedicineLot[] = receipt.items.map((item) => {
      const med = medicines.find((entry) => entry.id === item.medicineId)!;
      const existing = medicineLots.find((lot) => lot.medicineId === med.id && lot.lotNumber === item.lotNumber.trim());
      return { id: existing?.id || crypto.randomUUID(), receiptId: id, medicineId: med.id, medicineName: med.name, lotNumber: item.lotNumber.trim(), supplier: receipt.supplierName, mfgDate: existing?.mfgDate || '', expDate: item.expDate, quantity: item.quantity, unit: med.unit, status: 'VALID' };
    });
    setMedicineLots((prev) => [
      ...prev.map((lot) => {
        const incoming = lots.find((item) => item.id === lot.id);
        return incoming ? { ...lot, quantity: lot.quantity + incoming.quantity } : lot;
      }),
      ...lots.filter((lot) => !prev.some((existing) => existing.id === lot.id)),
    ]);
    setStockMovements((prev) => [...lots.map((lot) => ({ id: crypto.randomUUID(), date: new Date().toISOString(), type: 'IN' as const, reference: receipt.code, medicineName: lot.medicineName, lotNumber: lot.lotNumber, quantity: lot.quantity })), ...prev]);
    setMedicines((prev) => prev.map((med) => {
      const added = receipt.items!.filter((item) => item.medicineId === med.id);
      return added.length ? { ...med, stockQty: med.stockQty + added.reduce((sum, item) => sum + item.quantity, 0), costPrice: added[added.length - 1].costPrice } : med;
    }));
    setStockInReceipts((prev) => prev.map((item) => item.id === id ? { ...item, status: 'POSTED' } : item));
    addAudit('XÁC NHẬN NHẬP KHO', id, `Nhập ${receipt.items.length} lô từ ${receipt.supplierName}`);
    message.success('Đã xác nhận nhập kho và cập nhật tồn theo lô');
  };

  const addPresetFormula = (formula: Omit<PresetFormula, 'id'>) => {
    const id = crypto.randomUUID();
    setPresetFormulas((prev) => [...prev, { ...formula, id }]);
    addAudit('THÊM BÀI THUỐC MẪU', id, `Thêm bài thuốc ${formula.name}`);
    message.success('Đã thêm bài thuốc mẫu');
  };

  const updatePresetFormula = (id: string, formula: Omit<PresetFormula, 'id'>) => {
    setPresetFormulas((prev) => prev.map((item) => item.id === id ? { ...formula, id } : item));
    addAudit('SỬA BÀI THUỐC MẪU', id, `Cập nhật bài thuốc ${formula.name}`);
    message.success('Đã cập nhật bài thuốc mẫu');
  };

  const deletePresetFormula = (id: string) => {
    const formula = presetFormulas.find((item) => item.id === id);
    if (!formula) return;
    setPresetFormulas((prev) => prev.filter((item) => item.id !== id));
    addAudit('XÓA BÀI THUỐC MẪU', id, `Xóa bài thuốc ${formula.name}`);
    message.success('Đã xóa bài thuốc mẫu');
  };

  const addAppointment = async (app: Omit<Appointment, 'id' | 'code' | 'status'>) => {
    let patient = patients.find((p) => p.phone === app.phone || p.name.toLowerCase() === app.patientName.toLowerCase());
    if (!patient || !/^[0-9a-f-]{36}$/i.test(patient.id)) {
      const rawPatient = await apiClient.post('/patients', { ho_ten: app.patientName, so_dien_thoai: app.phone });
      patient = mapApiPatient((rawPatient as any)?.data ?? rawPatient);
      setPatients((prev) => [patient!, ...prev]);
    }
    const raw = await apiClient.post('/appointments', {
      benh_nhan_id: patient.id,
      bat_dau_luc: `${app.date}T${app.time}:00`,
      ly_do_kham: app.reason,
    });
    const newApp = mapApiAppointment((raw as any)?.data ?? raw);
    setAppointments((prev) => [newApp, ...prev]);
    addAudit('ĐẶT LỊCH HẸN', newApp.code, `Hẹn khám cho ${app.patientName} lúc ${app.time} ngày ${app.date}`);
    message.success(`Đã đặt lịch hẹn khám thành công: ${newApp.code}`);
  };

  const checkInAppointment = async (appointmentId: string) => {
    const raw = await apiClient.post(`/appointments/${appointmentId}/check-in`);
    const updated = mapApiAppointment((raw as any)?.data ?? raw);
    setAppointments((prev) => prev.map((a) => (a.id === appointmentId ? updated : a)));
    const existingPat = patients.find((p) => p.name.toLowerCase() === updated.patientName.toLowerCase() || p.phone === updated.phone);
    if (existingPat) setActivePatientId(existingPat.id);
    message.success(`Đã tiếp đón bệnh nhân ${updated.patientName} vào hàng đợi khám`);
  };

  const updateDispensingStatus = (orderId: string, status: DispensingOrder['status']) => {
    const order = dispensingOrders.find((item) => item.id === orderId);
    if (!order) return false;
    if (status === 'DA_BOC') {
      if (order.status !== 'DANG_BOC') return false;
      if (!order.items.every((item) => item.checked)) {
        message.warning('Vui lòng xác nhận đã cân đủ tất cả vị thuốc');
        return false;
      }
      const today = new Date().toISOString().slice(0, 10);
      const nextLots = medicineLots.map((lot) => ({ ...lot }));
      const movements: StockMovement[] = [];
      const needs = new Map<string, number>();
      for (const item of order.items) needs.set(item.medicineName, (needs.get(item.medicineName) || 0) + Number(item.totalQty));
      for (const [name, required] of needs) {
        let remaining = required;
        const available = nextLots.filter((lot) => lot.medicineName === name && lot.quantity > 0 && (!lot.expDate || lot.expDate >= today))
          .sort((a, b) => (a.expDate || '9999-12-31').localeCompare(b.expDate || '9999-12-31'));
        for (const lot of available) {
          const used = Math.min(remaining, lot.quantity);
          lot.quantity -= used;
          if (used > 0) movements.push({ id: crypto.randomUUID(), date: new Date().toISOString(), type: 'OUT', reference: order.code, medicineName: name, lotNumber: lot.lotNumber, quantity: used });
          remaining -= used;
          if (remaining <= 0) break;
        }
        if (remaining > 0) {
          message.error(`Không đủ tồn kho hợp lệ cho ${name}: thiếu ${remaining} gam`);
          return false;
        }
      }
      setMedicineLots(nextLots);
      setStockMovements((prev) => [...movements, ...prev]);
      setMedicines((prev) => prev.map((med) => ({ ...med, stockQty: nextLots.filter((lot) => lot.medicineId === med.id).reduce((sum, lot) => sum + lot.quantity, 0) })));
      addAudit('XUẤT KHO BỐC THUỐC', orderId, `Trừ tồn kho theo lô cho phiếu ${order.code}`);
    }
    setDispensingOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
              pharmacist: currentUser?.name || 'DS. Trần Hữu Phúc',
            }
          : order
      )
    );
    addAudit('BỐC THUỐC', orderId, `Cập nhật trạng thái phiếu bốc thuốc sang ${status}`);
    message.success(`Cập nhật trạng thái phiếu bốc thuốc: ${status}`);
    return true;
  };

  const toggleDispensingItemCheck = (orderId: string, itemIndex: number) => {
    setDispensingOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const newItems = order.items.map((item, index) => index === itemIndex ? { ...item, checked: !item.checked } : item);
        return { ...order, items: newItems };
      })
    );
  };

  const payInvoice = (invoiceId: string, method: 'CASH' | 'VIETQR' | 'POS') => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'DA_THANH_TOAN',
              paymentMethod: method,
              paidAt: new Date().toLocaleString('vi-VN'),
            }
          : inv
      )
    );
    const inv = invoices.find((i) => i.id === invoiceId);
    addAudit('THU NGÂN', invoiceId, `Thanh toán thành công hóa đơn ${inv?.code} (${inv?.total.toLocaleString()} ₫) bằng ${method}`);
    message.success(`Thanh toán thành công hóa đơn ${inv?.code}!`);
  };

  const refundInvoice = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: 'HOAN_TIEN' } : inv))
    );
    addAudit('HOÀN TIỀN', invoiceId, 'Hoàn tiền viện phí hóa đơn');
    message.info('Đã xác nhận hoàn tiền viện phí');
  };

  const addStaff = (st: Omit<Staff, 'id' | 'code'>) => {
    const newCode = `NV-00${staffList.length + 1}`;
    setStaffList((prev) => [...prev, { ...st, id: `NV0${staffList.length + 1}`, code: newCode }]);
    addAudit('THÊM NHÂN SỰ', newCode, `Thêm nhân viên ${st.name} (${st.role})`);
    message.success(`Đã thêm nhân sự: ${st.name}`);
  };

  const updateStaff = (id: string, st: Omit<Staff, 'id' | 'code'>) => {
    setStaffList((prev) => prev.map((item) => item.id === id ? { ...st, id, code: item.code } : item));
    addAudit('CẬP NHẬT NHÂN SỰ', id, `Cập nhật thông tin nhân viên ${st.name}`);
    message.success('Đã cập nhật nhân sự');
  };

  const deactivateStaff = (id: string) => {
    const staff = staffList.find((item) => item.id === id);
    if (!staff || staff.status === 'INACTIVE') return;
    setStaffList((prev) => prev.map((item) => item.id === id ? { ...item, status: 'INACTIVE' } : item));
    addAudit('NGỪNG HOẠT ĐỘNG NHÂN SỰ', id, `Ngừng hoạt động nhân viên ${staff.name}`);
    message.success(`Đã ngừng hoạt động nhân viên ${staff.name}`);
  };

  const updateClinicSettings = (settings: ClinicSetting) => {
    setClinicSettings(settings);
    addAudit('CÀI ĐẶT PHÒNG KHÁM', 'phong_kham', 'Cập nhật thông tin và cấu hình giá khám phòng khám');
    message.success('Đã lưu cài đặt phòng khám thành công!');
  };

  return (
    <ClinicContext.Provider
      value={{
        currentUser,
        login,
        logout,
        patients,
        activePatientId,
        selectPatient,
        addPatient,
        updatePatient,
        deletePatient,
        claimPatient,
        updatePatientExamination,
        addPatientProcedure,
        removePatientProcedure,
        addPatientPrescription,
        applyPresetFormula,
        removePatientPrescription,
        finalizePrescription,
        procedures,
        addProcedure,
        updateProcedure,
        deleteProcedure,
        medicines,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        medicineLots,
        stockMovements,
        stockInReceipts,
        addStockInReceipt,
        updateStockInReceipt,
        deleteStockInReceipt,
        postStockInReceipt,
        presetFormulas,
        addPresetFormula,
        updatePresetFormula,
        deletePresetFormula,
        appointments,
        addAppointment,
        checkInAppointment,
        dispensingOrders,
        updateDispensingStatus,
        toggleDispensingItemCheck,
        invoices,
        payInvoice,
        refundInvoice,
        staffList,
        addStaff,
        updateStaff,
        deactivateStaff,
        clinicSettings,
        updateClinicSettings,
        auditLogs,
        activities,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const context = useContext(ClinicContext);
  if (!context) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
};
