import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(search?: string) {
    return this.prisma.benh_nhan.findMany({
      where: search
        ? {
            OR: [
              { ho_ten: { contains: search, mode: 'insensitive' } },
              { ma_benh_nhan: { contains: search, mode: 'insensitive' } },
              { so_dien_thoai: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { tao_luc: 'desc' },
      include: {
        nguoi_lien_he: true,
        lan_kham: { orderBy: { tao_luc: 'desc' }, take: 1 },
      },
    });
  }

  async findOne(id: string) {
    const patient = await this.prisma.benh_nhan.findUnique({
      where: { benh_nhan_id: id },
      include: {
        nguoi_lien_he: true,
        lan_kham: {
          orderBy: { tao_luc: 'desc' },
          include: { ho_so_lam_sang: true, don_thuoc: true, hoa_don: true },
        },
      },
    });
    if (!patient) throw new NotFoundException('Không tìm thấy bệnh nhân');
    return patient;
  }

  async findHistoryByPhone(phone: string) {
    const patients = await this.prisma.benh_nhan.findMany({
      where: { so_dien_thoai: phone },
      orderBy: { cap_nhat_luc: 'desc' },
      include: {
        lan_kham: {
          orderBy: { tao_luc: 'desc' },
          include: {
            nhan_vien: true,
            ho_so_lam_sang: { include: { chi_so_sinh_ton: true } },
            don_thuoc: { include: { chi_tiet_don_thuoc: { include: { duoc_lieu: true, don_vi_tinh: true } } } },
            hoa_don: true,
            chi_dinh_thu_thuat: { include: { thu_thuat: true } },
          },
        },
      },
    });
    if (!patients.length) throw new NotFoundException('Không tìm thấy bệnh nhân theo số điện thoại');
    const visits = patients.flatMap((patient) => patient.lan_kham).sort((a, b) => a.tao_luc.getTime() - b.tao_luc.getTime()).map((visit, index) => ({ ...visit, so_lan_kham: index + 1 }));
    return { ...patients[0], lan_kham: visits, so_lan_kham: visits.length };
  }

  create(dto: CreatePatientDto) {
    return this.prisma.benh_nhan.create({
      data: {
        ma_benh_nhan: `BN-${Date.now()}`,
        ho_ten: dto.ho_ten,
        ngay_sinh: dto.ngay_sinh ? new Date(dto.ngay_sinh) : undefined,
        gioi_tinh: dto.gioi_tinh,
        so_dien_thoai: dto.so_dien_thoai,
        email: dto.email,
        dia_chi: dto.dia_chi,
        so_dinh_danh: dto.so_dinh_danh,
        ghi_chu_di_ung: dto.ghi_chu_di_ung,
      },
    });
  }

  async update(id: string, dto: UpdatePatientDto) {
    await this.findOne(id);
    return this.prisma.benh_nhan.update({
      where: { benh_nhan_id: id },
      data: {
        ...dto,
        ngay_sinh: dto.ngay_sinh ? new Date(dto.ngay_sinh) : undefined,
        cap_nhat_luc: new Date(),
      },
    });
  }

  async remove(id: string) {
    const patient = await this.findOne(id);
    const hasCompletedVisit = patient.lan_kham.some((visit) => visit.trang_thai !== 'dang_cho');
    if (hasCompletedVisit) throw new BadRequestException('Không thể xóa bệnh nhân đã có lịch sử khám');
    return this.prisma.$transaction(async (tx) => {
      await tx.lich_hen.deleteMany({ where: { benh_nhan_id: id } });
      await tx.lan_kham.deleteMany({ where: { benh_nhan_id: id } });
      return tx.benh_nhan.delete({ where: { benh_nhan_id: id } });
    });
  }
}
