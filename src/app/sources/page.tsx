import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SourcesContent } from "@/components/sources/sources-content";
import { getAllSources } from "@/lib/queries";

export const metadata = {
  title: "Source Explorer",
  description: "Trusted and recognized Islamic sources used on Quran Daily Insights.",
};

export default async function SourcesPage() {
  let sources: Awaited<ReturnType<typeof getAllSources>> = [];

  try {
    sources = await getAllSources();
  } catch {
    sources = [];
  }

  return (
    <>
      <Header />
      <SourcesContent sources={sources} />
      <Footer />
    </>
  );
}
