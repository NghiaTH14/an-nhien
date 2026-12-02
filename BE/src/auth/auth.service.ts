import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(username: string, password: string) {
    const user = await this.prisma.nguoi_dung.findUnique({
      where: { ten_dang_nhap: username },
      include: { nguoi_dung_vai_tro: { include: { vai_tro: true } }, nhan_vien: true },
    });
    if (!user || !user.dang_hoat_dong || user.mat_khau_ma_hoa !== password) {
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');
    }

    await this.prisma.nguoi_dung.update({ where: { nguoi_dung_id: user.nguoi_dung_id }, data: { dang_nhap_cuoi_luc: new Date() } });
    return {
      user: {
        id: user.nguoi_dung_id,
        username: user.ten_dang_nhap,
        name: user.ho_ten,
        roles: user.nguoi_dung_vai_tro.map((item) => item.vai_tro.ma_vai_tro),
        staffId: user.nhan_vien?.nhan_vien_id ?? null,
      },
    };
  }
}
