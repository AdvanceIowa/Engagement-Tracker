import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { ConfigService } from '@nestjs/config';



@Injectable()
export class PrismaService extends PrismaClient {
  constructor(config: ConfigService) {
    const adapter = new PrismaPg({
      connectionString: config.get('DATABASE_URL'),
    });
    super({ adapter });
  }
}

// Wraps a PrismaService instance with simplified soft-delete behavior.
export function withSoftDeletes(prisma: PrismaClient) {
  const applySoftDeleteFilter = (model: string, args: any) => {
    switch (model) {
      case 'User':
      case 'Organization':
      case 'Contact':
      case 'Engagement':
      case 'Faculty':
        // Only default to "not deleted" when the caller hasn't already
        // filtered on deletedAt themselves (e.g. restoring a soft-deleted row).
        if (!args.where || !('deletedAt' in args.where)) {
          args.where = {
            ...args.where,
            deletedAt: null,
          };
        }
        break;
    }
  };
  return prisma.$extends({
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          applySoftDeleteFilter(model, args);
          return query(args);
        },
        async updateMany({ model, args, query }) {
          applySoftDeleteFilter(model, args);
          return query(args);
        },
        async findFirst({ model, args, query }) {
          applySoftDeleteFilter(model, args);
          return query(args);
        },
        async count({ model, args, query }) {
          applySoftDeleteFilter(model, args);
          return query(args);
        },
        async delete({ model, args, query }) {
          switch (model) {
            case 'User':
              return prisma.user.update({ where: args.where, data: { deletedAt: new Date() } });
            case 'Organization':
              return prisma.organization.update({ where: args.where, data: { deletedAt: new Date() } });
            case 'Contact':
              return prisma.contact.update({ where: args.where, data: { deletedAt: new Date() } });
            case 'Engagement':
              return prisma.engagement.update({ where: args.where, data: { deletedAt: new Date() } });
            case 'Faculty':
              return prisma.faculty.update({ where: args.where, data: { deletedAt: new Date() } });
            default:
              return query(args);
          }
        },
        async deleteMany({ model, args, query }) {
          switch (model) {
            case 'User':
              return prisma.user.updateMany({ where: args.where, data: { deletedAt: new Date() } });
            case 'Organization':
              return prisma.organization.updateMany({ where: args.where, data: { deletedAt: new Date() } });
            case 'Contact':
              return prisma.contact.updateMany({ where: args.where, data: { deletedAt: new Date() } });
            case 'Engagement':
              return prisma.engagement.updateMany({ where: args.where, data: { deletedAt: new Date() } });
            case 'Faculty':
              return prisma.faculty.updateMany({ where: args.where, data: { deletedAt: new Date() } });
            default:
              return query(args);
          }
        },
      },
    },
  });
}