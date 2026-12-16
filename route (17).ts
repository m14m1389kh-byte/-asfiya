import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";

const rowSchema = z.object({
  question: z.string().trim().min(2).max(500),
  answer: z.string().trim().min(2).max(3000),
  variants: z.string().optional().default(""),
  keywords: z.string().optional().default(""),
  language: z.enum(["fa", "en", "ar"]).default("fa"),
});

export async function POST(request: NextRequest) {
  if (!await authorizeRequest(request, "assistant.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "FILE_REQUIRED" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "FILE_TOO_LARGE" }, { status: 413 });
  const allowed = ["text/csv", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];
  if (!allowed.includes(file.type) && !/\.(csv|xls|xlsx)$/i.test(file.name)) return NextResponse.json({ error: "INVALID_FILE_TYPE" }, { status: 415 });

  let rows: Record<string, unknown>[] = [];
  if (/\.csv$/i.test(file.name) || file.type === "text/csv") {
    const text = await file.text();
    rows = Papa.parse<Record<string, unknown>>(text, { header: true, skipEmptyLines: true }).data;
  } else {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  }

  const preview = rows.slice(0, 500).map((row, index) => {
    const normalized = {
      question: String(row.question ?? row["پرسش"] ?? ""),
      answer: String(row.answer ?? row["پاسخ"] ?? ""),
      variants: String(row.variants ?? row["عبارات جایگزین"] ?? ""),
      keywords: String(row.keywords ?? row["کلیدواژه‌ها"] ?? ""),
      language: String(row.language ?? "fa"),
    };
    const result = rowSchema.safeParse(normalized);
    return {
      row: index + 2,
      valid: result.success,
      data: result.success ? {
        ...result.data,
        variants: result.data.variants.split("|").map((value) => value.trim()).filter(Boolean),
        keywords: result.data.keywords.split("|").map((value) => value.trim()).filter(Boolean),
      } : null,
      errors: result.success ? [] : result.error.issues.map((issue) => issue.message),
    };
  });
  return NextResponse.json({
    preview,
    summary: {
      total: preview.length,
      valid: preview.filter((row) => row.valid).length,
      invalid: preview.filter((row) => !row.valid).length,
      duplicates: preview.filter((row, index) => row.valid && preview.findIndex((candidate) => candidate.valid && candidate.data?.question === row.data?.question) !== index).length,
    },
  });
}
