import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateInvoiceDto {
  @IsUUID() lan_kham_id!: string;
  @IsUUID() benh_nhan_id!: string;
  @IsOptional() @IsNumber() @Min(0) tien_truoc_giam?: number;
  @IsOptional() @IsNumber() @Min(0) tien_giam?: number;
  @IsOptional() @IsNumber() @Min(0) tien_kham?: number;
  @IsOptional() @IsNumber() @Min(0) tien_thuoc?: number;
  @IsOptional() @IsNumber() @Min(0) tien_thu_thuat?: number;
  @IsOptional() @IsString() ghi_chu?: string;
}
