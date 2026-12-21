/* ------------------------------------------------------------------ */
/*  CMS defaults — homepage & global settings                          */
/*  These values reproduce the original hand-built site exactly;       */
/*  every one of them is editable from the admin panel afterwards.     */
/* ------------------------------------------------------------------ */

export const IMG = {
  heroCleanroom: { src: "/images/hero-cleanroom.jpg", alt: "Operators in full cleanroom gear working inside a sterile isolator suite" },
  tubesBlue: { src: "/images/tubes-blue.jpg", alt: "Rack of analytical sample tubes on a blue-lit instrument" },
  glasswareDark: { src: "/images/glassware-dark.jpg", alt: "Glassware silhouetted against a dramatic dark background" },
  warehouseAisle: { src: "/images/warehouse-aisle.jpg", alt: "Wide warehouse aisle between racks of wrapped pallets" },
  scientistPipette: { src: "/images/scientist-pipette.jpg", alt: "Analyst pipetting samples at a cleanroom bench" },
  microscopeWide: { src: "/images/microscope-wide.jpg", alt: "Gloved hand adjusting a microscope in a quality laboratory" },
  portNight: { src: "/images/port-night.jpg", alt: "Illuminated port skyline reflected on water at night" },
  portDusk: { src: "/images/port-dusk.jpg", alt: "Container terminal at dusk with gantry cranes and a laden ship" },
};

export const homeHero = {
  eyebrow: "Live Pharma — Pharmaceutical Trading & Distribution",
  topRightLine1: "Enquiries welcome",
  topRightLine2: "India · Global",
  verticalLabel: "Verified pharmaceutical connections",
  sealText: "LIVE PHARMA · ADVANCING CONNECTIONS ·",
  headline: [
    { text: "Advancing", italic: false },
    { text: "Pharmaceutical", italic: true },
    { text: "Connections.", italic: false },
  ],
  description:
    "A verified trading partner for APIs, intermediates, excipients and finished formulations — linking qualified sources with the teams that make medicines.",
  ctaPrimary: { label: "Explore the Universe", href: "/products" },
  ctaSecondary: { label: "Request a Quote", href: "/request-a-quote" },
};

export const homeIntroduction = {
  metaLabel: "Introduction",
  metaNote: "The company in brief",
  headline: [
    { text: "Precision is", italic: false },
    { text: "not a feature. *It is the*", italic: false, serif: true },
    { text: "starting point.", italic: false },
  ],
  lead:
    "LIVE PHARMA is a pharmaceutical trading and distribution company connecting global buyers with qualified sources for active ingredients, intermediates, excipients and finished formulations.",
  leadEmphasis: "active ingredients, intermediates, excipients and finished formulations",
  body:
    "We exist for the space between a requirement and its fulfilment — reading specifications carefully, verifying sources honestly and moving material with the paperwork in order.",
  linkLabel: "Read our story",
  linkHref: "/about",
  image: IMG.tubesBlue,
  card: {
    number: "04",
    label: "Product categories",
    body: "One connected supply chain across the molecule journey.",
  },
  ledger: [
    { k: "Portfolio", v: "04 categories · 250+ molecules listed" },
    { k: "Enquiry desk", v: "Specifications reviewed before sourcing" },
    { k: "Documentation", v: "COA · MSDS · supporting records" },
    { k: "Reach", v: "India and international buyers" },
  ],
};

export const homeExpertise = {
  metaLabel: "Pharmaceutical Expertise",
  headline: ["Between molecule", "*and medicine,*", "there is a discipline."],
  disciplines: [
    {
      index: "01",
      title: "We read the requirement",
      body: "Every engagement begins as a document — specification, pharmacopoeia, target market, quantity and pack. We read it the way your regulatory team would.",
    },
    {
      index: "02",
      title: "We qualify the source",
      body: "Candidate manufacturers are checked against the documents they can actually produce, not the claims they make. Only then does a source enter a proposal.",
    },
    {
      index: "03",
      title: "We move it with its records",
      body: "Packaging, paperwork and transit are planned together. The certificate of analysis and the consignment travel as one parcel.",
    },
  ],
  railLabel: "Cleanroom · Isolator suite",
  railRight: "Scroll to expand",
  image: IMG.heroCleanroom,
};

export const homeUniverse = {
  metaLabel: "Product Universe",
  kicker: "Four categories. One supply chain.",
  titleLine1: "The Product",
  titleLine2: "Universe",
  description:
    "Follow the molecule from its first building block to the finished dose. Each category is a different craft — sourced, verified and moved with its documents in order.",
  scrollHint: "Scroll to travel",
};

