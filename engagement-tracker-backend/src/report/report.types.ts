export const REPORT_IDS = ['clients', 'service', 'involvement'] as const;
export type ReportId = (typeof REPORT_IDS)[number];

export type Cell = string | number;

export interface ReportSheet {
  name: string;
  columns: string[];
  rows: Cell[][];
  /** Optional footer row (same length as columns). */
  totals?: Cell[];
}

export interface Report {
  id: ReportId;
  number: string;
  title: string;
  subtitle?: string;
  notes: string[];
  fileLabel: string;
  year: number;
  sheets: ReportSheet[];
}
