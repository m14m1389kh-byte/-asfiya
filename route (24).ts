import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import * as XLSX from "xlsx";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await authorizeRequest(request, "document.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const document = await prisma.knowledgeDocument.findUnique({ where: { id } });
  if (!document) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  await prisma.knowledgeDocument.update({ where: { id }, data: { status: "processing" } });
  try {
    const filePath = path.resolve(process.env.UPLOAD_DIR ?? "./uploads", "knowledge", document.storageName);
    const buffer = await readFile(filePath);
    let text = "";
    if (/\.pdf$/i.test(document.storageName)) text = (await pdfParse(buffer)).text;
    else if (/\.docx$/i.test(document.storageName)) text = (await mammoth.extractRawText({ buffer })).value;
    else if (/\.xlsx?$/i.test(document.storageName) || /\.csv$/i.test(document.storageName)) {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      text = workbook.SheetNames.map((name) => XLSX.utils.sheet_to_csv(workbook.Sheets[name])).join("\n");
    } else text = buffer.toString("utf8").replace(/\0/g, "").slice(0, 2_000_000);
    const preview = text.trim().slice(0, 12000);
    await prisma.knowledgeDocument.update({ where: { id }, data: { status: "review_ready", extractedPreview: preview } });
    await prisma.auditLog.create({ data: { userId: user.id, action: "PROCESS", entityType: "KnowledgeDocument", entityId: id } });
    return NextResponse.json({ status: "review_ready", preview });
  } catch (error) {
    await prisma.knowledgeDocument.update({ where: { id }, data: { status: "error", processingError: "فایل قابل استخراج نبود یا قالب پشتیبانی‌شده نبود." } });
    return NextResponse.json({ error: "PROCESSING_FAILED" }, { status: 422 });
  }
}
