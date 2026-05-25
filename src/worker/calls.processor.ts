import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { SummaryService } from '../mock-services/summary.service';
import { NotificationService } from '../mock-services/notification.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Call, CallDocument } from '../calls/schemas/call.schema';

@Processor('calls')
export class CallsProcessor extends WorkerHost {
  private readonly logger = new Logger(CallsProcessor.name);

  constructor(
    @InjectModel(Call.name) private callModel: Model<CallDocument>,
    private readonly summaryService: SummaryService,
    private readonly notificationService: NotificationService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { callId, payload, to } = job.data;
    this.logger.log(`Processing job ${job.id} for callId: ${callId}`);

    try {
      // 1. Generate Summary
      const summary = this.summaryService.generateSummary(callId, payload);

      // 2. Update Call Record in DB with the summary
      await this.callModel.findOneAndUpdate(
        { callId },
        { summary, status: 'processed' },
      );

      // 3. Trigger Mock SMS Notification
      await this.notificationService.sendSms(
        to,
        `Your call ${callId} has been summarized: ${summary.substring(0, 50)}...`,
      );

      this.logger.log(`Successfully completed job for callId: ${callId}`);
      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to process job for callId: ${callId}`, error);
      throw error;
    }
  }
}
