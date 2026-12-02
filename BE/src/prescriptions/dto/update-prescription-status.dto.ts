import { IsEnum } from 'class-validator';
import { trang_thai_don_thuoc } from '@prisma/client';

export class UpdatePrescriptionStatusDto {
  @IsEnum(trang_thai_don_thuoc)
  trang_thai!: trang_thai_don_thuoc;
}
