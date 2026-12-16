import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "document.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ items: await prisma.knowledgeDocument.findMany({ orderBy: { createdAt: "desc" }, take: 200 }) });
}

export async function POST(request: NextRequest) {
  const user = await authorizeRequest(request, "document.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "FILE_REQUIRED" }, { status: 400 });
  if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: "FILE_TOO_LARGE" }, { status: 413 });
  const allowed = [".pdf",".docx",".txt",".md",".xls",".xlsx",".csv",".ppt",".pptx",".jpg",".jpeg",".png",".webp"];
  if (!allowed.includes(path.extname(file.name).toLowerCase())) return NextResponse.json({ error: "INVALID_FILE_TYPE" }, { status: 415 });

  const directory = path.resolve(process.env.UPLOAD_DIR ?? "./uploads", "knowledge");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const storageName = `${randomBytes(16).toString("hex")}${path.extname(file.name).toLowerCase()}`;
  await writeFile(path.join(directory, storageName), Buffer.from(await file.arrayBuffer()), { mode: 0o600 });

  const item = await prisma.knowledgeDocument.create({
    data: {
      originalName: path.basename(file.name).replace(/[^a-zA-Z0-9\u0600-\u06FF._-]/g, "_"),
      storageName,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      status: "uploaded",
      uploadedById: user.id,
    },
  });
  await prisma.auditLog.create({ data: { userId: user.id, action: "UPLOAD", entityType: "KnowledgeDocument", entityId: item.id } });
  return NextResponse.json({ item }, { status: 201 });
}
