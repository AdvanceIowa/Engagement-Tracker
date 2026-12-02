import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ErrorLogDocument = HydratedDocument<ErrorLog>;

@Schema({ collection: 'error_logs', timestamps: { createdAt: true, updatedAt: false }, versionKey: false })
export class ErrorLog {
  @Prop()
  actorId?: string;

  @Prop()
  statusCode?: number;

  @Prop()
  method?: string;

  @Prop()
  path?: string;

  @Prop()
  name?: string;

  @Prop({ required: true })
  message!: string;

  @Prop()
  stack?: string;

  @Prop({ type: Object })
  response?: Record<string, unknown>;

  @Prop()
  ipAddress?: string;

  @Prop()
  userAgent?: string;
}

export const ErrorLogSchema = SchemaFactory.createForClass(ErrorLog);

ErrorLogSchema.index({ createdAt: -1 });
ErrorLogSchema.index({ statusCode: 1 });
ErrorLogSchema.index({ actorId: 1 });
ErrorLogSchema.index({ path: 1 });