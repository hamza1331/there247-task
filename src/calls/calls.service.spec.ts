import { Test, TestingModule } from '@nestjs/testing';
import { CallsService } from './calls.service';
import { getModelToken } from '@nestjs/mongoose';
import { getQueueToken } from '@nestjs/bullmq';
import { Call } from './schemas/call.schema';
import { InboundCallDto } from './dto/inbound-call.dto';

describe('CallsService', () => {
  let service: CallsService;
  let mockQueue: any;

  beforeEach(async () => {
    mockQueue = {
      add: jest.fn().mockResolvedValue({ id: 'job_id' }),
    };

    const MockModel = function(data: any) {
      this.data = data;
      this.save = jest.fn().mockResolvedValue({ ...data, _id: '123' });
    };
    MockModel.find = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CallsService,
        {
          provide: getModelToken(Call.name),
          useValue: MockModel,
        },
        {
          provide: getQueueToken('calls'),
          useValue: mockQueue,
        },
      ],
    }).compile();

    service = module.get<CallsService>(CallsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should successfully store a record and add a job to the queue', async () => {
    const dto: InboundCallDto = {
      callId: 'call1',
      from: '+123',
      to: '+456',
      status: 'completed',
    };

    const result = await service.processInboundCall(dto);

    expect(result.success).toBe(true);
    expect(result.message).toContain('received and processing started');
    expect(mockQueue.add).toHaveBeenCalledWith('process-call', {
      callId: 'call1',
      payload: undefined,
      to: '+456',
    });
  });

  it('should prevent duplication when idempotency hits (Unique constraint error 11000)', async () => {
    const MockModelThrows = function(data: any) {
        this.save = jest.fn().mockRejectedValue({ code: 11000 });
    };
    const mod = await Test.createTestingModule({
        providers: [
          CallsService,
          { provide: getModelToken(Call.name), useValue: MockModelThrows },
          { provide: getQueueToken('calls'), useValue: mockQueue },
        ],
      }).compile();
    
    const duplicateService = mod.get<CallsService>(CallsService);

    const dto: InboundCallDto = {
      callId: 'call1',
      from: '+123',
      to: '+456',
      status: 'completed',
    };

    const result = await duplicateService.processInboundCall(dto);

    expect(result.success).toBe(true);
    expect(result.duplicate).toBe(true);
    expect(mockQueue.add).not.toHaveBeenCalled();
  });
});
