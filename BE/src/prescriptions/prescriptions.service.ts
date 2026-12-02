import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { nguon_don_thuoc, trang_thai_don_thuoc } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';

@Injectable()
export class PrescriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status?: trang_thai_don_thuoc) {
    return this.prisma.don_thuoc.findMany({
      where: status ? { trang_thai: status } : undefined,
      orderBy: { tao_luc: 'desc' },
      include: {
        lan_kham: { include: { benh_nhan: true } },
        nhan_vien: true,
        chi_tiet_don_thuoc: { include: { duoc_lieu: true, don_vi_tinh: true } },
        phieu_boc_thuoc: true,
      },
    });
  }

  async findOne(id: string) {
    const prescription = await this.prisma.don_thuoc.findUnique({
      where: { don_thuoc_id: id },
      include: {
        lan_kham: { include: { benh_nhan: true } },
        nhan_vien: true,
        chi_tiet_don_thuoc: { include: { duoc_lieu: true, don_vi_tinh: true } },
        phieu_boc_thuoc: true,
      },
    });
    if (!prescription) throw new NotFoundException('Không tìm thấy đơn thuốc');
    return prescription;
  }

  async create(dto: CreatePrescriptionDto) {
    const visit = await this.prisma.lan_kham.findUnique({ where: { lan_kham_id: dto.lan_kham_id } });
    if (!visit) throw new NotFoundException('Không tìm thấy lần khám');
    if (!dto.items.length) throw new BadRequestException('Đơn thuốc phải có ít nhất một dược liệu');

    return this.prisma.$transaction(async (tx) => {
      const prescription = await tx.don_thuoc.create({
        data: {
          lan_kham_id: dto.lan_kham_id,
          nhan_vien_ke_id: dto.nhan_vien_ke_id,
          bai_thuoc_mau_id: dto.bai_thuoc_mau_id,
          nguon_don_thuoc: dto.bai_thuoc_mau_id ? nguon_don_thuoc.tu_bai_thuoc_mau : nguon_don_thuoc.nhap_thu_cong,
          trang_thai: trang_thai_don_thuoc.da_ke,
          so_ngay_dung: dto.so_ngay_dung,
          huong_dan_su_dung: dto.huong_dan_su_dung,
          cach_bao_che: dto.cach_bao_che,
          chi_tiet_don_thuoc: {
            create: dto.items.map((item, index) => ({
              duoc_lieu_id: item.duoc_lieu_id,
              don_vi_tinh_id: item.don_vi_tinh_id,
              so_luong: item.so_luong,
              mo_ta_lieu_dung: item.mo_ta_lieu_dung,
              cach_bao_che: item.cach_bao_che,
              ghi_chu: item.ghi_chu,
              thu_tu: index,
            })),
          },
        },
        include: { chi_tiet_don_thuoc: true },
      });
      await tx.lan_kham.update({ where: { lan_kham_id: dto.lan_kham_id }, data: { trang_thai: 'da_hoan_tat', ket_thuc_luc: new Date() } });
      return prescription;
    });
  }

  async updateStatus(id: string, status: trang_thai_don_thuoc) {
    await this.findOne(id);
    return this.prisma.don_thuoc.update({ where: { don_thuoc_id: id }, data: { trang_thai: status } });
  }
}
