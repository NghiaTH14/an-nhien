import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateClinicalRecordDto } from './dto/update-clinical-record.dto';
import { VisitsService } from './visits.service';
import { ClaimVisitDto } from './dto/claim-visit.dto';
import { FinalizeVisitDto } from './dto/finalize-visit.dto';

@ApiTags('visits')
@Controller('visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @Get()
  findByPatient(@Query('patientId') patientId: string) { return this.visitsService.findByPatient(patientId); }

  @Get('queue')
  findQueue() { return this.visitsService.findQueue(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.visitsService.findOne(id); }

  @Post()
  create(@Body() dto: CreateVisitDto) { return this.visitsService.create(dto); }

  @Post(':id/claim')
  claim(@Param('id') id: string, @Body() dto: ClaimVisitDto) { return this.visitsService.claim(id, dto); }

  @Patch(':id/clinical')
  updateClinical(@Param('id') id: string, @Body() dto: UpdateClinicalRecordDto) { return this.visitsService.updateClinical(id, dto); }

  @Post(':id/complete')
  complete(@Param('id') id: string) { return this.visitsService.complete(id); }

  @Post(':id/finalize')
  finalize(@Param('id') id: string, @Body() dto: FinalizeVisitDto) { return this.visitsService.finalize(id, dto); }
}
