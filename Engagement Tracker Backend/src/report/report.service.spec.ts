import ExcelJS from 'exceljs';
import { BadRequestException } from '@nestjs/common';
import { ReportService } from './report.service';
import { fiscalYearRange, matchCounty, matchStateCode } from './geo';
import { toXlsx, reportFilename } from './report.exporter';

jest.mock('src/prisma/prisma.service', () => ({ PrismaService: class {} }));
// pdfkit's ESM-only dependency (fontkit) can't load under ts-jest; PDF output is covered by a live check instead.
jest.mock('pdfkit', () => class {});

const org = (id: string, name: string, county: string, state = 'IA') => ({
  id, name, county, state, zipCode: '50613', industry: { name: 'Manufacturing' },
});

function engagement(over: Record<string, unknown>) {
  return {
    id: String(Math.random()),
    date: new Date('2025-10-15T12:00:00Z'),
    venueCounty: null, venueState: null, venueCity: null, venueZipCode: null,
    programs: [], counselings: [], faculty: [],
    category: { name: 'Speaking Engagement' },
    speaking: null, organization: null,
    ...over,
  };
}

const programs = [{ name: 'Business Succession' }, { name: 'Strategic Growth' }];
const BS = { id: 'p1', name: 'Business Succession' };
const SG = { id: 'p2', name: 'Strategic Growth' };

function makeService(engagements: unknown[]) {
  const prisma = {
    engagement: { findMany: jest.fn().mockResolvedValue(engagements) },
    program: { findMany: jest.fn().mockResolvedValue(programs) },
  };
  return { service: new ReportService(prisma as never), prisma };
}

describe('geo helpers', () => {
  it('matches counties and states loosely', () => {
    expect(matchCounty('black hawk COUNTY')).toBe('Black Hawk');
    expect(matchCounty("O'Brien")).toBe("O'Brien");
    expect(matchCounty('Narnia')).toBeNull();
    expect(matchStateCode('Iowa')).toBe('IA');
    expect(matchStateCode('ia')).toBe('IA');
    expect(matchStateCode('Atlantis')).toBeNull();
  });

  it('fiscal year runs Jul 1 to Jun 30', () => {
    const { start, end } = fiscalYearRange(2026);
    expect(start.toISOString()).toBe('2025-07-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-07-01T00:00:00.000Z');
  });
});

