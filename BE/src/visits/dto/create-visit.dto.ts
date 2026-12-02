import { IsOptional, IsUUID } from 'class-validator';

export class CreateVisitDto {
  @IsUUID()
  benh_nhan_id!: string;

  @IsOptional()
  @IsUUID()
  lich_hen_id?: string;

  @IsOptional()
  @IsUUID()
  nhan_vien_id?: string;
}