export const homeCapabilities = {
  metaLabel: "Our Capabilities",
  headline: ["Built around the", "*enquiry*, not the catalogue."],
  intro:
    "Four capabilities cover the full arc of a requirement — from the first specification to the consignment that arrives with its records.",
  items: [
    {
      index: "01",
      title: "Global Sourcing",
      summary: "Qualified sources, matched to your specification.",
      body: "We scan a network of manufacturers and authorised suppliers to shortlist sources that meet your pharmacopoeia, impurity profile and documentation needs. Selection is driven by your dossier — not by what happens to be available.",
      points: ["Specification-led shortlisting", "Multi-source qualification", "Route & dossier alignment"],
      image: IMG.glasswareDark,
      href: "/services#global-sourcing",
      linkLabel: "How we source",
    },
    {
      index: "02",
      title: "Supply & Distribution",
      summary: "From source to site, without surprises.",
      body: "Movement is planned around your production calendar, with careful attention to packaging, stability and transit conditions. You see status at every step — dispatch, documents, arrival.",
      points: ["Packaging & handling plans", "Transit documentation", "Milestone visibility"],
      image: IMG.warehouseAisle,
      href: "/services#supply-distribution",
      linkLabel: "Supply & distribution",
    },
    {
      index: "03",
      title: "Bulk Enquiries",
      summary: "Volume conversations, answered seriously.",
      body: "Large or repeat requirements get structured handling: requirement intake, source verification and a commercial proposal mapped to your schedule and category mix.",
      points: ["Requirement intake & review", "Volume-based proposals", "Repeat-order coordination"],
      image: IMG.scientistPipette,
      href: "/services#bulk-enquiries",
      linkLabel: "Bulk enquiries",
    },
    {
      index: "04",
      title: "Documentation Support",
      summary: "The paperwork is part of the product.",
      body: "COA, MSDS and other supporting documents are compiled and shared as part of the supply process, so your quality and regulatory teams are never chasing paperwork after the fact.",
      points: ["COA & MSDS packs", "Batch-linked documents", "Enquiry-stage document sharing"],
      image: IMG.tubesBlue,
      href: "/services#documentation-support",
      linkLabel: "Documentation support",
    },
  ],
};

export const homeQuality = {
  metaLabel: "Quality & Compliance",
  headline: ["Trust is built on", "*documents, not claims.*"],
  intro:
    "In pharmaceutical trade, quality is a paper trail before it is a product. Four pillars describe how LIVE PHARMA holds that line.",
  disclosureTitle: "A note on claims.",
  disclosure:
    "Certificates, registrations and approvals are published only after documentary verification. LIVE PHARMA does not claim certifications on behalf of its supply partners. Specific regulatory or quality documents relevant to your requirement are shared on request as part of the enquiry process.",
  pillars: [
    {
      index: "01",
      title: "Qualified sources",
      body: "We work with manufacturers and authorised suppliers whose documentation supports your regulatory requirements. Source suitability is reviewed against your specification before supply.",
    },
    {
      index: "02",
      title: "Grade & pharmacopoeia mapping",
      body: "Materials are offered against recognised pharmacopoeial standards — IP, BP, USP and equivalents — with corresponding certification and safety documents where available.",
    },
    {
      index: "03",
      title: "Documented handling",
      body: "Every consignment travels with documentation: certificates of analysis linked to batch, safety data sheets, and packing details. Records are shared proactively as part of the supply process.",
    },
    {
      index: "04",
      title: "Chain transparency",
      body: "You know the source, the route and the documents behind every order. When something needs attention, you hear it from us first.",
    },
  ],
  steps: [
    { step: "I", title: "Requirement", body: "Specification, grade, quantity and target market are captured." },
    { step: "II", title: "Source review", body: "Candidate sources are matched against the requirement and documents verified." },
    { step: "III", title: "Proposal", body: "A written offer is issued with documentation scope and commercial terms." },
    { step: "IV", title: "Dispatch & records", body: "The consignment moves with a document pack and stays traceable." },
  ],
  image: IMG.microscopeWide,
  imageBadge: "Inspection · Quality laboratory",
  imageCaption: "Every batch has a paper trail.",
};

