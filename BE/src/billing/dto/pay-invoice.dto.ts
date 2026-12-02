import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { phuong_thuc_thanh_toan } from '@prisma/client';

export class PayInvoiceDto {
  @IsNumber() @Min(0.01) so_tien!: number;
  @IsEnum(phuong_thuc_thanh_toan) phuong_thuc!: phuong_thuc_thanh_toan;
  @IsOptional() @IsString() ma_giao_dich?: string;
  @IsOptional() @IsString() ghi_chu?: string;
}
