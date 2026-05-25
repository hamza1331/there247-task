import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { CallsProcessor } from './calls.processor';
import { MockServicesModule } from '../mock-services/mock-services.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Call, CallSchema } from '../calls/schemas/call.schema';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'calls',
    }),
    MongooseModule.forFeature([{ name: Call.name, schema: CallSchema }]),
    MockServicesModule,
  ],
  providers: [CallsProcessor],
  exports: [BullModule],
})
export class WorkerModule {}