export const homeGlobal = {
  metaLabel: "Global Connectivity",
  headline: ["Based in India.", "*Reaching* where you operate."],
  coverageNote:
    "LIVE PHARMA is structured to serve pharmaceutical buyers in India and international markets. Specific destination markets are confirmed per enquiry according to product category, documentation and logistics feasibility.",
  lanes: [
    { code: "IN", label: "India", note: "Home base — enquiry handling and coordination" },
    { code: "EX", label: "International", note: "Buyer markets confirmed per enquiry" },
  ],
  sideNote: "Specific destination markets are confirmed per enquiry. We publish a location only once it is operationally verified.",
  linkLabel: "Global presence",
  thumbNote: "Moving by sea and air,\n*documented at every step.*",
  imageBg: IMG.portNight,
  imageThumb: IMG.portDusk,
};

export const homeFinalCta = {
  eyebrow: "Start a conversation",
  headline: ["Let's Create Stronger", "*Pharmaceutical* Connections."],
  body: "Send the specification, the quantity and the destination. We will take it from there with a considered response — and the documentation to back it.",
  ctaPrimary: { label: "Request a Quote", href: "/request-a-quote" },
  ctaSecondary: { label: "Write to the desk", href: "mailto:sales@livepharma.in" },
  strip: ["Specifications reviewed", "Sources verified", "Documents in order"],
  imageBg: IMG.portDusk,
};

/** Homepage section registry — visibility + order, editable in admin. */
export const HOME_SECTIONS_DEFAULT = [
  { id: "hero", label: "Hero", visible: true },
  { id: "introduction", label: "Brand introduction", visible: true },
  { id: "expertise", label: "Pharmaceutical expertise", visible: true },
  { id: "universe", label: "Product universe", visible: true },
  { id: "capabilities", label: "Our capabilities", visible: true },
  { id: "quality", label: "Quality & compliance", visible: true },
  { id: "marquee", label: "Marquee band", visible: true },
  { id: "global", label: "Global connectivity", visible: true },
  { id: "finalCta", label: "Final CTA", visible: true },
];

export const SITE_DEFAULT = {
  name: "LIVE PHARMA",
  shortName: "Live Pharma",
  legalName: "LIVE PHARMA",
  developerName: "SSS GROW TECH",
  developerLine: "Developed by SSS GROW TECH",
  tagline: "Advancing Pharmaceutical Connections.",
  description:
    "LIVE PHARMA is a verified pharmaceutical trading and distribution organisation connecting global buyers with qualified sources for APIs, intermediates, excipients and finished formulations.",
};

export const CONTACT_DEFAULT = {
  email: "hello@livepharma.in",
  salesEmail: "sales@livepharma.in",
  supportEmail: "",
  phoneDisplay: "+91 00000 00000",
  phoneHref: "tel:+910000000000",
  whatsappDisplay: "+91 00000 00000",
  hours: "Monday – Saturday · 09:30 – 18:30 IST",
  addressLines: ["Registered office address to be confirmed", "Maharashtra, India"],
  city: "Maharashtra",
  country: "India",
  placeholder: true,
};

export const SOCIAL_DEFAULT = { linkedin: "", twitter: "", instagram: "", facebook: "" };

export const SEO_DEFAULT = {
  defaultTitle: "LIVE PHARMA — Advancing Pharmaceutical Connections",
  titleTemplate: "%s · LIVE PHARMA",
  defaultDescription:
    "LIVE PHARMA is a verified pharmaceutical trading and distribution organisation connecting global buyers with qualified sources for APIs, intermediates, excipients and finished formulations.",
  defaultOgImage: "/images/hero-cleanroom.jpg",
  keywords: [
    "Live Pharma",
    "pharmaceutical trading",
    "API supplier India",
    "pharmaceutical intermediates",
    "excipients supplier",
    "finished formulations",
    "pharma sourcing",
    "bulk pharmaceutical enquiry",
  ],
  index: true,
  follow: true,
  sitemapEnabled: true,
  gaId: "",
};

export const HEADER_DEFAULT = {
  ctaLabel: "Request a Quote",
  ctaHref: "/request-a-quote",
  ctaVisible: true,
};

export const FOOTER_DEFAULT = {
  tagline: "Advancing pharmaceutical connections.",
  copyrightNote: "",
};

export const MAINTENANCE_DEFAULT = {
  enabled: false,
  title: "We'll be back shortly.",
  body: "The LIVE PHARMA website is undergoing scheduled maintenance. For urgent enquiries, please write to the desk.",
};
