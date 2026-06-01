import { NextResponse } from "next/server";
import { searchReflections, searchTafsir } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const type = searchParams.get("type") || "quran";

  if (q.length < 2) {
    return NextResponse.json({ results: [], message: "Query too short" });
  }

  try {
    if (type === "tafsir") {
      const sections = await searchTafsir(q);
      const results = sections.map((s) => ({
        slug: s.reflection.slug,
        verse: s.reflection.verse,
        translation: s.reflection.translation,
        excerpt: s.contentEn.slice(0, 200),
      }));
      return NextResponse.json({ results, type: "tafsir" });
    }

    const results = await searchReflections(q);
    return NextResponse.json({ results, type: "quran" });
  } catch {
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
