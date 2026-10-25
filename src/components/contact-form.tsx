"use client";

import { useRef, useState, type FormEvent } from "react";
import { useLang } from "../app/i18n";
import { INQUIRY_KINDS, INQUIRY_LABELS, type InquiryKind } from "../lib/contact";
import { trackWebsite } from "./growth-tracker";

const copy = {
  ko: {
    kind: "문의 유형", name: "이름", email: "회신 이메일", organization: "회사 / 소속", optional: "선택", message: "문의 내용",
    placeholder: "도입을 검토 중인 서비스나 함께 논의할 내용을 적어주세요.", consent: "문의 답변을 위한 이름, 이메일, 소속 및 문의 내용 수집에 동의합니다. (필수)",
    submit: "문의 남기기", pending: "접수 중…", success: "문의가 접수되었습니다.", successBody: "남겨주신 이메일로 답변드리겠습니다.", another: "새 문의 작성", minimum: "10자 이상", required: "이름, 이메일, 문의 내용과 개인정보 수집 동의를 확인해 주세요.",
    unavailable: "현재 문의 접수를 준비 중입니다. contact@transientlab.kr로 연락해 주세요.", failure: "접수를 확인하지 못했습니다. 잠시 후 다시 시도하거나 contact@transientlab.kr로 연락해 주세요.", limit: "문의가 너무 자주 접수되었습니다. 잠시 후 다시 시도해 주세요.", invalid: "입력한 내용을 확인해 주세요.",
  },
  en: {
    kind: "Inquiry type", name: "Name", email: "Reply email", organization: "Company / Organization", optional: "Optional", message: "Message",
    placeholder: "Tell us about the service you're considering or what you'd like to discuss.", consent: "I agree to the collection of my name, email, organization and message to respond to this inquiry. (Required)",
    submit: "Send inquiry", pending: "Sending…", success: "Your inquiry has been received.", successBody: "We will reply to the email address you provided.", another: "Send another inquiry", minimum: "10 characters minimum", required: "Check your name, email, message and consent before sending.",
    unavailable: "The inquiry form is not available yet. Please email contact@transientlab.kr.", failure: "We couldn't confirm receipt. Try again later or email contact@transientlab.kr.", limit: "Too many inquiries. Please try again later.", invalid: "Please check your entries.",
  },
};
const englishKinds: Record<InquiryKind, string> = { sales: "Product adoption", partnership: "Collaboration & partnerships", investment: "Investment", recruiting: "Careers", general: "Other" };
const field = "w-full rounded-lg bg-bg-alt px-4 py-3 text-sm text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60";

export default function ContactForm() {
  const { locale } = useLang();
  const t = copy[locale];
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const sending = useRef(false);
  const statusRef = useRef<HTMLDivElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!form.reportValidity() || message.trim().length < 10 || data.get("consent") !== "on") { setError(t.required); return; }
    sending.current = true;
    setPending(true); setError("");
    try {
      const response = await fetch("/api/contact-inquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: data.get("kind"), name: data.get("name"), email: data.get("email"), organization: data.get("organization"), message, consent: true, website: data.get("website") }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await response.json().catch(() => null);
      if (response.status !== 201 || body?.success !== true) {
        setError(response.status === 429 ? t.limit : response.status === 503 ? t.unavailable : response.status === 400 ? t.invalid : t.failure);
        return;
      }
      setSent(true);
      trackWebsite("contact_submitted");
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch { setError(t.failure); }
    finally { sending.current = false; setPending(false); }
  }

  if (sent) return <div ref={statusRef} tabIndex={-1} role="status" className="rounded-xl bg-bg-alt p-10 text-center focus:outline-none">
    <p className="text-xl font-semibold">{t.success}</p><p className="mt-3 text-muted">{t.successBody}</p>
    <button type="button" className="mt-6 text-sm underline underline-offset-4" onClick={() => { setSent(false); setMessage(""); setError(""); }}>{t.another}</button>
  </div>;

  return <form onSubmit={submit} className="space-y-5 text-left" aria-busy={pending}>
    <fieldset disabled={pending} className="space-y-5">
      <div><label htmlFor="contact-kind" className="mb-2 block text-sm font-medium">{t.kind}</label><select id="contact-kind" name="kind" defaultValue="sales" className={field}>{INQUIRY_KINDS.map(kind => <option key={kind} value={kind}>{locale === "ko" ? INQUIRY_LABELS[kind] : englishKinds[kind]}</option>)}</select></div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div><label htmlFor="contact-name" className="mb-2 block text-sm font-medium">{t.name}</label><input className={field} id="contact-name" name="name" autoComplete="name" required maxLength={80} /></div>
        <div><label htmlFor="contact-email" className="mb-2 block text-sm font-medium">{t.email}</label><input className={field} id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
      </div>
      <div><label htmlFor="contact-organization" className="mb-2 block text-sm font-medium">{t.organization} <span className="text-muted font-normal">({t.optional})</span></label><input className={field} id="contact-organization" name="organization" autoComplete="organization" maxLength={120} /></div>
      <div><label htmlFor="contact-message" className="mb-2 block text-sm font-medium">{t.message}</label><textarea className={`${field} resize-y min-h-40`} id="contact-message" name="message" required minLength={10} maxLength={4000} rows={6} value={message} onChange={e => setMessage(e.target.value)} placeholder={t.placeholder} aria-describedby="contact-message-hint" /><p id="contact-message-hint" className="mt-2 text-xs text-muted">{t.minimum} ({message.trim().length}/4,000)</p></div>
      <div hidden aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="flex items-start gap-3 text-xs leading-6 text-muted"><input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0 accent-black" />{t.consent}</label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-full bg-primary text-white py-3.5 text-sm font-semibold transition-colors enabled:hover:bg-orange enabled:active:bg-orange focus-visible:bg-orange disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{pending ? t.pending : t.submit}</button>
    </fieldset>
  </form>;
}
