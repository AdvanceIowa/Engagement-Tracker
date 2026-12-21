import { PrismaClient } from '../generated/prisma/client';
import { UserRole } from '../generated/prisma/client';
import * as argon from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import "dotenv/config"

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {

   const required = [
   "DATABASE_URL",
   "ADMIN_EMAIL",
   "ADMIN_PASSWORD",
   "ADMIN_FIRST_NAME",
   "ADMIN_LAST_NAME",
   "STRATEGIC_GROWTH",
   "BUSINESS_SUCCESSION",
   ];

  for (const key of required) {
    if (!process.env[key]) {
        throw new Error(`${key} is missing`);
    }
  }
  const password = await argon.hash(process.env.ADMIN_PASSWORD!);

  await prisma.$transaction([
    // PROGRAMS
    prisma.program.upsert({
        where: {
        name: process.env.STRATEGIC_GROWTH!,
        },
        update: {},
        create: {
        name: process.env.STRATEGIC_GROWTH!,
        },
    }),
    prisma.program.upsert({
        where: {
        name: process.env.BUSINESS_SUCCESSION!,
        },
        update: {},
        create: {
        name: process.env.BUSINESS_SUCCESSION!,
        },
    }),

    // CATEGORIES
    prisma.category.upsert({
        where: { key: 'SPEAKING' },
        update: {},
        create: { key: 'SPEAKING', name: 'Speaking' },
    }),
    prisma.category.upsert({
        where: { key: 'ORGANIZATIONAL' },
        update: {},
        create: { key: 'ORGANIZATIONAL', name: 'Organizational' },
    }),
    prisma.category.upsert({
        where: { key: 'BUSINESS_ASSISTANCE' },
        update: {},
        create: { key: 'BUSINESS_ASSISTANCE', name: 'Business Assistance' },
    }),

    // INDUSTRIES
    prisma.industry.upsert({
        where: { name: 'ESOP' },
        update: {},
        create: { name: 'ESOP' },
    }),
    prisma.industry.upsert({
        where: { name: 'Family Owned' },
        update: {},
        create: { name: 'Family Owned' },
    }),
    prisma.industry.upsert({
        where: { name: 'Privately Owned' },
        update: {},
        create: { name: 'Privately Owned' },
    }),
    prisma.industry.upsert({
        where: { name: 'Other' },
        update: {},
        create: { name: 'Other' },
    }),

    // USER
    prisma.user.upsert({
        where: {
        email: process.env.ADMIN_EMAIL!,
        },
        update: {
            firstName: process.env.ADMIN_FIRST_NAME!,
            lastName: process.env.ADMIN_LAST_NAME!,
            password,
            role: UserRole.ADMIN,
        },
        create: {
        email: process.env.ADMIN_EMAIL!,
        firstName: process.env.ADMIN_FIRST_NAME!,
        lastName: process.env.ADMIN_LAST_NAME!,
        password,
        role: UserRole.ADMIN
        },
    })
  ])

  console.log('Seed completed');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });