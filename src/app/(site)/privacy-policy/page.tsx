import type { Metadata } from "next";
import LegalPage from "@/components/shared/LegalPage";
import { contactSettings, pageMeta } from "@/lib/cms/public";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/privacy-policy", { title: "Privacy Policy", description: "How LIVE PHARMA handles the information you share through this website." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/privacy-policy" },
    openGraph: m.openGraph,
    robots: m.robots || { index: false },
  };
}

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const site = { contact: await contactSettings() };
  return (
    <LegalPage
      index="08"
      label="Privacy Policy"
      title="Your information,"
      italic="handled with care."
      updated="December 2026"
      sections={[
        {
          heading: "What we collect",
          body: [
            "When you submit an enquiry, a quotation request or a message through this website, we receive the details you choose to share: your name, company, contact details and the content of your requirement.",
            "We do not use tracking advertising pixels on this website, and we do not buy or enrich personal data from third parties.",
          ],
        },
        {
          heading: "Why we collect it",
          body: [
            "Enquiry details are used for one purpose: responding to your request and managing the commercial conversation that follows. This is the lawful basis of our processing — taking steps at your request before entering a contract.",
          ],
        },
        {
          heading: "How it is stored",
          body: [
            "Enquiry records are stored on systems controlled by LIVE PHARMA and processed only by people who need access to respond to you.",
            "We retain enquiry records for as long as necessary to serve the business relationship and meet legal or accounting obligations.",
          ],
        },
        {
          heading: "What we never do",
          body: [
            "We do not sell, rent or trade your information. We share it only with service providers involved in operating our email or CRM systems, and only to the extent required to serve your enquiry.",
          ],
        },
        {
          heading: "Your rights",
          body: [
            "You may request access to, correction of, or deletion of the personal information you have shared with us, and you may withdraw consent to be contacted at any time.",
            `To exercise any of these rights, write to ${site.contact.email}. We will respond within a reasonable period.`,
          ],
        },
        {
          heading: "Cookies",
          body: [
            "This website uses only what is technically necessary to function. If analytics are added in the future, this policy will be updated before they are enabled.",
          ],
        },
      ]}
    />
  );
}
