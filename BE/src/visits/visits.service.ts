import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { trang_thai_lan_kham } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateClinicalRecordDto } from './dto/update-clinical-record.dto';
import { ClaimVisitDto } from './dto/claim-visit.dto';
import { FinalizeVisitDto } from './dto/finalize-visit.dto';

@Injectable()
export class VisitsService {
  constructor(private readonly prisma: PrismaService) {}

  findByPatient(patientId: string) {
    return this.prisma.lan_kham.findMany({
      where: { benh_nhan_id: patientId },
      orderBy: { tao_luc: 'desc' },
      include: { ho_so_lam_sang: { include: { chi_so_sinh_ton: true } }, don_thuoc: { include: { chi_tiet_don_thuoc: true } }, hoa_don: true, chi_dinh_thu_thuat: { include: { thu_thuat: true } } },
    });
  }

  findQueue() {
    return this.prisma.lan_kham.findMany({
      where: { trang_thai: trang_thai_lan_kham.dang_cho },
      orderBy: { tao_luc: 'asc' },
      include: { benh_nhan: true, lich_hen: true },
    });
  }

  async findOne(id: string) {
    const visit = await this.prisma.lan_kham.findUnique({
      where: { lan_kham_id: id },
      include: { benh_nhan: true, ho_so_lam_sang: { include: { chi_so_sinh_ton: true } }, don_thuoc: { include: { chi_tiet_don_thuoc: true } }, hoa_don: true, chi_dinh_thu_thuat: { include: { thu_thuat: true } } },
    });
    if (!visit) throw new NotFoundException('Không tìm thấy lần khám');
    return visit;
  }

  async create(dto: CreateVisitDto) {
    const last = await this.prisma.lan_kham.findFirst({ where: { benh_nhan_id: dto.benh_nhan_id }, orderBy: { so_lan_kham: 'desc' } });
    return this.prisma.lan_kham.create({
      data: { benh_nhan_id: dto.benh_nhan_id, lich_hen_id: dto.lich_hen_id, so_lan_kham: (last?.so_lan_kham ?? 0) + 1, trang_thai: trang_thai_lan_kham.dang_cho },
      include: { benh_nhan: true },
    });
  }

  async claim(id: string, dto: ClaimVisitDto) {
    const result = await this.prisma.lan_kham.updateMany({
      where: { lan_kham_id: id, trang_thai: trang_thai_lan_kham.dang_cho },
      data: { trang_thai: trang_thai_lan_kham.dang_kham, nhan_vien_id: dto.nhan_vien_id, bat_dau_luc: new Date() },
    });
    if (result.count === 0) throw new ConflictException('Bệnh nhân đã được bác sĩ khác tiếp nhận hoặc không còn trong hàng đợi');
    return this.findOne(id);
  }

  async updateClinical(id: string, dto: UpdateClinicalRecordDto) {
    await this.findOne(id);
    const { nhiet_do, huyet_ap_tam_thu, huyet_ap_tam_truong, nhip_tim, nhip_tho, can_nang_kg, chieu_cao_cm, ...record } = dto;
    return this.prisma.$transaction(async (tx) => {
      const clinical = await tx.ho_so_lam_sang.upsert({ where: { lan_kham_id: id }, create: { lan_kham_id: id, ...record }, update: { ...record, cap_nhat_luc: new Date() } });
      if ([nhiet_do, huyet_ap_tam_thu, huyet_ap_tam_truong, nhip_tim, nhip_tho, can_nang_kg, chieu_cao_cm].some((v) => v !== undefined)) {
        await tx.chi_so_sinh_ton.create({ data: { ho_so_lam_sang_id: clinical.ho_so_lam_sang_id, nhiet_do, huyet_ap_tam_thu, huyet_ap_tam_truong, nhip_tim, nhip_tho, can_nang_kg, chieu_cao_cm } });
      }
      return tx.lan_kham.update({ where: { lan_kham_id: id }, data: { trang_thai: trang_thai_lan_kham.dang_kham }, include: { ho_so_lam_sang: { include: { chi_so_sinh_ton: true } } } });
    });
  }

