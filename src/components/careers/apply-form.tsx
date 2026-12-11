"use client";

import { useRef, useState, type FormEvent } from "react";

const field =
  "w-full rounded-lg bg-bg-alt px-4 py-3 text-sm text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60";
const label = "mb-2 block text-sm font-medium";

const errors: Record<number, string> = {
  400: "입력한 내용을 확인해 주세요.",
  404: "공고를 찾을 수 없습니다. 페이지를 새로고침해 주세요.",
  409: "마감된 공고입니다.",
  429: "지원서가 너무 자주 접수되었습니다. 잠시 후 다시 시도해 주세요.",
  503: "현재 온라인 지원 접수를 준비 중입니다. contact@transientlab.kr로 지원해 주세요.",
};
const failure = "접수를 확인하지 못했습니다. 잠시 후 다시 시도하거나 contact@transientlab.kr로 연락해 주세요.";

export function CareerApplyForm({ postId }: { postId: string }) {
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
    if (!form.reportValidity() || message.trim().length < 10 || data.get("consent") !== "on") {
      setError("필수 항목과 개인정보 수집 동의를 확인해 주세요.");
      return;
    }
    sending.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          link: data.get("link"),
          message,
          consent: true,
          website: data.get("website"),
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await response.json().catch(() => null);
      if (response.status !== 201 || body?.success !== true) {
        setError(errors[response.status] ?? failure);
        return;
      }
      setSent(true);
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch {
      setError(failure);
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-xl bg-bg-alt p-10 text-center focus:outline-none">
        <p className="text-xl font-semibold">지원서가 접수되었습니다.</p>
        <p className="mt-3 text-muted">검토 후 남겨주신 연락처로 안내드리겠습니다.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 text-left" aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="apply-name" className={label}>이름</label>
            <input className={field} id="apply-name" name="name" autoComplete="name" required maxLength={80} />
          </div>
          <div>
            <label htmlFor="apply-phone" className={label}>연락처</label>
            <input className={field} id="apply-phone" name="phone" type="tel" autoComplete="tel" required pattern="[0-9+\-() ]{7,20}" placeholder="010-0000-0000" />
          </div>
        </div>
        <div>
          <label htmlFor="apply-email" className={label}>이메일</label>
          <input className={field} id="apply-email" name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
        <div>
          <label htmlFor="apply-link" className={label}>
            이력서 / 포트폴리오 링크 <span className="text-muted font-normal">(선택)</span>
          </label>
          <input className={field} id="apply-link" name="link" type="url" maxLength={500} placeholder="https://" aria-describedby="apply-link-hint" />
          <p id="apply-link-hint" className="mt-2 text-xs text-muted">
            Google Drive, Notion, GitHub 등 열람 가능한 링크를 남겨주세요.
          </p>
        </div>
        <div>
          <label htmlFor="apply-message" className={label}>자기소개 및 지원 동기</label>
          <textarea
            className={`${field} resize-y min-h-48`}
            id="apply-message"
            name="message"
            required
            minLength={10}
            maxLength={4000}
            rows={8}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-describedby="apply-message-hint"
          />
          <p id="apply-message-hint" className="mt-2 text-xs text-muted">
            10자 이상 ({message.trim().length}/4,000)
          </p>
        </div>
        <div hidden aria-hidden="true">
          <label htmlFor="apply-website">Website</label>
          <input id="apply-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="flex items-start gap-3 text-xs leading-6 text-muted">
          <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0 accent-black" />
          채용 전형 진행을 위한 이름, 연락처, 이메일, 이력서 링크 및 지원 내용 수집에 동의합니다. (필수)
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-primary text-white py-3.5 text-sm font-semibold transition-colors enabled:hover:bg-orange disabled:opacity-50"
        >
          {pending ? "접수 중…" : "지원하기"}
        </button>
      </fieldset>
    </form>
  );
}
