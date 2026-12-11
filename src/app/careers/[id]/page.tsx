import Link from "next/link";
import { notFound } from "next/navigation";
import { BOARDS, getPost } from "@/lib/board-store";
import { deadlineLabel, isCareerOpen } from "@/lib/careers";
import { BoardFooter, BoardNav, formatDate } from "@/components/board/chrome";
import { CareerStatusBadge } from "@/components/careers/status-badge";
import { CareerApplyForm } from "@/components/careers/apply-form";

export const dynamic = "force-dynamic";

export default async function CareersPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost("careers", id);
  if (!post) notFound();
  const open = isCareerOpen(post.meta);

  return (
    <>
      <BoardNav />
      <main className="min-h-dvh pt-32">
        <article className="max-w-6xl mx-auto px-6">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-3">
            {BOARDS.careers.nameEn}
          </p>
          <div className="flex items-center gap-3 mb-4">
            <CareerStatusBadge open={open} />
            {post.meta?.role && <span className="text-sm font-semibold text-muted">{post.meta.role}</span>}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-snug">{post.title}</h1>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="text-muted">마감일</dt>
              <dd className="font-medium">{deadlineLabel(post.meta)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted">게시일</dt>
              <dd className="font-medium">{formatDate(post.createdAt)}</dd>
            </div>
          </dl>

          {/* Keep body text at a readable line length; the page frame matches the home page. */}
          <div className="mt-10 pt-10 border-t border-primary">
            <div className="max-w-3xl text-[17px] leading-[1.85] whitespace-pre-wrap">{post.content}</div>
          </div>

          <section id="apply" className="mt-16 pt-10 border-t border-primary">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold tracking-tight mb-8">지원하기</h2>
              {open ? (
                <CareerApplyForm postId={post.id} />
              ) : (
                <div className="rounded-xl bg-bg-alt p-10 text-center text-muted">
                  마감된 공고입니다.
                </div>
              )}
            </div>
          </section>

          <div className="mt-16 pt-6 border-t border-border">
            <Link href="/careers" className="text-sm font-medium hover:text-orange transition-colors">
              ← 목록으로
            </Link>
          </div>
        </article>
      </main>
      <BoardFooter />
    </>
  );
}
