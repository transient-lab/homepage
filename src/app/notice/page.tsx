import Link from "next/link";
import { BOARDS, listPosts } from "@/lib/board-store";
import { BoardFooter, BoardHeader, BoardNav, formatDate } from "@/components/board/chrome";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${BOARDS.notice.name} | Transient Lab`,
};

export default async function NoticePage() {
  const posts = await listPosts("notice");

  return (
    <>
      <BoardNav />
      <main className="min-h-dvh pt-32">
        <div className="max-w-4xl mx-auto px-6">
          <BoardHeader label={BOARDS.notice.nameEn} title={BOARDS.notice.name} />

          {posts.length === 0 ? (
            <div className="border-t border-primary border-b py-20 text-center text-muted text-sm">
              등록된 공지사항이 없습니다.
            </div>
          ) : (
            <div>
              {posts.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/notice/${p.id}`}
                  className={`flex items-baseline gap-6 sm:gap-10 border-t py-6 px-2 sm:px-4 transition-colors hover:bg-bg-alt ${
                    i === 0 ? "border-t-primary" : "border-t-border"
                  } ${i === posts.length - 1 ? "border-b border-b-primary" : ""}`}
                >
                  <span className="w-24 shrink-0 text-xs font-semibold tracking-widest text-muted">
                    {formatDate(p.createdAt)}
                  </span>
                  <span className="text-base sm:text-lg font-bold tracking-tight">{p.title}</span>
                  <span className="ml-auto text-muted" aria-hidden="true">
                    →
                  </span>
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
