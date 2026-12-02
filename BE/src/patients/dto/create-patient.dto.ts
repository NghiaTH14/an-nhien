import { IsDateString, IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @MaxLength(255)
  ho_ten!: string;

  @IsOptional()
  @IsDateString()
  ngay_sinh?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  gioi_tinh?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  so_dien_thoai?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @IsString()
  dia_chi?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  so_dinh_danh?: string;

  @IsOptional()
  @IsString()
  ghi_chu_di_ung?: string;
}
