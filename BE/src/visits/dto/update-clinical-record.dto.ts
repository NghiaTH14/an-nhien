import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateClinicalRecordDto {
  @IsOptional() @IsString() ly_do_kham?: string;
  @IsOptional() @IsString() qua_trinh_benh?: string;
  @IsOptional() @IsString() tien_su_benh?: string;
  @IsOptional() @IsString() chan_doan_y_hoc_hien_dai?: string;
  @IsOptional() @IsString() chan_doan_y_hoc_co_truyen?: string;
  @IsOptional() @IsString() huong_dieu_tri?: string;
  @IsOptional() @IsString() ghi_chu_bac_si?: string;
  @IsOptional() @IsNumber() @Min(30) @Max(250) nhiet_do?: number;
  @IsOptional() @IsNumber() @Min(20) @Max(300) huyet_ap_tam_thu?: number;
  @IsOptional() @IsNumber() @Min(20) @Max(200) huyet_ap_tam_truong?: number;
  @IsOptional() @IsNumber() @Min(20) @Max(250) nhip_tim?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(100) nhip_tho?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(400) can_nang_kg?: number;
  @IsOptional() @IsNumber() @Min(30) @Max(250) chieu_cao_cm?: number;
}
