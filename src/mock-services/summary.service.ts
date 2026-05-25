import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SummaryService {
  private readonly logger = new Logger(SummaryService.name);

  generateSummary(callId: string, payload?: Record<string, any>): string {
    this.logger.log(`Generating summary for callId: ${callId}`);
    return `Mock AI Summary generated. Caller discussed: ${payload?.topic || 'general inquiry'}.`;
  }
}
