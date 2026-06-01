import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toggleBookmark, getUserBookmarks } from "@/lib/queries";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookmarks = await getUserBookmarks(session.user.id);
  return NextResponse.json({ bookmarks });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reflectionId } = await request.json();
  if (!reflectionId) {
    return NextResponse.json({ error: "reflectionId required" }, { status: 400 });
  }

  const result = await toggleBookmark(session.user.id, reflectionId);
  return NextResponse.json(result);
}
