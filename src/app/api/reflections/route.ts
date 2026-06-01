import { NextResponse } from "next/server";
import { getDailyReflection, getVerseOfDay, getPublishedReflections } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  try {
    if (type === "verse-of-day") {
      const reflection = await getVerseOfDay();
      return NextResponse.json({ reflection });
    }

    if (type === "list") {
      const limit = parseInt(searchParams.get("limit") || "20");
      const offset = parseInt(searchParams.get("offset") || "0");
      const reflections = await getPublishedReflections(limit, offset);
      return NextResponse.json({ reflections });
    }

    const dateParam = searchParams.get("date");
    const date = dateParam ? new Date(dateParam) : new Date();
    const reflection = await getDailyReflection(date);
    return NextResponse.json({ reflection });
  } catch {
    return NextResponse.json({ error: "Failed to fetch reflections" }, { status: 500 });
  }
}
