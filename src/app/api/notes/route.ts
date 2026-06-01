import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { upsertUserNote } from "@/lib/queries";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reflectionId, content } = await request.json();
  if (!reflectionId || !content) {
    return NextResponse.json({ error: "reflectionId and content required" }, { status: 400 });
  }

  const note = await upsertUserNote(session.user.id, reflectionId, content);
  return NextResponse.json({ note });
}
