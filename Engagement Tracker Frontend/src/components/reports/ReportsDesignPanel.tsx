"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { CheckIcon } from "@/components/auth/icons";
import { CalendarIcon, ChevronDownIcon, ReportIcon } from "@/components/shell/icons";
import { downloadReport, getReport, type Report, type ReportFormat, type ReportId } from "@/lib/api/report";
import { currentFiscalYear, fiscalYearOptions, reportTemplates } from "./reportTemplates";
import { ReportTemplatePreview } from "./ReportTemplatePreview";

export function ReportsDesignPanel() {
  const fiscalYears = fiscalYearOptions();
  const [year, setYear] = useState(currentFiscalYear());
  const [reportId, setReportId] = useState<ReportId>("clients");
  const [sheetIndex, setSheetIndex] = useState(0);
  const [format, setFormat] = useState<ReportFormat>("xlsx");
  const [result, setResult] = useState<{ key: string; report: Report | null; error?: string } | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | undefined>();
  const template = reportTemplates.find((item) => item.id === reportId)!;
  const filename = Number(template.number) + ". " + template.filename + "." + year + "." + format;

  const requestKey = `${reportId}:${year}`;
  const loading = result?.key !== requestKey;
  const report = loading ? null : result.report;
  const loadError = loading ? undefined : result.error;

  useEffect(() => {
    let cancelled = false;
    getReport(reportId, year)
      .then((data) => { if (!cancelled) setResult({ key: requestKey, report: data }); })
      .catch((error) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          report: null,
          error: axios.isAxiosError<{ message?: string }>(error) ? (error.response?.data?.message ?? "Could not load this report.") : "Could not load this report.",
        });
      });
    return () => { cancelled = true; };
  }, [reportId, year, requestKey]);

  function selectReport(id: ReportId) {
    setReportId(id);
    setSheetIndex(0);
  }

  async function handleDownload() {
    setDownloading(true);
    setDownloadError(undefined);
    try {
      await downloadReport(reportId, year, format);
    } catch {
      setDownloadError("The download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-sm border border-milestone-line bg-white px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-center gap-3">
            <label htmlFor="report-fiscal-year" className="text-[12px] font-medium text-milestone-ink-muted">Fiscal year</label>
            <div className="relative">
              <select
                id="report-fiscal-year"
                value={year}
                onChange={(event) => setYear(Number(event.target.value))}
                className="h-9 cursor-pointer appearance-none rounded-sm border border-milestone-line bg-milestone-surface py-1 pl-3 pr-9 text-[13px] font-semibold text-milestone-purple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milestone-purple"
              >
                {fiscalYears.map((item) => <option key={item} value={item}>FY {item}</option>)}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute top-2.5 right-3 h-4 w-4 text-milestone-purple" />
            </div>
          </div>
          <p className="flex items-center gap-2 text-[12px] text-milestone-ink-muted">
            <CalendarIcon className="h-4 w-4 shrink-0" />
            Jul 1, {year - 1} – Jun 30, {year}
          </p>
        </div>
        <span className="text-[11px] text-milestone-ink-muted">{reportTemplates.length} report templates</span>
      </div>

      <div className="mt-7 flex items-baseline justify-between gap-3">
        <h2 className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted [font-family:var(--font-plex-mono)]">Choose a report</h2>
        <span className="text-[11.5px] text-milestone-ink-muted">Excel or PDF</span>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {reportTemplates.map((item) => {
          const selected = item.id === reportId;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              aria-controls="selected-report"
              onClick={() => selectReport(item.id)}
              className={[
                "group flex cursor-pointer flex-col rounded-sm border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milestone-purple sm:p-5",
                selected ? "border-milestone-purple/40 bg-milestone-purple/5" : "border-milestone-line bg-white hover:border-milestone-purple/30",
              ].join(" ")}
            >
              <span className="mb-3 flex w-full items-center justify-between">
                <span className="flex items-center gap-2.5 text-milestone-purple">
                  <ReportIcon className="h-5 w-5" />
                  <span className="text-[10px] tracking-[0.12em] text-milestone-ink-muted [font-family:var(--font-plex-mono)]">REPORT {item.number}</span>
                </span>
                <span aria-hidden="true" className={"flex h-4 w-4 items-center justify-center rounded-full border " + (selected ? "border-milestone-purple bg-milestone-purple text-white" : "border-milestone-line")}>
                  {selected ? <CheckIcon className="h-3 w-3" /> : null}
                </span>
              </span>
              <span className="text-[15px] leading-snug font-semibold tracking-[-0.01em] text-milestone-ink">{item.title}</span>
              <span className="mt-2 block flex-1 text-[12px] leading-relaxed text-milestone-ink-muted">{item.description}</span>
              <span className="mt-4 block text-[10.5px] text-milestone-ink-muted">{item.detail}</span>
            </button>
          );
        })}
      </div>

      <section id="selected-report" aria-labelledby="selected-report-title" className="mt-10 min-w-0 overflow-hidden rounded-sm border border-milestone-line bg-white sm:mt-12">
        <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <h2 id="selected-report-title" className="text-[16px] font-semibold text-milestone-ink">{template.title}</h2>
            <p className="mt-1 text-[12px] text-milestone-ink-muted">FY {year} <span className="mx-1.5 text-milestone-line">/</span> Advance Iowa</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <fieldset>
              <legend className="sr-only">Download format</legend>
              <div className="flex rounded-sm border border-milestone-line bg-milestone-surface p-1">
                {([{ value: "xlsx", label: "Excel" }, { value: "pdf", label: "PDF" }] as const).map((option) => (
                  <label key={option.value} className="cursor-pointer">
                    <input type="radio" name="report-format" value={option.value} checked={format === option.value} onChange={() => setFormat(option.value)} className="peer sr-only" />
                    <span className="block rounded-xs px-3 py-1.5 text-[12px] font-medium text-milestone-ink-muted transition-colors peer-checked:bg-white peer-checked:text-milestone-purple peer-checked:shadow-xs peer-focus-visible:outline-2 peer-focus-visible:outline-milestone-purple">{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading || loading || !report}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm bg-milestone-gold px-4 text-[12.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
                <path d="M10 2.5v10m-3.5-3.5L10 12.5l3.5-3.5M3.5 12.5v4a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4" />
              </svg>
              {downloading ? "Preparing…" : `Download ${format === "xlsx" ? "Excel" : "PDF"}`}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-milestone-line bg-milestone-surface/60 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] text-milestone-ink-muted"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-milestone-gold" />Live data</span>
            {report && report.sheets.length > 1 ? (
              <div className="flex gap-1" role="group" aria-label="Worksheet">
                {report.sheets.map((sheet, index) => (
                  <button key={sheet.name} type="button" aria-pressed={sheetIndex === index} aria-controls="report-worksheet" onClick={() => setSheetIndex(index)} className={"cursor-pointer rounded-sm px-3 py-1.5 text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-milestone-purple " + (sheetIndex === index ? "bg-milestone-purple/8 text-milestone-purple" : "text-milestone-ink-muted hover:bg-milestone-purple/4")}>{sheet.name}</button>
                ))}
              </div>
            ) : null}
          </div>
          <span className="text-[11px] text-milestone-ink-muted">Completed engagements, Jul 1 – Jun 30</span>
        </div>

        <div id="report-worksheet" role="region" aria-label={template.title + " worksheet preview"} tabIndex={0} className="max-h-[480px] overflow-auto border-y border-milestone-line bg-milestone-surface/70 px-4 pt-8 pb-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-milestone-purple sm:px-6 sm:pt-10 sm:pb-6">
          {loading ? (
            <p role="status" className="py-10 text-center text-[13px] text-milestone-ink-muted">Loading report…</p>
          ) : loadError ? (
            <p role="alert" className="py-10 text-center text-[13px] text-milestone-danger">{loadError}</p>
          ) : report ? (
            <ReportTemplatePreview report={report} sheetIndex={sheetIndex} />
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-3.5 text-[11px] text-milestone-ink-muted sm:px-6">
          <p className="min-w-0 break-all [font-family:var(--font-plex-mono)]">{filename}</p>
          <p>{report ? `${report.sheets.length} worksheet${report.sheets.length === 1 ? "" : "s"}` : ""}</p>
        </div>
      </section>
      {downloadError ? (
        <p role="alert" className="mt-3 text-[12px] text-milestone-danger">{downloadError}</p>
      ) : (
        <p className="mt-3 text-[11.5px] leading-relaxed text-milestone-ink-muted">
          Counts use completed engagements dated within the selected fiscal year. Use the PDF download to print.
        </p>
      )}
    </div>
  );
}
