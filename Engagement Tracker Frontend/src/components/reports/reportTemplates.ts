import type { ReportId } from "@/lib/api/report";

export const reportTemplates: {
  id: ReportId;
  number: string;
  title: string;
  description: string;
  detail: string;
  filename: string;
}[] = [
  {
    id: "clients", number: "01", title: "Clients by county",
    description: "Client counts by Iowa county and by state.",
    detail: "County & State · 2 worksheets", filename: "AI.Clients by County",
  },
  {
    id: "service", number: "04", title: "Service to Iowa by county",
    description: "Communities, businesses, and the services provided.",
    detail: "Client & project summary · 1 worksheet", filename: "AI.Service to Iowa by County",
  },
  {
    id: "involvement", number: "06", title: "Student & faculty involvement",
    description: "Participation and people reached across programs.",
    detail: "Students, non-students & faculty · 1 worksheet", filename: "AI.Student and Faculty Involvement",
  },
];

/** Fiscal year N runs Jul 1 of N-1 to Jun 30 of N. */
export function currentFiscalYear(now = new Date()) {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
}

export function fiscalYearOptions(now = new Date()) {
  const top = currentFiscalYear(now) + 1;
  return Array.from({ length: top - 2015 + 1 }, (_, i) => top - i);
}
