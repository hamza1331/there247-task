import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CallDocument = HydratedDocument<Call>;

@Schema({ timestamps: true })
export class Call {
  // We use callId for standard identification and idempotency
  @Prop({ required: true, unique: true })
  callId: string;

  @Prop({ required: true })
  from: string;

  @Prop({ required: true })
  to: string;

  @Prop({ required: true })
  status: string;

  @Prop({ type: Object, required: false })
  payload: Record<string, any>;

  @Prop({ required: false })
  summary: string;
}

export const CallSchema = SchemaFactory.createForClass(Call);
