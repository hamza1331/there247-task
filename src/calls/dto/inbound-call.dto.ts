import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class InboundCallDto {
  @IsString()
  @IsNotEmpty()
  callId: string;

  @IsString()
  @IsNotEmpty()
  from: string;

  @IsString()
  @IsNotEmpty()
  to: string;

  @IsString()
  @IsNotEmpty()
  status: string;

  @IsOptional()
  @IsObject()
  payload?: Record<string, any>;
}
