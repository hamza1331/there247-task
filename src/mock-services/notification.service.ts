import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  async sendSms(to: string, message: string): Promise<void> {
    this.logger.log(`[MOCK SMS] Sending to ${to}: ${message}`);
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    this.logger.log(`[MOCK SMS] Successfully sent to ${to}.`);
  }
}
