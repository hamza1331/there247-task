import { Test, TestingModule } from '@nestjs/testing';
import { CallsProcessor } from './calls.processor';
import { getModelToken } from '@nestjs/mongoose';
import { SummaryService } from '../mock-services/summary.service';
import { NotificationService } from '../mock-services/notification.service';
import { Call } from '../calls/schemas/call.schema';

describe('CallsProcessor', () => {
  let processor: CallsProcessor;
  let summaryService: SummaryService;
  let notificationService: NotificationService;
  let mockCallModel: any;

  beforeEach(async () => {
    mockCallModel = {
      findOneAndUpdate: jest.fn().mockResolvedValue({}),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CallsProcessor,
        {
          provide: getModelToken(Call.name),
          useValue: mockCallModel,
        },
        {
          provide: SummaryService,
          useValue: { generateSummary: jest.fn().mockReturnValue('Mock Summary') },
        },
        {
          provide: NotificationService,
          useValue: { sendSms: jest.fn().mockResolvedValue(true) },
        },
      ],
    }).compile();

    processor = module.get<CallsProcessor>(CallsProcessor);
    summaryService = module.get<SummaryService>(SummaryService);
    notificationService = module.get<NotificationService>(NotificationService);
  });

  it('should be defined', () => {
    expect(processor).toBeDefined();
  });

  it('should process a job correctly', async () => {
    const job: any = {
      id: '1',
      data: {
        callId: 'call123',
        payload: { topic: 'test' },
        to: '+123456789',
      },
    };

    await processor.process(job);

    expect(summaryService.generateSummary).toHaveBeenCalledWith('call123', { topic: 'test' });
    expect(mockCallModel.findOneAndUpdate).toHaveBeenCalledWith(
      { callId: 'call123' },
      { summary: 'Mock Summary', status: 'processed' },
    );
    expect(notificationService.sendSms).toHaveBeenCalledWith(
      '+123456789',
      expect.stringContaining('Mock Summary'),
    );
  });
});
