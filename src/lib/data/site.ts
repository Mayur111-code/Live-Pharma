import type { MegaMenuColumn } from "@/lib/types";

/**
 * LIVE PHARMA — central company configuration.
 *
 * NOTE ON VERIFIED INFORMATION
 * ----------------------------
 * Only details supplied for this project are published. Fields marked
 * `PLACEHOLDER` must be replaced by the client before launch — they are
 * intentionally neutral and are surfaced as such in the interface.
 */

export const site = {
  name: "LIVE PHARMA",
  shortName: "Live Pharma",
  legalName: "LIVE PHARMA", // PLACEHOLDER: registered entity name
  developer: {
    name: "SSS GROW TECH",
    line: "Developed by SSS GROW TECH",
  },
  /** PLACEHOLDER: canonical production domain */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.livepharma.in",
  tagline: "Advancing Pharmaceutical Connections.",
  description:
    "LIVE PHARMA is a verified pharmaceutical trading and distribution organisation connecting global buyers with qualified sources for APIs, intermediates, excipients and finished formulations.",
  /** PLACEHOLDER contact details — replace with official NAP before launch */
  contact: {
    email: "hello@livepharma.in",
    salesEmail: "sales@livepharma.in",
    phoneDisplay: "+91 00000 00000",
    phoneHref: "tel:+910000000000",
    whatsappDisplay: "+91 00000 00000",
    hours: "Monday – Saturday · 09:30 – 18:30 IST",
    addressLines: ["Registered office address to be confirmed", "Maharashtra, India"],
    city: "Maharashtra",
    country: "India",
    placeholder: true,
  },
  social: {
    // PLACEHOLDER: add official company profiles before launch
    linkedin: "",
  },
} as const;

export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Products", href: "/products", mega: "products" as const },
  { label: "Industries", href: "/industries" },
  { label: "Services", href: "/services" },
  { label: "Quality", href: "/quality-compliance" },
  { label: "Global Presence", href: "/global-presence" },
  { label: "Resources", href: "/resources" },
] as const;

export const productMegaMenu: MegaMenuColumn[] = [
  {
    heading: "Product Universe",
    items: [
      { label: "Active Pharmaceutical Ingredients", href: "/products/apis", note: "APIs" },
      { label: "Intermediates", href: "/products/intermediates", note: "Key starting materials & synthesis chains" },
      { label: "Excipients", href: "/products/excipients", note: "Functional pharma-grade inputs" },
      { label: "Finished Formulations", href: "/products/finished-formulations", note: "Partner-manufactured dosage forms" },
    ],
  },
  {
    heading: "Discover",
    items: [
      { label: "All Products", href: "/products", note: "Search the full portfolio" },
      { label: "Our Capabilities", href: "/services", note: "Sourcing to documentation" },
      { label: "Quality & Compliance", href: "/quality-compliance", note: "How we hold the line" },
      { label: "Resources", href: "/resources", note: "Guides for buyers" },
    ],
  },
];

export const footerNav = [
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Industries", href: "/industries" },
      { label: "Services", href: "/services" },
      { label: "Quality & Compliance", href: "/quality-compliance" },
      { label: "Global Presence", href: "/global-presence" },
    ],
  },
  {
    heading: "Products",
    links: [
      { label: "APIs", href: "/products/apis" },
      { label: "Intermediates", href: "/products/intermediates" },
      { label: "Excipients", href: "/products/excipients" },
      { label: "Finished Formulations", href: "/products/finished-formulations" },
      { label: "All Products", href: "/products" },
    ],
  },
  {
    heading: "Engage",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Request a Quote", href: "/request-a-quote" },
      { label: "Resources", href: "/resources" },
    ],
  },
];

export const legalNav = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms-of-use" },
];
