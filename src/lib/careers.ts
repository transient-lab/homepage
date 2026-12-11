/**
 * Careers board helpers — shared by server routes and client components,
 * so keep this file free of Node-only imports.
 */

export type CareerStatus = "open" | "closed";
/** `deadline` is YYYY-MM-DD (KST, inclusive) or "" for 상시채용. */
export type CareerMeta = { role: string; deadline: string; status: CareerStatus };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const PHONE_RE = /^[0-9+\-() ]{7,20}$/;

export function sanitizeCareerMeta(value: unknown): CareerMeta | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const role = typeof v.role === "string" ? v.role.trim() : "";
  const deadline = typeof v.deadline === "string" ? v.deadline.trim() : "";
  const status = v.status === "open" || v.status === "closed" ? v.status : null;
  if (!role || role.length > 60 || !status) return null;
  if (deadline && (!DATE_RE.test(deadline) || Number.isNaN(deadlineEnd(deadline)))) return null;
  return { role, deadline, status };
}

/** End of the deadline day in KST, as epoch ms. */
function deadlineEnd(deadline: string) {
  return Date.parse(`${deadline}T23:59:59.999+09:00`);
}

/** Open unless manually closed or past the deadline. Posts without meta count as open. */
export function isCareerOpen(meta: CareerMeta | undefined, now: Date = new Date()): boolean {
  if (meta?.status === "closed") return false;
  if (meta?.deadline) return now.getTime() <= deadlineEnd(meta.deadline);
  return true;
}

export function deadlineLabel(meta: CareerMeta | undefined) {
  return meta?.deadline ? `~ ${meta.deadline.replaceAll("-", ".")}` : "상시채용";
}

/* ───────── Applications ───────── */

export type Application = {
  postId: string;
  name: string;
  email: string;
  phone: string;
  link: string;
  message: string;
  consent: true;
};

export function validateApplication(value: unknown): Application | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  for (const key of ["postId", "name", "email", "phone", "link", "message"]) {
    if (v[key] !== undefined && typeof v[key] !== "string") return null;
  }
  const text = (key: string) => (typeof v[key] === "string" ? (v[key] as string).trim() : "");
  const postId = text("postId"), name = text("name"), email = text("email"), phone = text("phone");
  const link = text("link"), message = text("message");
  if (!/^[a-z0-9]{4,40}$/.test(postId) || v.consent !== true) return null;
  if (!name || name.length > 80) return null;
  if (email.length > 254 || !EMAIL_RE.test(email)) return null;
  if (!PHONE_RE.test(phone)) return null;
  if (link) {
    if (link.length > 500) return null;
    try {
      const url = new URL(link);
      if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    } catch {
      return null;
    }
  }
  if (message.length < 10 || message.length > 4000) return null;
  return { postId, name, email, phone, link, message, consent: true };
}

export function applicationSlackPayload(
  app: Application,
  post: { title: string; meta?: CareerMeta },
  id: string,
) {
  const field = (label: string, value: string) => ({ type: "plain_text", text: `${label}\n${value}` });
  return {
    text: `[트랜지언트랩 채용 지원] ${post.title}`,
    blocks: [
      { type: "header", text: { type: "plain_text", text: "트랜지언트랩 채용 지원" } },
      {
        type: "section",
        fields: [
          field("공고", post.title.slice(0, 300)),
          field("직군", post.meta?.role || "미지정"),
          field("이름", app.name),
          field("이메일", app.email),
          field("연락처", app.phone),
          field("이력서 / 포트폴리오", app.link || "미입력"),
        ],
      },
      // Slack section text is limited to 3,000 characters. Plain text prevents mention injection.
      ...[app.message.slice(0, 2800), app.message.slice(2800)]
        .filter(Boolean)
        .map((text) => ({ type: "section", text: { type: "plain_text", text } })),
      { type: "context", elements: [{ type: "plain_text", text: `유입: 홈페이지 채용공고 | 접수번호: ${id}` }] },
    ],
  };
}
