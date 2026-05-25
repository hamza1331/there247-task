import { Controller, Post, Get, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CallsService } from './calls.service';
import { InboundCallDto } from './dto/inbound-call.dto';

@Controller('calls')
export class CallsController {
  constructor(private readonly callsService: CallsService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Body() dto: InboundCallDto) {
    return this.callsService.processInboundCall(dto);
  }

  @Get()
  async getCalls() {
    return this.callsService.getCalls();
  }
}
