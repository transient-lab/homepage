import { list, put } from "@vercel/blob";
import { createHash, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { CareerMeta } from "@/lib/careers";
import { CAREER_POSTINGS } from "@/lib/careers-postings";

/**
 * Minimal reusable board storage.
 *
 * Each board keeps all of its posts in a single JSON document —
 * `boards/<slug>.json` on Vercel Blob in production, `.data/boards/<slug>.json`
 * on the local filesystem during development (no token needed).
 *
 * To add a new board later (e.g. awards/news), add an entry to BOARDS and
 * create thin pages that pass the slug.
 */

export type Post = {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO
  /** Only set on the careers board. */
  meta?: CareerMeta;
  /** Defined in code (src/lib/careers-postings.ts); not editable from the admin UI. */
  fromCode?: true;
};

export const BOARDS = {
  notice: { name: "공지사항", nameEn: "Notice" },
  careers: { name: "채용공고", nameEn: "Careers" },
} as const;

export type BoardSlug = keyof typeof BOARDS;

export function isBoard(slug: string): slug is BoardSlug {
  return slug in BOARDS;
}

const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const blobPath = (board: BoardSlug) => `boards/${board}.json`;
const localPath = (board: BoardSlug) =>
  path.join(process.cwd(), ".data", "boards", `${board}.json`);

async function readAll(board: BoardSlug): Promise<Post[]> {
  if (useBlob()) {
    const { blobs } = await list({ prefix: blobPath(board) });
    const blob = blobs.find((b) => b.pathname === blobPath(board));
    if (!blob) return [];
    const res = await fetch(blob.url, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as Post[];
  }
  try {
    return JSON.parse(await fs.readFile(localPath(board), "utf8")) as Post[];
  } catch {
    return [];
  }
}

async function writeAll(board: BoardSlug, posts: Post[]): Promise<void> {
  const body = JSON.stringify(posts);
  if (useBlob()) {
    await put(blobPath(board), body, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await fs.mkdir(path.dirname(localPath(board)), { recursive: true });
  await fs.writeFile(localPath(board), body, "utf8");
}

/** Postings defined in code for a board (currently careers only). */
function codePosts(board: BoardSlug): Post[] {
  return board === "careers" ? CAREER_POSTINGS : [];
}

export async function listPosts(board: BoardSlug): Promise<Post[]> {
  const posts = [...(await readAll(board)), ...codePosts(board)];
  return posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPost(board: BoardSlug, id: string): Promise<Post | null> {
  const posts = await readAll(board);
  return posts.find((p) => p.id === id) ?? codePosts(board).find((p) => p.id === id) ?? null;
}

export async function createPost(
  board: BoardSlug,
  data: { title: string; content: string; meta?: CareerMeta },
): Promise<Post> {
  const post: Post = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    title: data.title.trim(),
    content: data.content.trim(),
    createdAt: new Date().toISOString(),
    ...(data.meta ? { meta: data.meta } : {}),
  };
  const posts = await readAll(board);
  await writeAll(board, [post, ...posts]);
  return post;
}

export async function updatePostMeta(
  board: BoardSlug,
  id: string,
  meta: CareerMeta,
): Promise<Post | null> {
  const posts = await readAll(board);
  const index = posts.findIndex((p) => p.id === id);
  if (index < 0) return null;
  posts[index] = { ...posts[index], meta };
  await writeAll(board, posts);
  return posts[index];
}

export async function deletePost(board: BoardSlug, id: string): Promise<boolean> {
  const posts = await readAll(board);
  const next = posts.filter((p) => p.id !== id);
  if (next.length === posts.length) return false;
  await writeAll(board, next);
  return true;
}

/** Constant-time admin password check against BOARD_ADMIN_PASSWORD. */
export function checkAdminPassword(input: string): boolean {
  const secret = process.env.BOARD_ADMIN_PASSWORD;
  if (!secret) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}
