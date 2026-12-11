import { NextRequest, NextResponse } from "next/server";
import { checkAdminPassword, createPost, isBoard, listPosts } from "@/lib/board-store";
import { sanitizeCareerMeta, type CareerMeta } from "@/lib/careers";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ board: string }> },
) {
  const { board } = await params;
  if (!isBoard(board)) return NextResponse.json({ error: "unknown board" }, { status: 404 });
  return NextResponse.json(await listPosts(board));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ board: string }> },
) {
  const { board } = await params;
  if (!isBoard(board)) return NextResponse.json({ error: "unknown board" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || typeof body.content !== "string") {
    return NextResponse.json({ error: "title과 content가 필요합니다" }, { status: 400 });
  }
  if (!body.title.trim() || !body.content.trim()) {
    return NextResponse.json({ error: "제목과 내용을 입력해주세요" }, { status: 400 });
  }
  if (typeof body.password !== "string" || !checkAdminPassword(body.password)) {
    return NextResponse.json({ error: "관리자 비밀번호가 올바르지 않습니다" }, { status: 401 });
  }

  let meta: CareerMeta | undefined;
  if (board === "careers") {
    const parsed = sanitizeCareerMeta(body.meta);
    if (!parsed) {
      return NextResponse.json({ error: "직군, 마감일, 모집 상태를 확인해주세요" }, { status: 400 });
    }
    meta = parsed;
  }

  const post = await createPost(board, { title: body.title, content: body.content, meta });
  return NextResponse.json(post, { status: 201 });
}
