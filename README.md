# An Nhiên Clinic - Hệ Thống Quản Trị Phòng Khám Y Học Cổ Truyền (ERP)

Hệ thống quản lý phòng khám đa khoa và y học cổ truyền **An Nhiên Y Quán** với đầy đủ các nghiệp vụ tiếp đón, chẩn trị Tứ Chẩn, chỉ định thủ thuật, kê đơn thuốc thang cổ phương, bốc thuốc, quản lý kho dược liệu theo lô và thu ngân viện phí.

---

## 🏗️ Kiến trúc Công nghệ

### 1. Backend (`/BE`)
- **Framework:** NestJS + TypeScript
- **Database:** PostgreSQL (chạy qua Docker Compose)
- **ORM:** Prisma
- **API Documentation:** Swagger UI tại `/docs`
- **Bảo mật & Chuẩn hóa:** Helmet, CORS, ValidationPipe toàn cục
- **API Prefix:** `/api/v1` (Health check: `GET /api/v1/health`)

### 2. Frontend (`/FE`)
- **Core:** React 19 + TypeScript + Vite 6
- **UI Framework:** Ant Design v5 (`antd` + `@ant-design/icons`)
- **Định tuyến:** React Router (`react-router-dom`)
- **HTTP Client:** Axios client cấu hình proxy `/api` tới backend
- **Bảng màu:** Emerald Green Y học cổ truyền thanh nhã (`#064e3b`, `#059669`, `#ecfdf5`)

---

## 📋 Các Phân hệ Nghiệp vụ (Mapping ERD)

1. **Lịch hẹn & Tiếp đón (`/appointments`)**: `lich_hen`, `nguoi_lien_he`
2. **Khám bệnh & Bệnh nhân (`/patients`)**: `benh_nhan`, `lan_kham`, `ho_so_lam_sang`, `chi_so_sinh_ton`, `chan_doan`
   - Đo sinh hiệu (Mạch, Huyết áp, Nhiệt độ, Nhịp thở, BMI)
   - Khám Tứ Chẩn Đông Y: Vọng, Văn, Vấn, Thiết
   - Chỉ định thủ thuật: Châm cứu, Xoa bóp bấm huyệt, Giác hơi, Cấy chỉ
   - Kê đơn thuốc thang cổ phương mẫu (Bát Trân Thang, Tứ Vật Thang...)
3. **Danh mục Thủ thuật (`/procedures`)**: Quản lý kỹ thuật và đơn giá
4. **Kho Dược & Nhập kho (`/inventory`)**: `kho_thuoc`, `duoc_lieu`, `lo_thuoc`, `phieu_nhap_kho`, `nha_cung_cap`, `bai_thuoc_mau`
5. **Phòng Bốc Thuốc (`/dispensary`)**: `phieu_boc_thuoc`, `don_thuoc` (Checklist cân bốc, in nhãn thang & hướng dẫn sắc)
6. **Thu ngân & Hóa đơn (`/billing`)**: `hoa_don`, `thanh_toan`, `hoan_tien` (Hỗ trợ Tiền mặt, Thẻ POS, VietQR)
7. **Nhân sự & Phân quyền (`/staff`)**: `nhan_vien`, `vai_tro`, `nguoi_dung`
8. **Thiết lập & Nhật ký (`/settings`)**: `phong_kham`, `nhat_ky_thay_doi` (Audit logs)

---

## 🚀 Hướng dẫn Cài đặt & Khởi chạy

### 1. Khởi động Backend
```bash
cd BE
npm install
# Khởi động PostgreSQL
docker compose up -d
# Khởi chạy server
npm run start:dev
```
- Backend API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- Health check: http://localhost:3000/api/v1/health

### 2. Khởi động Frontend
```bash
cd FE
npm install
npm run dev
```
- Frontend Web App: http://localhost:5173
- Tài khoản dùng thử: `bs.ha` / mật khẩu `123` (vai trò Bác sĩ YHCT hoặc Lễ tân)
