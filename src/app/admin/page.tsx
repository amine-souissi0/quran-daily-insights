"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { useLocale } from "@/components/layout/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CitationViewer } from "@/components/admin/citation-viewer";
import { CheckCircle, XCircle, Clock, FileText, Shield, Plus, Pencil } from "lucide-react";

interface PendingItem {
  id: string;
  slug: string;
  reviewStatus: string;
  verse: { surahNameEn: string; surahNumber: number; ayahNumber: number; arabicText: string };
  translation?: { textEn: string } | null;
  sections: Array<{ id: string; type: string; contentEn: string; confidenceLevel: string }>;
}

interface CitationItem {
  id: string;
  reference: string;
  excerpt: string | null;
  verified: boolean;
  confidenceLevel: string;
  source: { name: string; nameAr: string | null };
  section?: {
    reflection: { slug: string; verse: { surahNameEn: string; surahNumber: number; ayahNumber: number } };
  } | null;
}

type Tab = "review" | "citations" | "generate";

export default function AdminDashboard() {
  const { isRtl } = useLocale();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("review");
  const [stats, setStats] = useState({ total: 0, published: 0, pending: 0, rejected: 0, sources: 0 });
  const [pending, setPending] = useState<PendingItem[]>([]);
  const [citations, setCitations] = useState<CitationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSection, setEditingSection] = useState<{ id: string; contentEn: string } | null>(null);
  const [generateForm, setGenerateForm] = useState({
    surahNumber: 1,
    ayahNumber: 1,
    surahNameAr: "الفاتحة",
    surahNameEn: "Al-Fatiha",
    arabicText: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
    translationEn: "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
    publishDate: new Date().toISOString().split("T")[0],
  });
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    loadData();
  }, [status, tab]);

  async function loadData() {
    setLoading(true);
    try {
      const [statsRes, pendingRes] = await Promise.all([
        fetch("/api/admin").then((r) => r.json()),
        fetch("/api/admin?view=pending").then((r) => r.json()),
      ]);
      setStats(statsRes.stats || stats);
      setPending(pendingRes.pending || []);

      if (tab === "citations") {
        const citRes = await fetch("/api/admin?view=citations").then((r) => r.json());
        setCitations(citRes.citations || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleReview(reflectionId: string, reviewStatus: string) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review", reflectionId, status: reviewStatus }),
    });
    setPending((prev) => prev.filter((p) => p.id !== reflectionId));
    setStats((s) => ({
      ...s,
      pending: s.pending - 1,
      published: reviewStatus === "PUBLISHED" ? s.published + 1 : s.published,
      rejected: reviewStatus === "REJECTED" ? s.rejected + 1 : s.rejected,
    }));
  }

  async function handleSaveEdit() {
    if (!editingSection) return;
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionId: editingSection.id,
        contentEn: editingSection.contentEn,
      }),
    });
    setEditingSection(null);
    loadData();
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          generate: generateForm,
        }),
      });
      if (res.ok) {
        setTab("review");
        loadData();
      }
    } finally {
      setGenerating(false);
    }
  }

  async function handleVerifyCitation(citationId: string) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify-citation", citationId }),
    });
    setCitations((prev) =>
      prev.map((c) => (c.id === citationId ? { ...c, verified: true } : c))
    );
  }

  const statCards = [
    { label: isRtl ? "إجمالي" : "Total", value: stats.total, icon: FileText },
    { label: isRtl ? "منشور" : "Published", value: stats.published, icon: CheckCircle },
    { label: isRtl ? "قيد المراجعة" : "Pending", value: stats.pending, icon: Clock },
    { label: isRtl ? "مصادر" : "Sources", value: stats.sources, icon: Shield },
  ];

  const tabs: { id: Tab; label: string; labelAr: string }[] = [
    { id: "review", label: "Content Review", labelAr: "مراجعة المحتوى" },
    { id: "citations", label: "Citation Verification", labelAr: "التحقق من المراجع" },
    { id: "generate", label: "Generate Content", labelAr: "إنشاء محتوى" },
  ];

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center text-emerald-700">
        {isRtl ? "جاري التحميل..." : "Loading..."}
      </div>
    );
  }

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-emerald-950">
            {isRtl ? "لوحة الإدارة" : "Admin Dashboard"}
          </h1>
          {session?.user && (
            <Badge variant="secondary">{session.user.email}</Badge>
          )}
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((s) => (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 p-6">
                <s.icon className="h-8 w-8 text-emerald-600" />
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-sm text-emerald-600">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Button
              key={t.id}
              variant={tab === t.id ? "default" : "outline"}
              size="sm"
              onClick={() => setTab(t.id)}
            >
              {isRtl ? t.labelAr : t.label}
            </Button>
          ))}
        </div>

        {tab === "review" && (
          <Card>
            <CardHeader>
              <CardTitle>{isRtl ? "مراجعة المحتوى" : "Content Review"}</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && (
                <p className="text-emerald-600">{isRtl ? "جاري التحميل..." : "Loading..."}</p>
              )}
              {!loading && pending.length === 0 && (
                <p className="text-emerald-600">
                  {isRtl ? "لا يوجد محتوى بانتظار المراجعة" : "No content pending review"}
                </p>
              )}
              <div className="space-y-6">
                {pending.map((item) => (
                  <div key={item.id} className="rounded-lg border border-emerald-100 p-4">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">
                        {item.verse.surahNameEn} {item.verse.surahNumber}:{item.verse.ayahNumber}
                      </Badge>
                      <Badge variant="warning">{item.reviewStatus}</Badge>
                    </div>
                    <p className="font-arabic mb-2 text-lg" dir="rtl">
                      {item.verse.arabicText}
                    </p>
                    {item.translation && (
                      <p className="mb-3 text-sm italic text-emerald-700">{item.translation.textEn}</p>
                    )}
                    {item.sections.map((s) => (
                      <div key={s.id} className="mb-2 rounded border border-emerald-50 p-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{s.type}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setEditingSection({ id: s.id, contentEn: s.contentEn })
                            }
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                        </div>
                        <Badge variant="outline" className="my-1">
                          {s.confidenceLevel}
                        </Badge>
                        <p className="text-emerald-800">{s.contentEn}</p>
                      </div>
                    ))}
                    <div className="mt-4 flex gap-2">
                      <Button size="sm" onClick={() => handleReview(item.id, "PUBLISHED")}>
                        <CheckCircle className="h-4 w-4" />
                        {isRtl ? "نشر" : "Publish"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleReview(item.id, "APPROVED")}>
                        {isRtl ? "موافقة" : "Approve"}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleReview(item.id, "REJECTED")}>
                        <XCircle className="h-4 w-4" />
                        {isRtl ? "رفض" : "Reject"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {tab === "citations" && (
          <CitationViewer
            citations={citations}
            loading={loading}
            onVerify={handleVerifyCitation}
          />
        )}

        {tab === "generate" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                {isRtl ? "إنشاء تأمل جديد" : "Generate New Reflection"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm text-emerald-700">
                {isRtl
                  ? "يتبع سير عمل الذكاء الاصطناعي: استرجاع المصادر → التحقق → التوليد → وضع العلامات → تخزين المراجع → إرسال للمراجعة"
                  : "AI workflow: retrieve sources → verify → generate → label confidence → store citations → submit for moderation (never auto-published)."}
              </p>
              <form onSubmit={handleGenerate} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Surah Number</label>
                  <Input
                    type="number"
                    value={generateForm.surahNumber}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, surahNumber: +e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Ayah Number</label>
                  <Input
                    type="number"
                    value={generateForm.ayahNumber}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, ayahNumber: +e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Surah Name (EN)</label>
                  <Input
                    value={generateForm.surahNameEn}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, surahNameEn: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Surah Name (AR)</label>
                  <Input
                    value={generateForm.surahNameAr}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, surahNameAr: e.target.value })
                    }
                    dir="rtl"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Arabic Text</label>
                  <Textarea
                    value={generateForm.arabicText}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, arabicText: e.target.value })
                    }
                    dir="rtl"
                    rows={2}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Translation (EN)</label>
                  <Textarea
                    value={generateForm.translationEn}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, translationEn: e.target.value })
                    }
                    rows={2}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Publish Date</label>
                  <Input
                    type="date"
                    value={generateForm.publishDate}
                    onChange={(e) =>
                      setGenerateForm({ ...generateForm, publishDate: e.target.value })
                    }
                  />
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={generating}>
                    {generating
                      ? isRtl
                        ? "جاري الإنشاء..."
                        : "Generating..."
                      : isRtl
                        ? "إرسال للمراجعة"
                        : "Submit for Review"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {editingSection && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <Card className="w-full max-w-lg">
              <CardHeader>
                <CardTitle>{isRtl ? "تعديل القسم" : "Edit Section"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={editingSection.contentEn}
                  onChange={(e) =>
                    setEditingSection({ ...editingSection, contentEn: e.target.value })
                  }
                  rows={8}
                />
                <div className="flex gap-2">
                  <Button onClick={handleSaveEdit}>{isRtl ? "حفظ" : "Save"}</Button>
                  <Button variant="outline" onClick={() => setEditingSection(null)}>
                    {isRtl ? "إلغاء" : "Cancel"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
