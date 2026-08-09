import { NextRequest, NextResponse } from "next/server";
import { checkAdminPassword, deletePost, getPost, isBoard } from "@/lib/board-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ board: string; id: string }> },
) {
  const { board, id } = await params;
  if (!isBoard(board)) return NextResponse.json({ error: "unknown board" }, { status: 404 });
  const post = await getPost(board, id);
  if (!post) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(post);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ board: string; id: string }> },
) {
  const { board, id } = await params;
  if (!isBoard(board)) return NextResponse.json({ error: "unknown board" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.password !== "string" || !checkAdminPassword(body.password)) {
    return NextResponse.json({ error: "관리자 비밀번호가 올바르지 않습니다" }, { status: 401 });
  }

  const ok = await deletePost(board, id);
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
