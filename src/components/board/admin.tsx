"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Post } from "@/lib/board-store";
import { BoardWriteForm } from "@/components/board/write-form";
import { deadlineLabel, isCareerOpen } from "@/lib/careers";
import { CareerStatusBadge } from "@/components/careers/status-badge";

/**
 * Admin-only surface for a board: nothing is shown until the admin password
 * is verified. After unlock, offers the write form plus a manage list with
 * per-post delete.
 */
export function BoardAdmin({ board, boardName }: { board: string; boardName: string }) {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch("/api/boards/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) setAuthed(true);
    else setError("비밀번호가 올바르지 않습니다");
  };

  if (!authed) {
    return (
      <form onSubmit={unlock} className="max-w-sm">
        <label
          htmlFor="admin-pw"
          className="block text-xs font-semibold tracking-widest text-muted uppercase mb-2"
        >
          관리자 비밀번호
        </label>
        <input
          id="admin-pw"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="off"
          className="w-full border border-border rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:border-primary transition-colors"
        />
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 bg-primary text-secondary px-7 py-3 rounded-full text-sm font-bold hover:bg-accent transition-colors disabled:opacity-50"
        >
          확인
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-16">
      <section>
        <h2 className="text-lg font-bold mb-6">새 글 작성</h2>
        <BoardWriteForm board={board} password={password} />
      </section>
      <ManageList board={board} boardName={boardName} password={password} />
    </div>
  );
}

function ManageList({
  board,
  boardName,
  password,
}: {
  board: string;
  boardName: string;
  password: string;
}) {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[] | null>(null);

  const load = async () => {
    const res = await fetch(`/api/boards/${board}`, { cache: "no-store" });
    if (res.ok) setPosts(await res.json());
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  const remove = async (id: string, title: string) => {
    if (!window.confirm(`"${title}" 글을 삭제할까요?`)) return;
    const res = await fetch(`/api/boards/${board}/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      await load();
      router.refresh();
    } else {
      window.alert("삭제에 실패했습니다");
    }
  };

  const toggleStatus = async (p: Post) => {
    if (!p.meta) return;
    const status = p.meta.status === "open" ? "closed" : "open";
    const res = await fetch(`/api/boards/${board}/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, meta: { ...p.meta, status } }),
    });
    if (res.ok) {
      await load();
      router.refresh();
    } else {
      window.alert("상태 변경에 실패했습니다");
    }
  };

  if (!posts) return null;

  return (
    <section>
      <h2 className="text-lg font-bold mb-6">{boardName} 글 관리</h2>
      {posts.length === 0 ? (
        <p className="text-sm text-muted">등록된 글이 없습니다.</p>
      ) : (
        <ul className="border-t border-primary">
          {posts.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-4 border-b border-border py-3.5 px-1 text-sm"
            >
              <span className="text-xs text-muted w-24 shrink-0">
                {p.createdAt.slice(0, 10)}
              </span>
              {board === "careers" && <CareerStatusBadge open={isCareerOpen(p.meta)} />}
              <span className="font-medium truncate">{p.title}</span>
              {p.fromCode ? (
                <span className="ml-auto text-xs text-muted shrink-0">
                  {p.meta ? `${p.meta.role} · ${deadlineLabel(p.meta)} · ` : ""}코드로 관리
                </span>
              ) : board === "careers" && p.meta && (
                <>
                  <span className="ml-auto text-xs text-muted shrink-0">
                    {p.meta.role} · {deadlineLabel(p.meta)}
                  </span>
                  <button
                    onClick={() => toggleStatus(p)}
                    className="text-xs text-muted/70 hover:text-primary transition-colors shrink-0"
                  >
                    {p.meta.status === "open" ? "마감 처리" : "모집 재개"}
                  </button>
                </>
              )}
              {!p.fromCode && <button
                onClick={() => remove(p.id, p.title)}
                className={`${board === "careers" && p.meta ? "" : "ml-auto "}text-xs text-muted/70 hover:text-red-500 transition-colors shrink-0`}
              >
                삭제
              </button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
