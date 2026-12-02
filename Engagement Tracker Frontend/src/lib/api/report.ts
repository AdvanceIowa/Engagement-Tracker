import api from "../axios/api";
import { serverCookieHeaders } from "./cookies";

export type ReportId = "clients" | "service" | "involvement";
export type ReportFormat = "xlsx" | "pdf";

export type ReportSheet = {
  name: string;
  columns: string[];
  rows: (string | number)[][];
  totals?: (string | number)[];
};

export type Report = {
  id: ReportId;
  number: string;
  title: string;
  subtitle?: string;
  notes: string[];
  fileLabel: string;
  year: number;
  sheets: ReportSheet[];
};

export type ReportSummary = {
  year: number;
  totals: { engagements: number; clients: number; peopleReached: number };
  byCategory: { name: string; count: number }[];
  byProgram: { name: string; count: number }[];
  byMonth: { month: string; count: number }[];
  recent: { id: string; date: string; category: string; organization: string | null }[];
};

export const getReport = async (id: ReportId, year: number): Promise<Report> => {
  const { data } = await api.get(`/reports/${id}`, { params: { year } });
  return data;
};

/** Server-side (dashboard). Forwards the session cookie. */
export const getReportSummary = async (year?: number): Promise<ReportSummary> => {
  const headers = await serverCookieHeaders();
  const { data } = await api.get("/reports/summary", { headers, params: year ? { year } : {} });
  return data;
};

/** Downloads the file in the browser and returns the filename the server chose. */
export const downloadReport = async (id: ReportId, year: number, format: ReportFormat): Promise<string> => {
  const res = await api.get(`/reports/${id}/download`, {
    params: { year, format },
    responseType: "blob",
  });
  const header = res.headers["x-filename"];
  const filename = header ? decodeURIComponent(header) : `report.${year}.${format}`;

  const url = URL.createObjectURL(res.data as Blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return filename;
};
