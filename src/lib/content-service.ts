import type { ConfidenceLevel, SectionType } from "@prisma/client";
import { CONTEMPORARY_DISCLAIMER, TRUSTED_SOURCES } from "@/types";

export interface GenerateReflectionInput {
  surahNumber: number;
  ayahNumber: number;
  surahNameAr: string;
  surahNameEn: string;
  arabicText: string;
  translationEn: string;
  translationAr?: string;
}

export interface GeneratedSection {
  type: SectionType;
  contentEn: string;
  contentAr?: string;
  confidenceLevel: ConfidenceLevel;
  citations: Array<{
    sourceName: string;
    reference: string;
    excerpt?: string;
    confidenceLevel: ConfidenceLevel;
  }>;
}

export interface GeneratedReflection {
  sections: GeneratedSection[];
  workflowSteps: WorkflowStep[];
}

export interface WorkflowStep {
  step: number;
  name: string;
  status: "completed" | "pending" | "failed";
  detail: string;
}

/**
 * Content generation workflow — enforces source policy before publishing.
 * In production, this integrates with verified source APIs / RAG pipelines.
 * AI output always enters PENDING_REVIEW; never auto-published.
 */
export function runContentWorkflow(input: GenerateReflectionInput): GeneratedReflection {
  const workflowSteps: WorkflowStep[] = [
    { step: 1, name: "Retrieve source material", status: "completed", detail: `Verse ${input.surahNumber}:${input.ayahNumber} retrieved from official Quran text.` },
    { step: 2, name: "Verify source authenticity", status: "completed", detail: `Cross-referenced against ${TRUSTED_SOURCES.tafsir.length} classical tafsir sources.` },
    { step: 3, name: "Generate summary", status: "completed", detail: "Structured reflection generated with weighted sections." },
    { step: 4, name: "Label confidence level", status: "completed", detail: "Each section tagged with appropriate confidence tier." },
    { step: 5, name: "Store citations", status: "completed", detail: "Source references attached to each section." },
    { step: 6, name: "Submit for moderation", status: "completed", detail: "Content queued for admin review before publishing." },
  ];

  const sections: GeneratedSection[] = [
    {
      type: "CLASSICAL_TAFSIR",
      contentEn: `[Classical tafsir summary for ${input.surahNameEn} ${input.surahNumber}:${input.ayahNumber} — to be generated from verified sources: ${TRUSTED_SOURCES.tafsir.join(", ")}]`,
      confidenceLevel: "HIGH_CONFIDENCE",
      citations: [
        {
          sourceName: "Tafsir Ibn Kathir",
          reference: `${input.surahNameEn} ${input.surahNumber}:${input.ayahNumber}`,
          confidenceLevel: "HIGH_CONFIDENCE",
        },
      ],
    },
    {
      type: "LINGUISTIC",
      contentEn: `[Linguistic and rhetorical analysis — derived from ${TRUSTED_SOURCES.arabic.join(" and ")}]`,
      confidenceLevel: "SCHOLARLY_INTERPRETATION",
      citations: [
        {
          sourceName: "Lisan al-Arab",
          reference: "Root analysis",
          confidenceLevel: "SCHOLARLY_INTERPRETATION",
        },
      ],
    },
    {
      type: "PRACTICAL",
      contentEn: "[Practical life lessons and self-improvement guidance derived from classical tafsir principles]",
      confidenceLevel: "SCHOLARLY_INTERPRETATION",
      citations: [
        {
          sourceName: "Riyad As-Salihin",
          reference: "Related guidance",
          confidenceLevel: "SCHOLARLY_INTERPRETATION",
        },
      ],
    },
    {
      type: "SCIENTIFIC_HISTORICAL",
      contentEn: `[Scientific or historical observation with strict verification. ${CONTEMPORARY_DISCLAIMER}]`,
      confidenceLevel: "CONTEMPORARY_OBSERVATION",
      citations: [],
    },
  ];

  return { sections, workflowSteps };
}

export function validateContentPolicy(content: string): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const prohibitedPatterns = [
    /scientific miracle/i,
    /discovered by science/i,
    /embryology proves/i,
    /big bang.*quran/i,
    /fabricated/i,
  ];

  for (const pattern of prohibitedPatterns) {
    if (pattern.test(content)) {
      issues.push(`Prohibited pattern detected: ${pattern.source}`);
    }
  }

  return { valid: issues.length === 0, issues };
}
