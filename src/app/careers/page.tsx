import Link from "next/link";
import { BOARDS, listPosts } from "@/lib/board-store";
import { deadlineLabel, isCareerOpen } from "@/lib/careers";
import { BoardFooter, BoardHeader, BoardNav } from "@/components/board/chrome";
import { CareerStatusBadge } from "@/components/careers/status-badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${BOARDS.careers.name} | Transient Lab`,
};

export default async function CareersPage() {
  const now = new Date();
  // Open postings first, newest first within each group.
  const posts = (await listPosts("careers"))
    .map((p) => ({ ...p, open: isCareerOpen(p.meta, now) }))
    .sort((a, b) => Number(b.open) - Number(a.open));

  return (
    <>
      <BoardNav />
      <main className="min-h-dvh pt-32">
        <div className="max-w-6xl mx-auto px-6">
          <BoardHeader label={BOARDS.careers.nameEn} title={BOARDS.careers.name} />

          {posts.length === 0 ? (
            <div className="border-t border-primary border-b py-20 text-center text-muted text-sm">
              현재 진행 중인 채용공고가 없습니다.
            </div>
          ) : (
            <div>
              {posts.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/careers/${p.id}`}
                  className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 border-t py-6 px-2 sm:px-4 transition-colors hover:bg-bg-alt ${
                    i === 0 ? "border-t-primary" : "border-t-border"
                  } ${i === posts.length - 1 ? "border-b border-b-primary" : ""}`}
                >
                  <span className="flex items-center gap-3 sm:w-52 shrink-0">
                    <CareerStatusBadge open={p.open} />
                    <span className="text-xs font-semibold tracking-wide text-muted truncate">
                      {p.meta?.role ?? ""}
                    </span>
                  </span>
                  <span className={`text-base sm:text-lg font-bold tracking-tight ${p.open ? "" : "text-muted"}`}>
                    {p.title}
                  </span>
                  <span className="sm:ml-auto text-xs text-muted shrink-0">{deadlineLabel(p.meta)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <BoardFooter />
    </>
  );
}
