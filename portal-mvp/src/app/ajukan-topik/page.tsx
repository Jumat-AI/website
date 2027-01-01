import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { CallForSpeakerSection } from "@/components/CallForSpeakerSection";
import { Footer } from "@/components/Footer";

const title = "Ajukan Topik — Jumat.AI.ID";
const description =
  "Usulkan topik atau ajukan diri sebagai pemateri untuk sesi sharing mingguan komunitas Jumat.AI.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://jumat.ai.id/ajukan-topik",
    siteName: "Jumat.AI.ID",
    locale: "id_ID",
    type: "website",
  },
};

export default function AjukanTopikPage() {
  return (
    <div className="flex flex-col min-h-screen bg-black text-white">
      <Navbar />
      <main className="flex-1">
        <CallForSpeakerSection />
      </main>
      <Footer />
    </div>
  );
}
