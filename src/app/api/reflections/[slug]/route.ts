import { NextResponse } from "next/server";
import { getReflectionBySlug } from "@/lib/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const reflection = await getReflectionBySlug(slug);

    if (!reflection || reflection.reviewStatus !== "PUBLISHED") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ reflection });
  } catch {
    return NextResponse.json({ error: "Failed to fetch reflection" }, { status: 500 });
  }
}
