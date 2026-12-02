import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAppointmentDto {
  @IsUUID()
  benh_nhan_id!: string;

  @IsOptional()
  @IsUUID()
  nhan_vien_id?: string;

  @IsDateString()
  bat_dau_luc!: string;

  @IsOptional()
  @IsDateString()
  ket_thuc_luc?: string;

  @IsOptional()
  @IsString()
  ly_do_kham?: string;

  @IsOptional()
  @IsString()
  ghi_chu?: string;
}
