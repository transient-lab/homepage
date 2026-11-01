import { downloadBrochure } from "@/lib/brochure-download";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return downloadBrochure(request, "enterprise");
}
