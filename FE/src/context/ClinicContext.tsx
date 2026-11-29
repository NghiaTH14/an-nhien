import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Patient,
  Procedure,
  Medicine,
  MedicineLot,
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
} from '@/types';
import { message } from 'antd';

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

interface ClinicContextType {
  currentUser: AppUser | null;
  login: (username: string, role: 'doctor' | 'receptionist') => void;
  logout: () => void;
  patients: Patient[];
  activePatientId: string | null;
  selectPatient: (id: string) => void;
  addPatient: (data: Partial<Patient>) => void;
  deletePatient: (id: string) => void;
  updatePatientExamination: (id: string, vitals: Vitals, tuChan: TuChan, diagnosis: string, packs?: number, guide?: string) => void;
  addPatientProcedure: (patientId: string, procedureId: string) => void;
  removePatientProcedure: (patientId: string, index: number) => void;
  addPatientPrescription: (patientId: string, medicineId: string, qty: number) => void;
  applyPresetFormula: (patientId: string, formulaId: string) => void;
  removePatientPrescription: (patientId: string, index: number) => void;
  finalizePrescription: (patientId: string) => void;
  procedures: Procedure[];
  addProcedure: (proc: Omit<Procedure, 'id'>) => void;
  medicines: Medicine[];
  addMedicine: (med: Omit<Medicine, 'id'>) => void;
  medicineLots: MedicineLot[];
  stockInReceipts: StockInReceipt[];
  addStockInReceipt: (receipt: Omit<StockInReceipt, 'id' | 'code'>) => void;
  presetFormulas: PresetFormula[];
  appointments: Appointment[];
  addAppointment: (app: Omit<Appointment, 'id' | 'code' | 'status'>) => void;
  checkInAppointment: (appointmentId: string) => void;
  dispensingOrders: DispensingOrder[];
  updateDispensingStatus: (orderId: string, status: DispensingOrder['status']) => void;
  toggleDispensingItemCheck: (orderId: string, itemIndex: number) => void;
  invoices: Invoice[];
  payInvoice: (invoiceId: string, method: 'CASH' | 'VIETQR' | 'POS') => void;
  refundInvoice: (invoiceId: string) => void;
  staffList: Staff[];
  addStaff: (st: Omit<Staff, 'id' | 'code'>) => void;
  clinicSettings: ClinicSetting;
  updateClinicSettings: (settings: ClinicSetting) => void;
  auditLogs: AuditLog[];
  activities: RecentActivity[];
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const s = localStorage.getItem('anhien_current_user');
    return s ? JSON.parse(s) : { username: 'bs.ha', name: 'Bs. Trương Văn Hà', role: 'doctor' };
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

  const [medicineLots] = useState<MedicineLot[]>(initialMedicineLots);
  const [stockInReceipts, setStockInReceipts] = useState<StockInReceipt[]>(initialStockInReceipts);
  const [presetFormulas] = useState<PresetFormula[]>(initialPresetFormulas);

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

  const [staffList, setStaffList] = useState<Staff[]>(initialStaff);
  const [clinicSettings, setClinicSettings] = useState<ClinicSetting>(initialClinicSetting);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [activities, setActivities] = useState<RecentActivity[]>([]);

  const [activePatientId, setActivePatientId] = useState<string | null>(() => {
    return patients.length > 0 ? patients[0].id : null;
  });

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

  const login = (username: string, role: 'doctor' | 'receptionist') => {
    const user: AppUser = {
      username,
      role,
      name: role === 'doctor' ? 'Bs. Trương Văn Hà' : 'Lê Thị Thu Thảo (Lễ tân)',
    };
    setCurrentUser(user);
    addAudit('ĐĂNG NHẬP', user.username, `Đăng nhập vào hệ thống với vai trò ${role}`);
    message.success(`Đăng nhập thành công với vai trò ${role === 'doctor' ? 'Bác sĩ YHCT' : 'Lễ tân / Thu ngân'}`);
  };

  const logout = () => {
    addAudit('ĐĂNG XUẤT', currentUser?.username || '', 'Đăng xuất khỏi hệ thống');
    setCurrentUser(null);
    message.info('Đã đăng xuất khỏi hệ thống');
  };

  const selectPatient = (id: string) => {
    setActivePatientId(id);
  };

  const addPatient = (data: Partial<Patient>) => {
    const newId = `BN0${String(patients.length + 25).padStart(2, '0')}`;
    const newPat: Patient = {
      id: newId,
      name: data.name || 'Bệnh nhân mới',
      yob: data.yob || 1990,
      gender: data.gender || 'Nam',
      phone: data.phone || '',
      bhyt: data.bhyt || '',
      address: data.address || '',
      contact: data.contact,
      status: 'Chờ khám',
      symptom: data.symptom || '',
      vitals: { bp: '', pulse: '', temp: '', weight: '', height: '', respiration: '' },
      tuChan: { vong: '', van: '', vanAn: '', thiet: '' },
      diagnosis: '',
      procedures: [],
      prescription: [],
      packs: 5,
      concoctionGuide: 'Sắc 3 chén nước lấy 1 chén, uống ấm sau ăn 30 phút.',
      timeline: [
        {
          date: new Date().toLocaleString('vi-VN'),
          doctor: currentUser?.name || 'Lễ tân',
          summary: 'Tiếp nhận bệnh nhân mới đăng ký khám.',
        },
      ],
    };
    setPatients((prev) => [newPat, ...prev]);
    setActivePatientId(newId);
    addAudit('TIẾP ĐÓN', newId, `Tiếp nhận bệnh nhân ${newPat.name}`);
    message.success(`Đã tiếp nhận bệnh nhân ${newPat.name} (${newId})`);
  };

