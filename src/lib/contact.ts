export const INQUIRY_KINDS = ["sales", "partnership", "investment", "recruiting", "general"] as const;
export type InquiryKind = (typeof INQUIRY_KINDS)[number];
export const INQUIRY_LABELS: Record<InquiryKind, string> = {
  sales: "도입", partnership: "협업 및 제휴", investment: "투자", recruiting: "채용 및 합류", general: "기타",
};

export type Inquiry = { kind: InquiryKind; name: string; email: string; organization: string; message: string; consent: true };

export function validateInquiry(value: unknown): Inquiry | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const text = (key: string) => typeof v[key] === "string" ? (v[key] as string).trim() : "";
  const kind = text("kind") as InquiryKind;
  const name = text("name"), email = text("email"), organization = text("organization"), message = text("message");
  if (!INQUIRY_KINDS.includes(kind) || v.consent !== true || !name || name.length > 80 ||
    email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || organization.length > 120 ||
    (v.organization !== undefined && typeof v.organization !== "string") || message.length < 10 || message.length > 4000) return null;
  return { kind, name, email, organization, message, consent: true };
}

export function slackPayload(inquiry: Inquiry, id: string) {
  const field = (label: string, value: string) => ({ type: "plain_text", text: `${label}\n${value}` });
  return {
    text: `[트랜지언트랩 홈페이지 문의] ${INQUIRY_LABELS[inquiry.kind]}`,
    blocks: [
      { type: "header", text: { type: "plain_text", text: "트랜지언트랩 홈페이지 문의" } },
      { type: "section", fields: [field("유형", INQUIRY_LABELS[inquiry.kind]), field("이름", inquiry.name), field("회신 이메일", inquiry.email), field("회사 / 소속", inquiry.organization || "미입력")] },
      // Slack section text is limited to 3,000 characters. Plain text prevents mention injection.
      ...[inquiry.message.slice(0, 2800), inquiry.message.slice(2800)].filter(Boolean).map(text => ({ type: "section", text: { type: "plain_text", text } })),
      { type: "context", elements: [{ type: "plain_text", text: `유입: 트랜지언트랩 홈페이지 | 접수번호: ${id}` }] },
    ],
  };
}
