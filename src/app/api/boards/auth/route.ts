import { NextRequest, NextResponse } from "next/server";
import { checkAdminPassword } from "@/lib/board-store";

export const dynamic = "force-dynamic";

/** Verifies the board admin password (used to unlock the admin UI). */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.password !== "string" || !checkAdminPassword(body.password)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
