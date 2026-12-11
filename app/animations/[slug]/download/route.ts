import { getStandaloneSample } from "@/lib/animation-library/public-catalog";
import { loadAnimation } from "@/lib/animation-library/loader";

export const dynamic = "force-dynamic";

/** Return unchanged native JSON as an attachment, never an arbitrary file read. */
export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
  const sample = await getStandaloneSample(params.slug).catch(() => undefined);
  if (!sample) return new Response("Animation unavailable", { status: sample === null ? 404 : 503 });
  const animation = await loadAnimation(params.slug);
  if (!animation) return new Response("Animation not found", { status: 404 });
  return new Response(animation.json, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${animation.entry.slug}.chorono.json"`,
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
      "Cache-Control": "no-store",
    },
  });
}
