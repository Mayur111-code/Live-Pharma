import {
  homeHero, homeIntroduction, homeExpertise, homeUniverse, homeCapabilities, homeQuality, homeGlobal, homeFinalCta,
  HOME_SECTIONS_DEFAULT, SITE_DEFAULT, CONTACT_DEFAULT, SOCIAL_DEFAULT, SEO_DEFAULT, HEADER_DEFAULT, FOOTER_DEFAULT, MAINTENANCE_DEFAULT,
} from "./defaults-home";
import {
  aboutContent, servicesContent, industriesContent, qualityPageContent, globalPageContent,
  resourcesPageContent, contactPageContent, quotePageContent, productsPageContent,
} from "./defaults-pages";

/** Every editable content key → its factory default (fresh object each call). */
export const CONTENT_DEFAULTS: Record<string, () => unknown> = {
  homeHero: () => homeHero,
  homeIntroduction: () => homeIntroduction,
  homeExpertise: () => homeExpertise,
  homeUniverse: () => homeUniverse,
  homeCapabilities: () => homeCapabilities,
  homeQuality: () => homeQuality,
  homeGlobal: () => homeGlobal,
  homeFinalCta: () => homeFinalCta,
  homeSections: () => HOME_SECTIONS_DEFAULT,
  aboutContent: () => aboutContent,
  servicesContent: () => servicesContent,
  industriesContent: () => industriesContent,
  qualityPageContent: () => qualityPageContent,
  globalPageContent: () => globalPageContent,
  resourcesPageContent: () => resourcesPageContent,
  contactPageContent: () => contactPageContent,
  quotePageContent: () => quotePageContent,
  productsPageContent: () => productsPageContent,
};

export const SETTINGS_DEFAULTS: Record<string, () => unknown> = {
  site: () => SITE_DEFAULT,
  contact: () => CONTACT_DEFAULT,
  social: () => SOCIAL_DEFAULT,
  seo: () => SEO_DEFAULT,
  header: () => HEADER_DEFAULT,
  footer: () => FOOTER_DEFAULT,
  maintenance: () => MAINTENANCE_DEFAULT,
};

export const CONTENT_META: Record<string, { label: string; page: string; path: string; group: string }> = {
  homeHero: { label: "Hero", page: "Home", path: "/", group: "Homepage" },
  homeIntroduction: { label: "Introduction", page: "Home", path: "/", group: "Homepage" },
  homeExpertise: { label: "Expertise", page: "Home", path: "/", group: "Homepage" },
  homeUniverse: { label: "Product Universe", page: "Home", path: "/", group: "Homepage" },
  homeCapabilities: { label: "Capabilities", page: "Home", path: "/", group: "Homepage" },
  homeQuality: { label: "Quality", page: "Home", path: "/", group: "Homepage" },
  homeGlobal: { label: "Global Presence", page: "Home", path: "/", group: "Homepage" },
  homeFinalCta: { label: "Final CTA", page: "Home", path: "/", group: "Homepage" },
  aboutContent: { label: "About page", page: "About", path: "/about", group: "Inner pages" },
  servicesContent: { label: "Services page", page: "Services", path: "/services", group: "Inner pages" },
  industriesContent: { label: "Industries page", page: "Industries", path: "/industries", group: "Inner pages" },
  qualityPageContent: { label: "Quality & Compliance page", page: "Quality & Compliance", path: "/quality-compliance", group: "Inner pages" },
  globalPageContent: { label: "Global Presence page", page: "Global Presence", path: "/global-presence", group: "Inner pages" },
  resourcesPageContent: { label: "Resources page", page: "Resources", path: "/resources", group: "Inner pages" },
  contactPageContent: { label: "Contact page", page: "Contact", path: "/contact", group: "Inner pages" },
  quotePageContent: { label: "Request a Quote page", page: "Request a Quote", path: "/request-a-quote", group: "Inner pages" },
  productsPageContent: { label: "Products page", page: "Products", path: "/products", group: "Inner pages" },
};

export const SETTINGS_META: Record<string, { label: string; hint: string }> = {
  site: { label: "Company information", hint: "Name, tagline, description, developer credit, site URL" },
  contact: { label: "Contact details", hint: "Email, phone, address shown on the site and in the footer" },
  social: { label: "Social links", hint: "LinkedIn and other profiles — leave blank to hide" },
  seo: { label: "Default SEO", hint: "Default title template, description, OG image, indexing switch" },
  header: { label: "Header", hint: "Top bar notes, CTA label and destination" },
  footer: { label: "Footer", hint: "Footer statement, newsletter note, legal line" },
  maintenance: { label: "Maintenance mode", hint: "Temporarily show a maintenance notice on the public site" },
};
