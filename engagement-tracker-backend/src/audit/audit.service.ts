import { Injectable } from '@nestjs/common';
import { AuditLog, AuditLogDocument } from './mongodb/audit.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';

export type AuditFilter = {
    actorId?: string;
    action?: string;
    dateFrom?: Date;
    dateTo?: Date;
};

const SENSITIVE_KEYS = new Set(['password', 'token', 'access_token']);

/** Deep-copies a value, dropping secrets such as password hashes so they never reach the audit log. */
function redact(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(redact);
    if (value instanceof Date || value === null || typeof value !== 'object') return value;
    return Object.fromEntries(
        Object.entries(value as Record<string, unknown>)
            .filter(([key]) => !SENSITIVE_KEYS.has(key))
            .map(([key, v]) => [key, redact(v)]),
    );
}

@Injectable()
export class AuditService {
    constructor(@InjectModel(AuditLog.name) private auditModel: Model<AuditLogDocument>) {}

    async log(data: Partial<AuditLog>) {
        await this.auditModel.create({
            ...data,
            ...(data.before !== undefined && { before: redact(data.before) }),
            ...(data.after !== undefined && { after: redact(data.after) }),
            ...(data.metadata !== undefined && { metadata: redact(data.metadata) }),
        } as Partial<AuditLog>);
    }

    async findAll() {
        return await this.auditModel.find().sort({ createdAt: -1 });
    }

    async filter(filters: AuditFilter) {
        const where: QueryFilter<AuditLogDocument> = {};

        if (filters.actorId) where.actorId = filters.actorId;
        if (filters.action) where.action = filters.action;

        if (filters.dateFrom || filters.dateTo) {
            where.createdAt = {};
            if (filters.dateFrom) where.createdAt.$gte = filters.dateFrom;
            if (filters.dateTo) where.createdAt.$lte = filters.dateTo;
        }

        return await this.auditModel.find(where).sort({ createdAt: -1 });
    }

    async findOne(id: string) {
        return await this.auditModel.findById(id);
    }
}