import { list } from "@vercel/blob";
import brochures from "./brochures.json";

export type BrochureKind = keyof typeof brochures;

export async function downloadBrochure(request: Request, kind: BrochureKind) {
  const brochure = brochures[kind];
  const headers = { "Cache-Control": "no-store, max-age=0" };
  try {
    let url = new URL(brochure.fallback, request.url).toString();
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      let cursor: string | undefined;
      let latest: { pathname: string; url: string } | undefined;
      do {
        const result = await list({ prefix: brochure.prefix, cursor });
        for (const blob of result.blobs) {
          if (blob.pathname.startsWith(brochure.prefix) && blob.pathname.endsWith(".pdf") &&
            (!latest || blob.pathname > latest.pathname)) latest = blob;
        }
        cursor = result.hasMore ? result.cursor : undefined;
      } while (cursor);
      if (latest) url = latest.url;
    }
    const pdf = await fetch(url, { cache: "no-store" });
    if (!pdf.ok || !pdf.headers.get("content-type")?.toLowerCase().startsWith("application/pdf")) {
      throw new Error("Brochure unavailable");
    }
    return new Response(pdf.body, {
      headers: {
        ...headers,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${brochure.filename}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return Response.json({ error: "소개자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 503, headers });
  }
}
