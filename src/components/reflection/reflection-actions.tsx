"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, StickyNote, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ReflectionActionsProps {
  reflectionId: string;
  slug: string;
  locale?: "en" | "ar";
  initialBookmarked?: boolean;
  initialNote?: string;
  isAuthenticated?: boolean;
}

export function ReflectionActions({
  reflectionId,
  slug,
  locale = "en",
  initialBookmarked = false,
  initialNote = "",
  isAuthenticated = false,
}: ReflectionActionsProps) {
  const isRtl = locale === "ar";
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [note, setNote] = useState(initialNote);
  const [showNote, setShowNote] = useState(false);
  const [saving, setSaving] = useState(false);

  async function toggleBookmark() {
    if (!isAuthenticated) return;
    setSaving(true);
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reflectionId }),
      });
      const data = await res.json();
      setBookmarked(data.bookmarked);
    } finally {
      setSaving(false);
    }
  }

  async function saveNote() {
    if (!isAuthenticated) return;
    setSaving(true);
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reflectionId, content: note }),
      });
    } finally {
      setSaving(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <p className="text-sm text-emerald-600">
        {isRtl ? (
          <>
            <a href="/login" className="underline">سجّل الدخول</a> لحفظ التأملات وإضافة ملاحظات
          </>
        ) : (
          <>
            <a href="/login" className="underline">Sign in</a> to bookmark reflections and add notes
          </>
        )}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button
          variant={bookmarked ? "secondary" : "outline"}
          size="sm"
          onClick={toggleBookmark}
          disabled={saving}
        >
          {bookmarked ? (
            <BookmarkCheck className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
          {bookmarked
            ? isRtl ? "محفوظ" : "Saved"
            : isRtl ? "حفظ" : "Bookmark"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setShowNote(!showNote)}>
          <StickyNote className="h-4 w-4" />
          {isRtl ? "ملاحظة" : "Note"}
        </Button>
        <a href={`/share/${slug}`} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4" />
            {isRtl ? "مشاركة" : "Share"}
          </Button>
        </a>
      </div>
      {showNote && (
        <div className="space-y-2">
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={isRtl ? "اكتب ملاحظتك الشخصية..." : "Write your personal note..."}
            rows={3}
          />
          <Button size="sm" onClick={saveNote} disabled={saving}>
            {isRtl ? "حفظ الملاحظة" : "Save Note"}
          </Button>
        </div>
      )}
    </div>
  );
}
