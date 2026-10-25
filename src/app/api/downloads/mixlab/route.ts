import { list } from "@vercel/blob";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const prefix = "brochures/mixlab-ko/releases/";

export async function GET(request: Request) {
  try {
    let url = new URL("/downloads/mixlab-product-ko.pdf", request.url).toString();
    if (process.env.BLOB_READ_WRITE_TOKEN) {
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
    const pdf = await fetch(url, { cache: "no-store" });
    if (!pdf.ok) throw new Error("Brochure unavailable");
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
