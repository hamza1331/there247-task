import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { SummaryService } from './summary.service';

@Module({
  providers: [NotificationService, SummaryService],
  exports: [NotificationService, SummaryService],
})
export class MockServicesModule {}
