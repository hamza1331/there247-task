import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Call, CallDocument } from './schemas/call.schema';
import { InboundCallDto } from './dto/inbound-call.dto';

@Injectable()
export class CallsService {
  private readonly logger = new Logger(CallsService.name);

  constructor(
    @InjectModel(Call.name) private callModel: Model<CallDocument>,
    @InjectQueue('calls') private readonly callsQueue: Queue,
  ) {}

  async processInboundCall(dto: InboundCallDto): Promise<any> {
    try {
      // 1. Create and persist initial call record (without summary)
      const newCall = new this.callModel({
        ...dto,
      });

      const savedCall = await newCall.save();
      this.logger.log(`Call record ${savedCall.callId} saved successfully. status: pending`);

      // 2. Dispatch job to Queue for summary and notification
      await this.callsQueue.add('process-call', {
        callId: dto.callId,
        payload: dto.payload,
        to: dto.to,
      });

      return { 
        success: true, 
        message: 'Call received and processing started', 
        callId: savedCall.callId 
      };
    } catch (error: any) {
      if (error.code === 11000) {
        this.logger.warn(`Idempotency hit: Call ${dto.callId} is already processed. Acknowledging safely.`);
        return { success: true, message: 'Call already processed', duplicate: true };
      }
      this.logger.error(`Failed to process call: ${error.message}`);
      throw error;
    }
  }

  async getCalls(): Promise<Call[]> {
    return this.callModel.find().lean().sort({ createdAt: -1 }).exec();
  }
}
