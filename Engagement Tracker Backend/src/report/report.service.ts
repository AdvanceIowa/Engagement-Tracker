import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IOWA_COUNTIES, US_STATES, currentFiscalYear, fiscalYearRange, matchCounty, matchStateCode } from './geo';
import type { Cell, Report, ReportId, ReportSheet } from './report.types';

type EngagementRow = Awaited<ReturnType<ReportService['loadEngagements']>>[number];

type Client = {
  key: string;
  name: string;
  county: string | null;
  stateCode: string | null;
  zip: string;
  industry: string;
  programs: Set<string>;
  counselings: Set<string>;
  engagements: number;
};

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) {}

  resolveYear(year?: number) {
    const resolved = year ?? currentFiscalYear();
    if (!Number.isInteger(resolved) || resolved < 2000 || resolved > 2100) {
      throw new BadRequestException('Invalid fiscal year');
    }
    return resolved;
  }

  private loadEngagements(year: number) {
    const { start, end } = fiscalYearRange(year);
    return this.prisma.engagement.findMany({
      where: { deletedAt: null, status: 'COMPLETED', date: { gte: start, lt: end } },
      orderBy: { date: 'asc' },
      include: {
        programs: { select: { id: true, name: true } },
        counselings: { select: { name: true } },
        faculty: { select: { id: true } },
        category: { select: { name: true } },
        speaking: true,
        organization: { include: { industry: { select: { name: true } } } },
      },
    });
  }

  /** A client is the organization when there is one; otherwise each event counts as one client. */
  private clientsOf(engagements: EngagementRow[]) {
    const clients = new Map<string, Client>();
    for (const e of engagements) {
      const org = e.organization;
      const key = org ? `org:${org.id}` : `eng:${e.id}`;
      let client = clients.get(key);
      if (!client) {
        client = {
          key,
          name: org?.name ?? e.venueCity ?? e.category.name,
          county: matchCounty(e.venueCounty) ?? matchCounty(org?.county),
          stateCode: matchStateCode(e.venueState) ?? matchStateCode(org?.state),
          zip: e.venueZipCode ?? org?.zipCode ?? '',
          industry: org?.industry?.name ?? '',
          programs: new Set(),
          counselings: new Set(),
          engagements: 0,
        };
        clients.set(key, client);
      }
      client.engagements += 1;
      e.programs.forEach((p) => client.programs.add(p.name));
      e.counselings.forEach((c) => client.counselings.add(c.name));
    }
    return [...clients.values()];
  }

  async build(id: ReportId, yearInput?: number): Promise<Report> {
    const year = this.resolveYear(yearInput);
    const engagements = await this.loadEngagements(year);
    const programNames = (await this.prisma.program.findMany({ orderBy: { name: 'asc' }, select: { name: true } })).map((p) => p.name);

    if (id === 'clients') return this.clientsReport(year, engagements, programNames);
    if (id === 'service') return this.serviceReport(year, engagements);
    return this.involvementReport(year, engagements, programNames);
  }

  private clientsReport(year: number, engagements: EngagementRow[], programNames: string[]): Report {
    const clients = this.clientsOf(engagements);

    const buildSheet = (name: string, label: string, keys: Array<{ label: string; code?: string }>, locate: (c: Client) => string | null, withCode: boolean) => {
      const columns = [label, ...(withCode ? ['Code'] : []), ...programNames, 'TOTAL'];
      const rows: Cell[][] = keys.map((k) => {
        const inRow = clients.filter((c) => locate(c) === (withCode ? k.code : k.label));
        const counts = programNames.map((p) => inRow.filter((c) => c.programs.has(p)).length);
        return [k.label, ...(withCode ? [k.code ?? ''] : []), ...counts, inRow.length];
      });
      const offset = withCode ? 2 : 1;
      const totals: Cell[] = ['TOTAL', ...(withCode ? [''] : [])];
      for (let i = offset; i < columns.length; i++) totals.push(rows.reduce((sum, r) => sum + (r[i] as number), 0));
      return { name, columns, rows, totals } satisfies ReportSheet;
    };

    const county = buildSheet('County', 'County', IOWA_COUNTIES.map((c) => ({ label: c })), (c) => c.county, false);
    const state = buildSheet('State', 'State', US_STATES.map(([label, code]) => ({ label, code })), (c) => c.stateCode, true);
    const unlocatedCounty = clients.filter((c) => !c.county).length;
    const unlocatedState = clients.filter((c) => !c.stateCode).length;

    return {
      id: 'clients',
      number: '01',
      title: 'Clients by county',
      subtitle: 'Service to Iowa',
      notes: [
        'Clients include businesses, schools, communities, local governments, nonprofit organizations, and training or education sessions. Each client is counted once per program, even when there is more than one project. Each event counts as one client; individual attendees are not separate clients.',
        `${unlocatedCounty} client(s) have no recognizable Iowa county and ${unlocatedState} have no recognizable state, so they are not in these worksheets. Add county/state on the engagement or organization to include them.`,
      ],
      fileLabel: 'AI.Clients by County',
      year,
      sheets: [county, state],
    };
  }

  private serviceReport(year: number, engagements: EngagementRow[]): Report {
    const clients = this.clientsOf(engagements).sort((a, b) => a.name.localeCompare(b.name));
    const byKey = new Map(engagements.map((e) => [e.organization ? `org:${e.organization.id}` : `eng:${e.id}`, e]));
    const rows: Cell[][] = clients.map((c) => {
      const e = byKey.get(c.key);
      return [
        c.name,
        c.county ?? e?.venueCounty ?? e?.organization?.county ?? '',
        c.stateCode ?? e?.venueState ?? e?.organization?.state ?? '',
        c.zip,
        c.engagements,
        c.industry,
        [...c.counselings].sort().join(', '),
        [...c.programs].sort().join(', '),
      ];
    });
    return {
      id: 'service',
      number: '04',
      title: 'Service to Iowa by county',
      subtitle: 'Client and project summary',
      notes: ['One row per client for the fiscal year. "Engagements" is the number of completed engagements with that client.'],
      fileLabel: 'AI.Service to Iowa by County',
      year,
      sheets: [
        {
          name: 'Service to Iowa',
          columns: ['Community or Business', 'County', 'State', 'Zip Code', 'Engagements', 'Industry', 'Counseling Provided', 'Program'],
          rows,
        },
      ],
    };
  }

  private involvementReport(year: number, engagements: EngagementRow[], programNames: string[]): Report {
    const columns = ['Program', 'Engagements', 'Clients', 'Students reached', 'Non-students reached', 'Faculty participating', 'Total people reached'];

    const stats = (list: EngagementRow[]) => {
      const students = list.reduce((s, e) => s + (e.speaking?.studentParticipants ?? 0), 0);
      const nonStudents = list.reduce((s, e) => s + (e.speaking?.nonStudentParticipants ?? 0), 0);
      const faculty = new Set(list.flatMap((e) => e.faculty.map((f) => f.id))).size;
      return [list.length, this.clientsOf(list).length, students, nonStudents, faculty, students + nonStudents] as Cell[];
    };

    const rows = programNames.map((p) => [p, ...stats(engagements.filter((e) => e.programs.some((x) => x.name === p)))]);
    return {
      id: 'involvement',
      number: '06',
      title: 'Student & faculty involvement',
      notes: [
        'Participant counts come from Speaking Engagements. An engagement tied to more than one program is counted in each program row; the total row counts it once.',
      ],
      fileLabel: 'AI.Student and Faculty Involvement',
      year,
      sheets: [{ name: 'Involvement', columns, rows, totals: ['Total involvement', ...stats(engagements)] }],
    };
  }

  async summary(yearInput?: number) {
    const year = this.resolveYear(yearInput);
    const engagements = await this.loadEngagements(year);
    const clients = this.clientsOf(engagements);

    const students = engagements.reduce((s, e) => s + (e.speaking?.studentParticipants ?? 0), 0);
    const nonStudents = engagements.reduce((s, e) => s + (e.speaking?.nonStudentParticipants ?? 0), 0);

    const tally = (names: string[][]) => {
      const m = new Map<string, number>();
      names.flat().forEach((n) => m.set(n, (m.get(n) ?? 0) + 1));
      return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    };

    // Fiscal-year months, Jul..Jun
    const { start } = fiscalYearRange(year);
    const byMonth = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1));
      return { month: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }), count: 0, monthIndex: d.getUTCMonth() };
    });
    for (const e of engagements) {
      const slot = byMonth.find((m) => m.monthIndex === e.date.getUTCMonth());
      if (slot) slot.count += 1;
    }

    const recent = [...engagements].reverse().slice(0, 5).map((e) => ({
      id: e.id,
      date: e.date,
      category: e.category.name,
      organization: e.organization?.name ?? null,
    }));

    return {
      year,
      totals: { engagements: engagements.length, clients: clients.length, peopleReached: students + nonStudents },
      byCategory: tally(engagements.map((e) => [e.category.name])),
      byProgram: tally(engagements.map((e) => e.programs.map((p) => p.name))),
      byMonth: byMonth.map(({ month, count }) => ({ month, count })),
      recent,
    };
  }
}
