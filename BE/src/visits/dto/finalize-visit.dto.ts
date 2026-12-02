import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';

class FinalizeProcedureDto {
  @IsString() name!: string;
  @IsOptional() @IsNumber() price?: number;
  @IsOptional() @IsString() note?: string;
}

class FinalizeMedicineDto {
  @IsString() name!: string;
  @IsNumber() qty!: number;
  @IsString() unit!: string;
  @IsOptional() @IsNumber() price?: number;
  @IsOptional() @IsString() usage?: string;
}

export class FinalizeVisitDto {
  @IsOptional() @IsUUID() nhan_vien_ke_id?: string;
  @IsOptional() @IsNumber() nhiet_do?: number;
  @IsOptional() @IsNumber() huyet_ap_tam_thu?: number;
  @IsOptional() @IsNumber() huyet_ap_tam_truong?: number;
  @IsOptional() @IsNumber() nhip_tim?: number;
  @IsOptional() @IsNumber() can_nang_kg?: number;
  @IsOptional() @IsNumber() chieu_cao_cm?: number;
  @IsOptional() @IsString() chan_doan_y_hoc_co_truyen?: string;
  @IsOptional() @IsString() chan_doan_y_hoc_hien_dai?: string;
  @IsOptional() @IsString() ghi_chu_bac_si?: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => FinalizeProcedureDto) procedures!: FinalizeProcedureDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => FinalizeMedicineDto) prescription!: FinalizeMedicineDto[];
}
