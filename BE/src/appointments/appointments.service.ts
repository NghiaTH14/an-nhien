import { Injectable, NotFoundException } from '@nestjs/common';
import { trang_thai_lan_kham, trang_thai_lich_hen } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(from?: string, to?: string) {
    return this.prisma.lich_hen.findMany({
      where: {
        bat_dau_luc: {
          gte: from ? new Date(from) : undefined,
          lte: to ? new Date(to) : undefined,
        },
      },
      orderBy: { bat_dau_luc: 'asc' },
      include: { benh_nhan: true, nhan_vien: true, lan_kham: true },
    });
  }

  async findOne(id: string) {
    const appointment = await this.prisma.lich_hen.findUnique({
      where: { lich_hen_id: id },
      include: { benh_nhan: true, nhan_vien: true, lan_kham: true },
    });
    if (!appointment) throw new NotFoundException('Không tìm thấy lịch hẹn');
    return appointment;
  }

  create(dto: CreateAppointmentDto) {
    return this.prisma.lich_hen.create({
      data: {
        benh_nhan_id: dto.benh_nhan_id,
        nhan_vien_id: dto.nhan_vien_id,
        bat_dau_luc: new Date(dto.bat_dau_luc),
        ket_thuc_luc: dto.ket_thuc_luc ? new Date(dto.ket_thuc_luc) : undefined,
        ly_do_kham: dto.ly_do_kham,
        ghi_chu: dto.ghi_chu,
      },
      include: { benh_nhan: true, nhan_vien: true },
    });
  }

  async update(id: string, dto: UpdateAppointmentDto) {
    await this.findOne(id);
    return this.prisma.lich_hen.update({
      where: { lich_hen_id: id },
      data: {
        benh_nhan_id: dto.benh_nhan_id,
        nhan_vien_id: dto.nhan_vien_id,
        bat_dau_luc: dto.bat_dau_luc ? new Date(dto.bat_dau_luc) : undefined,
        ket_thuc_luc: dto.ket_thuc_luc ? new Date(dto.ket_thuc_luc) : undefined,
        ly_do_kham: dto.ly_do_kham,
        ghi_chu: dto.ghi_chu,
        trang_thai: dto.trang_thai,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.lich_hen.delete({ where: { lich_hen_id: id } });
  }

  async checkIn(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const appointment = await tx.lich_hen.findUnique({ where: { lich_hen_id: id }, include: { lan_kham: true, benh_nhan: true } });
      if (!appointment) throw new NotFoundException('Không tìm thấy lịch hẹn');
      if (appointment.lan_kham) {
        return tx.lich_hen.update({ where: { lich_hen_id: id }, data: { trang_thai: trang_thai_lich_hen.da_den }, include: { benh_nhan: true, lan_kham: true } });
      }
      const lastVisit = await tx.lan_kham.findFirst({ where: { benh_nhan_id: appointment.benh_nhan_id }, orderBy: { so_lan_kham: 'desc' } });
      await tx.lan_kham.create({ data: { benh_nhan_id: appointment.benh_nhan_id, lich_hen_id: id, so_lan_kham: (lastVisit?.so_lan_kham ?? 0) + 1, trang_thai: trang_thai_lan_kham.dang_cho } });
      return tx.lich_hen.update({ where: { lich_hen_id: id }, data: { trang_thai: trang_thai_lich_hen.da_den }, include: { benh_nhan: true, lan_kham: true } });
    });
  }
}
