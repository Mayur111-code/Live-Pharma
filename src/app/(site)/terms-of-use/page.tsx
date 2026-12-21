import type { Metadata } from "next";
import { pageMeta } from "@/lib/cms/public";
import LegalPage from "@/components/shared/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/terms-of-use", { title: "Terms of Use", description: "The terms that govern use of the LIVE PHARMA website and its content." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/terms-of-use" },
    openGraph: m.openGraph,
    robots: m.robots || { index: false },
  };
}

export default async function TermsPage() {
  return (
    <LegalPage
      index="09"
      label="Terms of Use"
      title="Clear terms,"
      italic="plainly stated."
      updated="December 2026"
      sections={[
        {
          heading: "About this website",
          body: [
            "This website is operated by LIVE PHARMA. By using it you accept these terms. If you do not agree with them, please do not use the website.",
          ],
        },
        {
          heading: "Product information is indicative",
          body: [
            "The product library on this website lists molecules and materials that LIVE PHARMA trades or can source. Listing is not an offer, a representation of stock, or a guarantee of availability. Availability, specification and documentation are confirmed per enquiry.",
            "Nothing on this website is medical advice, and nothing is intended to promote any medicine to the public or to patients.",
          ],
        },
        {
          heading: "No fabricated claims",
          body: [
            "We publish certifications, approvals and regulatory credentials only after documentary verification. Any quality or compliance documents relating to specific supply partners are shared, where available, as part of the enquiry process.",
          ],
        },
        {
          heading: "Intellectual property",
          body: [
            "The LIVE PHARMA name, visual identity, website design and copy are protected. Photographic imagery is used under licence for illustrative purposes and does not depict LIVE PHARMA's own facilities unless expressly stated.",
            "You may view and print content for internal business purposes; any other reproduction requires written permission.",
          ],
        },
        {
          heading: "Limitation of liability",
          body: [
            "The website is provided on an 'as is' basis. While we take care to keep content accurate and current, we make no warranty as to its completeness, and to the fullest extent permitted by law we accept no liability for decisions made on the basis of website content alone.",
          ],
        },
        {
          heading: "Governing law",
          body: [
            "These terms are governed by the laws of India, and the courts at the location of LIVE PHARMA's registered office have exclusive jurisdiction over any dispute arising from use of this website.",
          ],
        },
      ]}
    />
  );
}
