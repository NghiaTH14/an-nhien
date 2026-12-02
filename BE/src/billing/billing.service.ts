import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { phuong_thuc_thanh_toan, trang_thai_hoa_don } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status?: trang_thai_hoa_don) {
    return this.prisma.hoa_don.findMany({ where: status ? { trang_thai: status } : undefined, orderBy: { tao_luc: 'desc' }, include: { benh_nhan: true, lan_kham: true, thanh_toan: true, chi_tiet_hoa_don: true } });
  }

  async findOne(id: string) {
    const invoice = await this.prisma.hoa_don.findUnique({ where: { hoa_don_id: id }, include: { benh_nhan: true, lan_kham: true, thanh_toan: true, chi_tiet_hoa_don: true } });
    if (!invoice) throw new NotFoundException('Không tìm thấy hóa đơn');
    return invoice;
  }

  create(dto: CreateInvoiceDto) {
    const exam = dto.tien_kham ?? 0;
    const procedure = dto.tien_thu_thuat ?? 0;
    const medicine = dto.tien_thuoc ?? 0;
    const beforeDiscount = dto.tien_truoc_giam ?? exam + procedure + medicine;
    const discount = dto.tien_giam ?? 0;
    return this.prisma.hoa_don.create({
      data: { so_hoa_don: `HD-${Date.now()}`, lan_kham_id: dto.lan_kham_id, benh_nhan_id: dto.benh_nhan_id, tien_truoc_giam: beforeDiscount, tien_giam: discount, tong_tien: Math.max(0, beforeDiscount - discount), trang_thai: trang_thai_hoa_don.da_phat_hanh, chi_tiet_hoa_don: { create: [
        ...(exam ? [{ loai_dich_vu: 'KHAM', mo_ta: 'Phí khám', so_luong: 1, don_gia: exam, thanh_tien: exam }] : []),
        ...(procedure ? [{ loai_dich_vu: 'THU_THUAT', mo_ta: 'Phí thủ thuật', so_luong: 1, don_gia: procedure, thanh_tien: procedure }] : []),
        ...(medicine ? [{ loai_dich_vu: 'THUOC', mo_ta: 'Tiền thuốc', so_luong: 1, don_gia: medicine, thanh_tien: medicine }] : []),
      ] }, phat_hanh_luc: new Date() },
      include: { chi_tiet_hoa_don: true },
    });
  }

  async pay(id: string, dto: { so_tien: number; phuong_thuc: phuong_thuc_thanh_toan; ma_giao_dich?: string; ghi_chu?: string }) {
    const invoice = await this.findOne(id);
    const paid = invoice.thanh_toan.reduce((sum, item) => sum + Number(item.so_tien), 0);
    const remaining = Number(invoice.tong_tien) - paid;
    if (dto.so_tien > remaining) throw new BadRequestException('Số tiền thanh toán vượt quá số tiền còn phải thu');
    return this.prisma.$transaction(async (tx) => {
      await tx.thanh_toan.create({ data: { hoa_don_id: id, so_tien: dto.so_tien, phuong_thuc: dto.phuong_thuc, ma_giao_dich: dto.ma_giao_dich, ghi_chu: dto.ghi_chu } });
      const newPaid = paid + dto.so_tien;
      return tx.hoa_don.update({ where: { hoa_don_id: id }, data: { trang_thai: newPaid >= Number(invoice.tong_tien) ? trang_thai_hoa_don.da_thanh_toan : trang_thai_hoa_don.thanh_toan_mot_phan }, include: { thanh_toan: true } });
    });
  }
}
