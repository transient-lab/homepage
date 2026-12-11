import { BOARDS } from "@/lib/board-store";
import { BoardFooter, BoardHeader, BoardNav } from "@/components/board/chrome";
import { BoardAdmin } from "@/components/board/admin";

export const metadata = {
  title: `관리 — ${BOARDS.notice.name} | Transient Lab`,
  robots: { index: false, follow: false },
};

export default function NoticeAdminPage() {
  return (
    <>
      <BoardNav />
      <main className="min-h-dvh pt-32">
        <div className="max-w-6xl mx-auto px-6">
          <BoardHeader label={BOARDS.notice.nameEn} title="공지사항 관리" />
          <BoardAdmin board="notice" boardName={BOARDS.notice.name} />
        </div>
      </main>
      <BoardFooter />
    </>
  );
}
