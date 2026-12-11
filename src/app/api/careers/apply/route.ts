import { createHash, randomUUID } from "node:crypto";
import { getPost } from "@/lib/board-store";
import { applicationSlackPayload, isCareerOpen, validateApplication } from "@/lib/careers";

export const runtime = "nodejs";
export const maxDuration = 30;
const MAX_BYTES = 24_000;
// Per-instance guard. Configure an edge/WAF rate limit as well for multi-instance deployments.
const buckets = new Map<string, { count: number; expires: number }>();

function reply(body: object, status: number, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** Careers applications go to CAREERS_SLACK_WEBHOOK_URL, falling back to the contact webhook. */
function webhookUrl() {
  const raw = process.env.CAREERS_SLACK_WEBHOOK_URL || process.env.CONTACT_INQUIRIES_SLACK_WEBHOOK_URL || "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !["hooks.slack.com", "hooks.slack-gov.com"].includes(url.hostname) || !url.pathname.startsWith("/services/")) return null;
    return raw;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = new Set([new URL(request.url).origin, "https://www.transientlab.kr", "https://transientlab.kr"]);
  if (process.env.NODE_ENV === "development") {
    const port = new URL(request.url).port;
    allowed.add(`http://127.0.0.1${port ? `:${port}` : ""}`);
    allowed.add(`http://localhost${port ? `:${port}` : ""}`);
  }
  if (!origin || !allowed.has(origin)) return reply({ error: "origin" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "content_type" }, 415);
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return reply({ error: "size" }, 413);

  // Only trust the forwarding header set by Vercel, never client-supplied X-Forwarded-For.
  const ip = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown" : "local";
  const key = createHash("sha256").update(ip).digest("hex");
  const now = Date.now();
  for (const [k, b] of buckets) if (b.expires <= now) buckets.delete(k);
  const bucket = buckets.get(key) || { count: 0, expires: now + 15 * 60_000 };
  if (bucket.count >= 4 || (!buckets.has(key) && buckets.size >= 5000)) {
    return reply({ error: "rate_limit" }, 429, { "Retry-After": String(Math.ceil((bucket.expires - now) / 1000)) });
  }

  let value: unknown;
  const reader = request.body?.getReader();
  if (!reader) return reply({ error: "invalid" }, 400);
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); return reply({ error: "size" }, 413); }
      chunks.push(chunk.value);
    }
    value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch { return reply({ error: "invalid" }, 400); }
  finally { reader.releaseLock(); }

  if (value && typeof value === "object" && "website" in value && value.website) return reply({ success: true }, 201);
  const application = validateApplication(value);
  if (!application) return reply({ error: "invalid" }, 400);

  const post = await getPost("careers", application.postId);
  if (!post) return reply({ error: "not_found" }, 404);
  if (!isCareerOpen(post.meta)) return reply({ error: "closed" }, 409);

  const webhook = webhookUrl();
  if (!webhook) return reply({ error: "unavailable" }, 503);

  bucket.count += 1;
  buckets.set(key, bucket);
  const id = randomUUID();
  try {
    const result = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(applicationSlackPayload(application, post, id)), redirect: "error", signal: AbortSignal.timeout(10_000) });
    if (!result.ok || (await result.text()).trim() !== "ok") return reply({ error: "delivery" }, 502);
    // Receipt is shown only after Slack acknowledges delivery.
    return reply({ success: true, id }, 201);
  } catch { return reply({ error: "delivery" }, 502); }
}
