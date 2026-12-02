import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { trang_thai_hoa_don } from '@prisma/client';
import { BillingService } from './billing.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { PayInvoiceDto } from './dto/pay-invoice.dto';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  findAll(@Query('status') status?: trang_thai_hoa_don) { return this.billingService.findAll(status); }

  @Get('invoices/:id')
  findOne(@Param('id') id: string) { return this.billingService.findOne(id); }

  @Post('invoices')
  create(@Body() dto: CreateInvoiceDto) { return this.billingService.create(dto); }

  @Post('invoices/:id/payments')
  pay(@Param('id') id: string, @Body() dto: PayInvoiceDto) { return this.billingService.pay(id, dto); }
}
