/**
 * One-off cleanup: merges duplicate contacts so the new uniqueness rules can be enforced.
 *
 *   npm run contacts:merge            # dry run, prints the plan only
 *   npm run contacts:merge -- --apply # performs it
 *
 * Duplicates = active contacts sharing an email (case-insensitive), or sharing first + last name
 * within the same organization. In each group the "best" contact is kept (most filled-in fields,
 * then oldest). Engagements are re-pointed to the kept contact, blank fields on it are filled from
 * the duplicates, and the duplicates are soft-deleted (deletedAt set), not removed, so they can be recovered.
 */
import { PrismaClient, type Contact } from 'generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const apply = process.argv.includes('--apply');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const score = (c: Contact) => [c.title, c.email, c.phone].filter(Boolean).length;

async function main() {
  const contacts = await prisma.contact.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'asc' } });

  // Union-find over the two duplicate rules.
  const parent = new Map(contacts.map((c) => [c.id, c.id]));
  const find = (x: string): string => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x)!)), parent.get(x)!));
  const union = (a: string, b: string) => parent.set(find(a), find(b));

  const link = (keyOf: (c: Contact) => string | null) => {
    const seen = new Map<string, string>();
    for (const c of contacts) {
      const key = keyOf(c);
      if (!key) continue;
      const first = seen.get(key);
      if (first) union(first, c.id);
      else seen.set(key, c.id);
    }
  };
  link((c) => (c.email ? `e:${c.email.toLowerCase()}` : null));
  link((c) => `n:${c.organizationId}:${c.firstName.toLowerCase()}:${c.lastName.toLowerCase()}`);

  const groups = new Map<string, Contact[]>();
  for (const c of contacts) groups.set(find(c.id), [...(groups.get(find(c.id)) ?? []), c]);
  const dupGroups = [...groups.values()].filter((g) => g.length > 1);

  // Copies that were already deactivated (e.g. deleted by hand) may still hold engagements; move those onto the active contact.
  const orphans = await prisma.contact.findMany({ where: { deletedAt: { not: null } }, orderBy: { createdAt: 'asc' } });
  let moved = 0;
  for (const keep of contacts) {
    const copies = orphans.filter(
      (o) =>
        (keep.email && o.email?.toLowerCase() === keep.email.toLowerCase()) ||
        (o.organizationId === keep.organizationId && o.firstName.toLowerCase() === keep.firstName.toLowerCase() && o.lastName.toLowerCase() === keep.lastName.toLowerCase()),
    );
    for (const d of copies) {
      const engagements = await prisma.engagement.findMany({ where: { contacts: { some: { id: d.id } } }, select: { id: true } });
      if (engagements.length === 0) continue;
      console.log(`Move   ${engagements.length} engagement(s) from deactivated ${d.id} (${d.firstName} ${d.lastName}) to ${keep.id}`);
      moved += engagements.length;
      if (!apply) continue;
      for (const e of engagements) {
        await prisma.engagement.update({ where: { id: e.id }, data: { contacts: { disconnect: { id: d.id }, connect: { id: keep.id } } } });
      }
    }
  }

  if (dupGroups.length === 0) return console.log(moved ? (apply ? '\nDone.' : '\nDry run only. Re-run with --apply.') : 'No duplicate contacts found.');

  for (const group of dupGroups) {
    const [keep, ...dupes] = [...group].sort((a, b) => score(b) - score(a) || a.createdAt.getTime() - b.createdAt.getTime());
    console.log(`\nKeep   ${keep.id}  ${keep.firstName} ${keep.lastName} <${keep.email ?? '-'}>`);

    const fill = {
      title: keep.title ?? dupes.find((d) => d.title)?.title ?? null,
      email: keep.email ?? dupes.find((d) => d.email)?.email ?? null,
      phone: keep.phone ?? dupes.find((d) => d.phone)?.phone ?? null,
    };

    for (const d of dupes) {
      const engagements = await prisma.engagement.findMany({ where: { contacts: { some: { id: d.id } } }, select: { id: true } });
      console.log(`Merge  ${d.id}  ${d.firstName} ${d.lastName}  (${engagements.length} engagement(s) move to the kept contact)`);
      if (!apply) continue;
      for (const e of engagements) {
        await prisma.engagement.update({
          where: { id: e.id },
          data: { contacts: { disconnect: { id: d.id }, connect: { id: keep.id } } },
        });
      }
      await prisma.contact.update({ where: { id: d.id }, data: { deletedAt: new Date() } });
    }
    if (apply) await prisma.contact.update({ where: { id: keep.id }, data: fill });
  }

  console.log(apply ? '\nDone.' : '\nDry run only. Re-run with --apply to perform these changes.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
