// Publish only reviewed PDFs. Rendering a draft never publishes it.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { put } from "@vercel/blob";
import nextEnv from "@next/env";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
nextEnv.loadEnvConfig(root);
const source = path.resolve(process.argv.slice(2).find((arg) => !arg.startsWith("--")) || path.join(root, "../MixLab/output/pdf/MixLab_제품소개서_한글_업데이트.pdf"));
const data = await readFile(source);
if (data.subarray(0, 5).toString() !== "%PDF-" || !data.subarray(-2048).includes(Buffer.from("%%EOF"))) {
  throw new Error("완성된 PDF 파일이 아닙니다.");
}
const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
if (process.argv.includes("--dry-run")) {
  console.log(`PDF 확인 완료: ${data.length} bytes, SHA256 ${hash}. 업로드하지 않았습니다.`);
} else {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("홈페이지 Blob 저장소의 BLOB_READ_WRITE_TOKEN이 필요합니다.");
  const key = `brochures/mixlab-ko/releases/${Date.now()}-${hash}.pdf`;
  await put(key, data, { access: "public", addRandomSuffix: false, contentType: "application/pdf" });
  console.log("발행 완료. /api/downloads/mixlab 에서 새 확정본을 다운로드합니다. 이전 파일도 저장소에 보존됩니다.");
}
