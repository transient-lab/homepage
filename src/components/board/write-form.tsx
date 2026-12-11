"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Reusable admin write form — POSTs to /api/boards/<board>.
 * When `password` is provided (already verified by the admin gate), the
 * password field is hidden and the given value is used.
 */
export function BoardWriteForm({
  board,
  password: presetPassword,
}: {
  board: string;
  password?: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [password, setPassword] = useState(presetPassword ?? "");
  const isCareers = board === "careers";
  const [role, setRole] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<"open" | "closed">("open");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch(`/api/boards/${board}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        content,
        password,
        ...(isCareers ? { meta: { role, deadline, status } } : {}),
      }),
    });
    setBusy(false);
    if (res.ok) {
      router.push(`/${board}`);
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "등록에 실패했습니다");
    }
  };

  const field =
    "w-full border border-border rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:border-primary transition-colors";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="bw-title" className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2">
          제목
        </label>
        <input
          id="bw-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
          className={field}
          placeholder="제목"
        />
      </div>

      {isCareers && (
        <div className="grid sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="bw-role" className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2">
              직군
            </label>
            <input
              id="bw-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              maxLength={60}
              className={field}
              placeholder="예: 프론트엔드 개발"
            />
          </div>
          <div>
            <label htmlFor="bw-deadline" className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2">
              마감일
            </label>
            <input
              id="bw-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={field}
              aria-describedby="bw-deadline-hint"
            />
            <p id="bw-deadline-hint" className="mt-1.5 text-xs text-muted">비워두면 상시채용</p>
          </div>
          <div>
            <label htmlFor="bw-status" className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2">
              모집 상태
            </label>
            <select
              id="bw-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as "open" | "closed")}
              className={field}
            >
              <option value="open">모집중</option>
              <option value="closed">마감</option>
            </select>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="bw-content" className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2">
          내용
        </label>
        <textarea
          id="bw-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={14}
          className={`${field} resize-y leading-relaxed`}
          placeholder={isCareers ? "주요 업무, 자격 요건, 우대 사항, 전형 절차 등을 입력하세요. 줄바꿈이 그대로 반영됩니다." : "내용을 입력하세요. 줄바꿈이 그대로 반영됩니다."}
        />
      </div>

      {presetPassword === undefined && (
        <div>
          <label htmlFor="bw-password" className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2">
            관리자 비밀번호
          </label>
          <input
            id="bw-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={field}
            autoComplete="off"
          />
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="bg-primary text-secondary px-7 py-3 rounded-full text-sm font-bold hover:bg-orange transition-colors disabled:opacity-50"
        >
          {busy ? "등록 중…" : "등록하기"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm text-muted font-medium hover:text-primary transition-colors px-3 py-3"
        >
          취소
        </button>
      </div>
    </form>
  );
}
