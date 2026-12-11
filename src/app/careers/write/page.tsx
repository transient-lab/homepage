import { BOARDS } from "@/lib/board-store";
import { BoardFooter, BoardHeader, BoardNav } from "@/components/board/chrome";
import { BoardAdmin } from "@/components/board/admin";

export const metadata = {
  title: `관리: ${BOARDS.careers.name} | Transient Lab`,
  robots: { index: false, follow: false },
};

export default function CareersAdminPage() {
  return (
    <>
      <BoardNav />
      <main className="min-h-dvh pt-32">
        <div className="max-w-4xl mx-auto px-6">
          <BoardHeader label={BOARDS.careers.nameEn} title="채용공고 관리" />
          <BoardAdmin board="careers" boardName={BOARDS.careers.name} />
        </div>
      </main>
      <BoardFooter />
    </>
  );
}
