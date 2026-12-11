import Link from "next/link";
import { notFound } from "next/navigation";
import { BOARDS, getPost } from "@/lib/board-store";
import { BoardFooter, BoardNav, formatDate } from "@/components/board/chrome";

export const dynamic = "force-dynamic";

export default async function NoticePostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost("notice", id);
  if (!post) notFound();

  return (
    <>
      <BoardNav />
      <main className="min-h-dvh pt-32">
        <div className="max-w-6xl mx-auto px-6">
          {/* Reading column centered in the home-page frame. */}
          <article className="max-w-3xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-3">
              {BOARDS.notice.nameEn}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-snug">
              {post.title}
            </h1>
            <p className="mt-4 text-sm text-muted">{formatDate(post.createdAt)}</p>

            <div className="mt-10 pt-10 border-t border-primary text-[17px] leading-[1.85] whitespace-pre-wrap">
              {post.content}
            </div>

            <div className="mt-16 pt-6 border-t border-border">
              <Link href="/notice" className="text-sm font-medium hover:text-orange transition-colors">
                ← 목록으로
              </Link>
            </div>
          </article>
        </div>
      </main>
      <BoardFooter />
    </>
  );
}
