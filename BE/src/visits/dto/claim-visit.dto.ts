import { IsUUID } from 'class-validator';

export class ClaimVisitDto {
  @IsUUID()
  nhan_vien_id!: string;
}
