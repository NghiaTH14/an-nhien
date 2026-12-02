import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, IsUUID, Min, ValidateNested } from 'class-validator';

class PrescriptionItemDto {
  @IsUUID()
  duoc_lieu_id!: string;

  @IsUUID()
  don_vi_tinh_id!: string;

  @IsInt()
  @Min(1)
  so_luong!: number;

  @IsOptional()
  @IsString()
  mo_ta_lieu_dung?: string;

  @IsOptional()
  @IsString()
  cach_bao_che?: string;

  @IsOptional()
  @IsString()
  ghi_chu?: string;
}

export class CreatePrescriptionDto {
  @IsUUID()
  lan_kham_id!: string;

  @IsUUID()
  nhan_vien_ke_id!: string;

  @IsOptional()
  @IsUUID()
  bai_thuoc_mau_id?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  so_ngay_dung?: number;

  @IsOptional()
  @IsString()
  huong_dan_su_dung?: string;

  @IsOptional()
  @IsString()
  cach_bao_che?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items!: PrescriptionItemDto[];
}
