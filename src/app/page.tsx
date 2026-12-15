import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { InvoiceUploadZone } from "@/components/InvoiceUploadZone";
import { Navbar } from "@/components/Navbar";
import { PricingSection } from "@/components/PricingSection";
import { WorkflowSection } from "@/components/WorkflowSection";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <InvoiceUploadZone />
        <WorkflowSection />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
