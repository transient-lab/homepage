import { list } from "@vercel/blob";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const prefix = "brochures/mixlab-ko/releases/";

export async function GET(request: Request) {
  try {
    let url = new URL("/downloads/mixlab-product-ko.pdf", request.url).toString();
    const driveFileId = process.env.MIXLAB_BROCHURE_DRIVE_FILE_ID?.trim();
    if (driveFileId) {
      if (!/^[A-Za-z0-9_-]{10,}$/.test(driveFileId)) throw new Error("Invalid brochure file ID");
      const download = new URL("https://drive.google.com/uc");
      download.searchParams.set("export", "download");
      download.searchParams.set("id", driveFileId);
      url = download.toString();
    } else if (process.env.BLOB_READ_WRITE_TOKEN) {
      let cursor: string | undefined;
      let latest: { pathname: string; url: string } | undefined;
      do {
        const result = await list({ prefix, cursor });
        for (const blob of result.blobs) {
          if (blob.pathname.endsWith(".pdf") && (!latest || blob.pathname > latest.pathname)) latest = blob;
        }
        cursor = result.hasMore ? result.cursor : undefined;
      } while (cursor);
      if (latest) url = latest.url;
    }
    const pdf = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!pdf.ok || pdf.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/pdf") {
      await pdf.body?.cancel();
      throw new Error("Brochure unavailable");
    }
    return new Response(pdf.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="MixLab-Product-Brochure-KO.pdf"',
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "소개자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
