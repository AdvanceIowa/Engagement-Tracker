import type { Report } from "@/lib/api/report";
import styles from "./ReportTemplatePreview.module.css";

export function ReportTemplatePreview({ report, sheetIndex }: { report: Report; sheetIndex: number }) {
  const sheet = report.sheets[sheetIndex] ?? report.sheets[0];
  if (!sheet) return null;

  return (
    <div className={`${styles.sheet} ${styles.clients}`} style={{ minWidth: Math.max(400, sheet.columns.length * 110) }}>
      <h3>
        #{Number(report.number)}: {report.title.toUpperCase()} <span>– FY {report.year}</span>
      </h3>
      {report.subtitle ? <p className={styles.subtitle}>{report.subtitle}</p> : null}
      <p className={styles.note}>{report.notes[0]}</p>
      <table>
        <caption className={styles.srOnly}>
          {report.title}, {sheet.name} worksheet, fiscal year {report.year}.
        </caption>
        <thead>
          <tr>
            {sheet.columns.map((column, i) => (
              <th key={column + i} scope="col" className={i === 0 ? styles.rowLabel : undefined}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sheet.rows.length === 0 ? (
            <tr>
              <td colSpan={sheet.columns.length}>No engagements recorded for this fiscal year.</td>
            </tr>
          ) : (
            sheet.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) =>
                  ci === 0 ? <th key={ci} scope="row">{cell}</th> : <td key={ci}>{cell === 0 ? <span className={styles.placeholder}>0</span> : cell}</td>,
                )}
              </tr>
            ))
          )}
        </tbody>
        {sheet.totals ? (
          <tfoot>
            <tr>
              {sheet.totals.map((cell, ci) =>
                ci === 0 ? <th key={ci} scope="row">{cell}</th> : <td key={ci}>{cell}</td>,
              )}
            </tr>
          </tfoot>
        ) : null}
      </table>
      {report.notes.slice(1).map((note) => (
        <p key={note} className={styles.footnote}>{note}</p>
      ))}
    </div>
  );
}