describe('ReportService', () => {
  it('rejects invalid years', async () => {
    const { service } = makeService([]);
    await expect(service.build('clients', 1800)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('queries only completed, non-deleted engagements inside the fiscal year', async () => {
    const { service, prisma } = makeService([]);
    await service.build('clients', 2026);
    const where = prisma.engagement.findMany.mock.calls[0][0].where;
    expect(where.deletedAt).toBeNull();
    expect(where.status).toBe('COMPLETED');
    expect(where.date.gte.toISOString()).toBe('2025-07-01T00:00:00.000Z');
    expect(where.date.lt.toISOString()).toBe('2026-07-01T00:00:00.000Z');
  });

  it('counts an organization once per program, even with many engagements', async () => {
    const acme = org('o1', 'Acme', 'Black Hawk');
    const { service } = makeService([
      engagement({ organization: acme, venueCounty: 'Black Hawk', programs: [BS] }),
      engagement({ organization: acme, venueCounty: 'Black Hawk', programs: [BS, SG] }),
      engagement({ organization: acme, venueCounty: 'Black Hawk', programs: [SG] }),
    ]);
    const report = await service.build('clients', 2026);
    const county = report.sheets[0];
    const row = county.rows.find((r) => r[0] === 'Black Hawk')!;
    // [county, Business Succession, Strategic Growth, TOTAL]
    expect(row).toEqual(['Black Hawk', 1, 1, 1]);
    expect(county.totals).toEqual(['TOTAL', 1, 1, 1]);
  });

  it('counts each organization-less event as its own client and falls back to org county', async () => {
    const { service } = makeService([
      engagement({ venueCounty: 'Polk County', venueState: 'Iowa', programs: [BS] }),
      engagement({ venueCounty: 'Polk', venueState: 'IA', programs: [BS] }),
      engagement({ organization: org('o2', 'Beta', 'Linn'), programs: [SG] }), // no venue -> org county
    ]);
    const report = await service.build('clients', 2026);
    const rows = report.sheets[0].rows;
    expect(rows.find((r) => r[0] === 'Polk')).toEqual(['Polk', 2, 0, 2]);
    expect(rows.find((r) => r[0] === 'Linn')).toEqual(['Linn', 0, 1, 1]);
    const iowa = report.sheets[1].rows.find((r) => r[0] === 'Iowa')!;
    expect(iowa.slice(1)).toEqual(['IA', 2, 1, 3]);
  });

  it('reports clients that cannot be placed so totals reconcile', async () => {
    const { service } = makeService([engagement({ venueCounty: 'Atlantis', programs: [BS] })]);
    const report = await service.build('clients', 2026);
    expect(report.notes.join(' ')).toContain('1 client(s) have no recognizable Iowa county');
  });

  it('service report: one row per client with merged programs and counselings', async () => {
    const acme = org('o1', 'Acme', 'Black Hawk');
    const { service } = makeService([
      engagement({ organization: acme, programs: [BS], counselings: [{ name: 'Succession' }] }),
      engagement({ organization: acme, programs: [SG], counselings: [{ name: 'Growth' }] }),
    ]);
    const { sheets } = await service.build('service', 2026);
    expect(sheets[0].rows).toHaveLength(1);
    expect(sheets[0].rows[0]).toEqual(['Acme', 'Black Hawk', 'IA', '50613', 2, 'Manufacturing', 'Growth, Succession', 'Business Succession, Strategic Growth']);
  });

  it('involvement report: sums participants, counts faculty once, totals dedupe multi-program engagements', async () => {
    const both = engagement({
      programs: [BS, SG], faculty: [{ id: 'f1' }],
      speaking: { studentParticipants: 10, nonStudentParticipants: 5 },
    });
    const only = engagement({
      programs: [SG], faculty: [{ id: 'f1' }, { id: 'f2' }],
      speaking: { studentParticipants: 3, nonStudentParticipants: 2 },
    });
    const { service } = makeService([both, only]);
    const { sheets } = await service.build('involvement', 2026);
    // [program, engagements, clients, students, non-students, faculty, total people]
    expect(sheets[0].rows[0]).toEqual(['Business Succession', 1, 1, 10, 5, 1, 15]);
    expect(sheets[0].rows[1]).toEqual(['Strategic Growth', 2, 2, 13, 7, 2, 20]);
    expect(sheets[0].totals).toEqual(['Total involvement', 2, 2, 13, 7, 2, 20]);
  });

  it('summary aggregates totals, months and categories', async () => {
    const { service } = makeService([
      engagement({ date: new Date('2025-07-02T12:00:00Z'), programs: [BS], speaking: { studentParticipants: 4, nonStudentParticipants: 1 } }),
      engagement({ date: new Date('2026-06-20T12:00:00Z'), programs: [BS], category: { name: 'Business Assistance' } }),
    ]);
    const s = await service.summary(2026);
    expect(s.totals).toEqual({ engagements: 2, clients: 2, peopleReached: 5 });
    expect(s.byMonth[0]).toEqual({ month: 'Jul', count: 1 });
    expect(s.byMonth[11]).toEqual({ month: 'Jun', count: 1 });
    expect(s.byCategory.map((c) => c.name).sort()).toEqual(['Business Assistance', 'Speaking Engagement']);
  });
});

describe('exporters', () => {
  it('produces a valid xlsx file with the right worksheets', async () => {
    const { service } = makeService([engagement({ venueCounty: 'Polk', programs: [BS] })]);
    const report = await service.build('clients', 2026);
    expect(reportFilename(report, 'xlsx')).toBe('1. AI.Clients by County.2026.xlsx');
    const xlsx = await toXlsx(report);
    expect(xlsx.subarray(0, 2).toString()).toBe('PK'); // zip container
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(xlsx as never);
    expect(wb.worksheets.map((w) => w.name)).toEqual(['County', 'State']);
    const header = wb.getWorksheet('County')!.getRow(4).values as unknown[];
    expect(header.slice(1)).toEqual(['County', 'Business Succession', 'Strategic Growth', 'TOTAL']);
  });
});
