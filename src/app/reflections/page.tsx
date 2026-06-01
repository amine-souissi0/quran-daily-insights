import type { Metadata } from "next";
import { ReflectionsList } from "@/components/reflection/reflections-list";
import { getPublishedReflections } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Daily Reflections",
  description: "Archive of published Quran reflections reviewed for scholarly accuracy.",
};

export default async function ReflectionsPage() {
  let reflections: Awaited<ReturnType<typeof getPublishedReflections>> = [];

  try {
    reflections = await getPublishedReflections(50);
  } catch {
    reflections = [];
  }

  return <ReflectionsList reflections={reflections} />;
}
