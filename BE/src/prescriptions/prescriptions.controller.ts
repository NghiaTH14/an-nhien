import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { trang_thai_don_thuoc } from '@prisma/client';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionStatusDto } from './dto/update-prescription-status.dto';
import { PrescriptionsService } from './prescriptions.service';

@ApiTags('prescriptions')
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Get()
  findAll(@Query('status') status?: trang_thai_don_thuoc) { return this.prescriptionsService.findAll(status); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.prescriptionsService.findOne(id); }

  @Post()
  create(@Body() dto: CreatePrescriptionDto) { return this.prescriptionsService.create(dto); }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdatePrescriptionStatusDto) { return this.prescriptionsService.updateStatus(id, dto.trang_thai); }
}
