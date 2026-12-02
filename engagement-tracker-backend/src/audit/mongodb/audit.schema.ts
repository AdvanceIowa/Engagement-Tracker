import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

export const AuditActions = [
  'USER_CREATED',
  'USER_UPDATED',
  'USER_ROLE_CHANGED',
  'USER_RECOVERED',
  'USER_DELETED',
  'USER_LOGGED_IN',
  'USER_LOGGED_OUT',
  'CONTACT_CREATED',
  'CONTACT_UPDATED',
  'CONTACT_DELETED',
  'CONTACT_RECOVERED',
  'USER_PASSWORD_CHANGED',
  'ORGANIZATION_CREATED',
  'ORGANIZATION_UPDATED',
  'ORGANIZATION_DELETED',
  'ORGANIZATION_RESTORED',
  'ENGAGEMENT_CREATED',
  'ENGAGEMENT_UPDATED',
  'ENGAGEMENT_DELETED',
  'ENGAGEMENT_RECOVERED',
  'ENGAGEMENT_STATUS_CHANGED',
  'PASSWORD_RESET_REQUESTED',
  'PASSWORD_RESET_COMPLETED',
  'UNAUTHORIZED_ADMIN_ACCESS',
  'PROGRAM_CREATED',
  'PROGRAM_UPDATED',
  'PROGRAM_DELETED',
  'PROGRAM_RECOVERED',
  'COUNSELING_CREATED',
  'COUNSELING_UPDATED',
  'COUNSELING_DELETED',
  'COUNSELING_RECOVERED',
  'SPEAKING_DETAILS_CREATED',
  'SPEAKING_DETAILS_UPDATED',
  'SPEAKING_DETAILS_DELETED',
  'ORGANIZATIONAL_DETAILS_CREATED',
  'ORGANIZATIONAL_DETAILS_DELETED',
  'BUSINESS_ASSISTANCE_DETAILS_CREATED',
  'BUSINESS_ASSISTANCE_DETAILS_UPDATED',
  'BUSINESS_ASSISTANCE_DETAILS_DELETED',
  'ATTACHMENT_UPLOADED',
  'ATTACHMENT_DELETED',
  'FACULTY_CREATED',
  'FACULTY_UPDATED',
  'FACULTY_DELETED',
  'FACULTY_RESTORED',
  'INDUSTRY_CREATED',
  'INDUSTRY_UPDATED',
  'INDUSTRY_DELETED',
  'INDUSTRY_RECOVERED',
  'CATEGORY_CREATED',
  'CATEGORY_UPDATED',
  'CATEGORY_DELETED',
  'CATEGORY_RECOVERED',
  'CATEGORY_FIELD_CREATED',
  'CATEGORY_FIELD_UPDATED',
  'CATEGORY_FIELD_DELETED',
];

@Schema({ timestamps: { createdAt: true, updatedAt: false }, versionKey: false})
export class AuditLog {
  
  @Prop()
  actorId?: string;

  @Prop({ required: true, enum: AuditActions })
  action!: string;

  @Prop({ type: Object })
  before?: Record<string, unknown>;

  @Prop({ type: Object })
  after?: Record<string, unknown>;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;

  @Prop()
  ipAddress?: string;

  @Prop()
  userAgent?: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

AuditLogSchema.index({ actorId: 1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ createdAt: -1 });