  async finalize(id: string, dto: FinalizeVisitDto) {
    const visit = await this.findOne(id);
    const staffId = dto.nhan_vien_ke_id || visit.nhan_vien_id;
    if (!staffId) throw new NotFoundException('Lượt khám chưa được gắn bác sĩ kê đơn');
    return this.prisma.$transaction(async (tx) => {
      const clinical = await tx.ho_so_lam_sang.upsert({
        where: { lan_kham_id: id },
        create: { lan_kham_id: id, chan_doan_y_hoc_co_truyen: dto.chan_doan_y_hoc_co_truyen, chan_doan_y_hoc_hien_dai: dto.chan_doan_y_hoc_hien_dai, ghi_chu_bac_si: dto.ghi_chu_bac_si },
        update: { chan_doan_y_hoc_co_truyen: dto.chan_doan_y_hoc_co_truyen, chan_doan_y_hoc_hien_dai: dto.chan_doan_y_hoc_hien_dai, ghi_chu_bac_si: dto.ghi_chu_bac_si, cap_nhat_luc: new Date() },
      });
      if ([dto.nhiet_do, dto.huyet_ap_tam_thu, dto.huyet_ap_tam_truong, dto.nhip_tim, dto.can_nang_kg, dto.chieu_cao_cm].some((v) => v !== undefined)) {
        await tx.chi_so_sinh_ton.create({ data: { ho_so_lam_sang_id: clinical.ho_so_lam_sang_id, nhiet_do: dto.nhiet_do, huyet_ap_tam_thu: dto.huyet_ap_tam_thu, huyet_ap_tam_truong: dto.huyet_ap_tam_truong, nhip_tim: dto.nhip_tim, can_nang_kg: dto.can_nang_kg, chieu_cao_cm: dto.chieu_cao_cm } });
      }
      for (const [index, procedure] of dto.procedures.entries()) {
        let catalog = await tx.thu_thuat.findFirst({ where: { ten_thu_thuat: procedure.name } });
        if (!catalog) catalog = await tx.thu_thuat.create({ data: { ma_thu_thuat: `TT-${Date.now()}-${index}`, ten_thu_thuat: procedure.name, don_gia: procedure.price ?? 0 } });
        await tx.chi_dinh_thu_thuat.create({ data: { lan_kham_id: id, thu_thuat_id: catalog.thu_thuat_id, don_gia: procedure.price ?? catalog.don_gia, ghi_chu: procedure.note } });
      }
      if (dto.prescription.length) {
        const units = new Map<string, string>();
        for (const medicine of dto.prescription) {
          let unit = units.has(medicine.unit) ? await tx.don_vi_tinh.findUnique({ where: { don_vi_tinh_id: units.get(medicine.unit)! } }) : await tx.don_vi_tinh.findFirst({ where: { ten_don_vi: medicine.unit } });
          if (!unit) unit = await tx.don_vi_tinh.create({ data: { ma_don_vi: medicine.unit.toUpperCase().slice(0, 20), ten_don_vi: medicine.unit } });
          units.set(medicine.unit, unit.don_vi_tinh_id);
          let herb = await tx.duoc_lieu.findFirst({ where: { ten_duoc_lieu: medicine.name } });
          if (!herb) herb = await tx.duoc_lieu.create({ data: { ma_duoc_lieu: `DL-${Date.now()}-${units.size}`, ten_duoc_lieu: medicine.name, don_vi_tinh_id: unit.don_vi_tinh_id } });
          const existing = await tx.don_thuoc.findFirst({ where: { lan_kham_id: id } });
          if (!existing) {
            await tx.don_thuoc.create({ data: { lan_kham_id: id, nhan_vien_ke_id: staffId, nguon_don_thuoc: 'nhap_thu_cong', trang_thai: 'da_ke', chi_tiet_don_thuoc: { create: { duoc_lieu_id: herb.duoc_lieu_id, don_vi_tinh_id: unit.don_vi_tinh_id, so_luong: medicine.qty, mo_ta_lieu_dung: medicine.usage } } } });
          } else {
            await tx.chi_tiet_don_thuoc.upsert({ where: { don_thuoc_id_duoc_lieu_id: { don_thuoc_id: existing.don_thuoc_id, duoc_lieu_id: herb.duoc_lieu_id } }, create: { don_thuoc_id: existing.don_thuoc_id, duoc_lieu_id: herb.duoc_lieu_id, don_vi_tinh_id: unit.don_vi_tinh_id, so_luong: medicine.qty, mo_ta_lieu_dung: medicine.usage }, update: { so_luong: medicine.qty, mo_ta_lieu_dung: medicine.usage } });
          }
        }
      }
      return tx.lan_kham.update({ where: { lan_kham_id: id }, data: { trang_thai: 'da_hoan_tat', ket_thuc_luc: new Date(), nhan_vien_id: staffId }, include: { ho_so_lam_sang: { include: { chi_so_sinh_ton: true } }, don_thuoc: { include: { chi_tiet_don_thuoc: true } }, chi_dinh_thu_thuat: { include: { thu_thuat: true } } } });
    });
  }

  complete(id: string) {
    return this.prisma.lan_kham.update({ where: { lan_kham_id: id }, data: { trang_thai: trang_thai_lan_kham.da_hoan_tat, ket_thuc_luc: new Date() } });
  }
}