  const deletePatient = (id: string) => {
    const pat = patients.find((p) => p.id === id);
    setPatients((prev) => prev.filter((p) => p.id !== id));
    if (activePatientId === id) {
      const remaining = patients.filter((p) => p.id !== id);
      setActivePatientId(remaining.length > 0 ? remaining[0].id : null);
    }
    addAudit('XÓA HỒ SƠ', id, `Xóa hồ sơ bệnh nhân ${pat?.name || id}`);
    message.success(`Đã xóa hồ sơ bệnh nhân ${pat?.name || id}`);
  };

  const updatePatientExamination = (
    id: string,
    vitals: Vitals,
    tuChan: TuChan,
    diagnosis: string,
    packs?: number,
    guide?: string
  ) => {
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

  const finalizePrescription = (patientId: string) => {
    const pat = patients.find((p) => p.id === patientId);
    if (!pat || pat.prescription.length === 0) {
      message.warning('Đơn thuốc chưa có vị thuốc nào');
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
    message.success(`Đã lưu đơn thuốc, tạo phiếu bốc thuốc và hóa đơn viện phí (${newInvoice.total.toLocaleString()} ₫)!`);
  };

  const addProcedure = (proc: Omit<Procedure, 'id'>) => {
    const newId = `P0${procedures.length + 1}`;
    setProcedures((prev) => [...prev, { ...proc, id: newId }]);
    addAudit('THÊM THỦ THUẬT', newId, `Thêm thủ thuật mới: ${proc.name}`);
    message.success(`Đã thêm thủ thuật: ${proc.name}`);
  };

  const addMedicine = (med: Omit<Medicine, 'id'>) => {
    const newId = `M0${medicines.length + 1}`;
    setMedicines((prev) => [...prev, { ...med, id: newId }]);
    addAudit('THÊM DƯỢC LIỆU', newId, `Thêm vị thuốc: ${med.name}`);
    message.success(`Đã thêm vị thuốc: ${med.name}`);
  };

  const addStockInReceipt = (receipt: Omit<StockInReceipt, 'id' | 'code'>) => {
    const newCode = `PNK-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(stockInReceipts.length + 1).padStart(2, '0')}`;
    const newRc: StockInReceipt = {
      ...receipt,
      id: `NK0${stockInReceipts.length + 1}`,
      code: newCode,
    };
    setStockInReceipts((prev) => [newRc, ...prev]);
    addAudit('NHẬP KHO DƯỢC LIỆU', newCode, `Nhập kho từ ${receipt.supplierName} - ${receipt.totalAmount.toLocaleString()} ₫`);
    message.success(`Đã tạo phiếu nhập kho ${newCode}`);
  };

  const addAppointment = (app: Omit<Appointment, 'id' | 'code' | 'status'>) => {
    const newCode = `LH-${new Date().getFullYear()}-${String(appointments.length + 1).padStart(3, '0')}`;
    const newApp: Appointment = {
      ...app,
      id: `AP0${appointments.length + 1}`,
      code: newCode,
      status: 'CHO_KHAM',
    };
    setAppointments((prev) => [newApp, ...prev]);
    addAudit('ĐẶT LỊCH HẸN', newCode, `Hẹn khám cho ${app.patientName} lúc ${app.time} ngày ${app.date}`);
    message.success(`Đã đặt lịch hẹn khám thành công: ${newCode}`);
  };

  const checkInAppointment = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, status: 'DANG_KHAM' } : a))
    );
    const app = appointments.find((a) => a.id === appointmentId);
    if (app) {
      // Find patient or create quick record
      const existingPat = patients.find((p) => p.name.toLowerCase() === app.patientName.toLowerCase() || p.phone === app.phone);
      if (existingPat) {
        setActivePatientId(existingPat.id);
        message.success(`Đã tiếp đón bệnh nhân ${app.patientName} vào phòng khám`);
      } else {
        addPatient({
          name: app.patientName,
          phone: app.phone,
          symptom: app.reason,
        });
      }
    }
  };

  const updateDispensingStatus = (orderId: string, status: DispensingOrder['status']) => {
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
  };

  const toggleDispensingItemCheck = (orderId: string, itemIndex: number) => {
    setDispensingOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const newItems = [...order.items];
        newItems[itemIndex].checked = !newItems[itemIndex].checked;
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
        deletePatient,
        updatePatientExamination,
        addPatientProcedure,
        removePatientProcedure,
        addPatientPrescription,
        applyPresetFormula,
        removePatientPrescription,
        finalizePrescription,
        procedures,
        addProcedure,
        medicines,
        addMedicine,
        medicineLots,
        stockInReceipts,
        addStockInReceipt,
        presetFormulas,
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
