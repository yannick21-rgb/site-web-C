import { NextResponse } from "next/server";

export type CsvValue = string | number | boolean | null | undefined;

export function csvCell(value: CsvValue): string {
  const s = String(value ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Génère une réponse CSV (BOM pour l'ouvrir correctement dans Excel). */
export function csvResponse(
  filename: string,
  header: string[],
  rows: CsvValue[][],
): NextResponse {
  const lines = [header, ...rows].map((cols) => cols.map(csvCell).join(","));
  return new NextResponse("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}