/* ------------------------------------------------------------------ */
/*  CMS defaults — inner page copy and collections                     */
/*  Mirrors the hand-built pages 1:1; all editable from the admin.     */
/* ------------------------------------------------------------------ */

import { IMG } from "./defaults-home";

export const aboutContent = {
  hero: {
    index: "01",
    label: "About LIVE PHARMA",
    title: "The company",
    italic: "behind the connections.",
    lead: "A pharmaceutical trading and distribution organisation built on one conviction: the space between a requirement and its fulfilment deserves the same rigour as the science it serves.",
    image: { src: "/images/lab-corridor.jpg", alt: "Long, bright laboratory corridor lined with analytical benches" },
  },
  who: {
    metaLabel: "Who we are",
    headline: ["We connect the science", "*to the supply chain.*"],
    lead: "LIVE PHARMA operates at the join between pharmaceutical manufacturing and the companies that bring medicines to market.",
    paragraphs: [
      "Our portfolio spans four categories — active pharmaceutical ingredients, intermediates, excipients and finished formulations — sourced from qualified manufacturers and authorised suppliers, and moved with documentation that keeps every consignment accountable.",
      "We are deliberately precise about what we claim. We do not publish statistics we cannot verify or certifications we do not hold. What we offer is transparent: careful sourcing, honest timelines and a paper trail you can defend.",
    ],
    image: { src: "/images/scientist-micro.jpg", alt: "Quality analyst in cleanroom attire at a laboratory microscope" },
    imageCaption: "Quality analysis",
    cardEyebrow: "Home base",
    cardLine: "India, serving buyers worldwide.",
  },
  values: {
    metaLabel: "Principles",
    titleLine1: "Three things we",
    titleLine2: "refuse to compromise.",
    items: [
      { index: "01", title: "Precision over volume", body: "We would rather get one requirement exactly right than push a catalogue. Every enquiry is read against its specification before a source is proposed." },
      { index: "02", title: "Truth in documentation", body: "Claims travel on paper. We publish only what can be verified and share documents openly, because your audit trail is your reputation." },
      { index: "03", title: "Connection as craft", body: "Linking a need to the right source is skilled work. It is the product we offer, and we treat it accordingly." },
    ],
  },
  process: {
    metaLabel: "How we work",
    title: "Four movements, every time.",
    body: "The process is deliberately simple — because a trading partner who improvises is a risk, not a resource.",
    image: { src: "/images/balances.jpg", alt: "Precision balances and analytical instruments on a lab bench" },
    milestones: [
      { step: "I", title: "Listen", body: "Understand the requirement, the market and the constraint that matters most." },
      { step: "II", title: "Verify", body: "Review sources, documents and feasibility before any commitment is made." },
      { step: "III", title: "Connect", body: "Match buyer and source with terms that both sides can stand behind." },
      { step: "IV", title: "Deliver", body: "Follow the consignment to its destination with records in order." },
    ],
  },
  cta: {
    eyebrow: "Work with us",
    title: "A partner for the *next* requirement.",
    body: "Whether it is a single trial lot or a standing supply plan, the conversation starts the same way — with your specification.",
  },
};

export const servicesContent = {
  hero: {
    index: "02",
    label: "Our Capabilities",
    title: "Four crafts,",
    italic: "one chain of custody.",
    lead: "From the first specification to the consignment that arrives with its records — our services cover the full arc of a pharmaceutical requirement.",
    image: IMG.warehouseAisle,
  },
  intro: {
    headline: ["Built around the", "*enquiry*, not the catalogue."],
    body: "Every capability below exists to answer one question well: what does this specific requirement need in order to be fulfilled with confidence?",
  },
  services: [
    {
      id: "global-sourcing",
      index: "01",
      title: "Global Sourcing",
      lead: "We find the source that fits the specification.",
      body: "Sourcing starts with your requirement — pharmacopoeia, impurity profile, dosage context, pack and timeline. From there we review candidate manufacturers and authorised suppliers, shortlist against your criteria and share our assessment with you.",
      deliverables: ["Source shortlist with rationale", "Specification comparison", "Availability & lead-time indication"],
      image: IMG.glasswareDark,
      visible: true,
    },
    {
      id: "supply-distribution",
      index: "02",
      title: "Supply & Distribution",
      lead: "Coordinated movement from source to your site.",
      body: "We plan dispatch around your production calendar and the handling profile of the material. Packaging, labelling and transit documentation are agreed upfront; progress is visible throughout.",
      deliverables: ["Dispatch planning", "Handler-friendly packaging", "Milestone updates & proof of delivery"],
      image: IMG.warehouseAisle,
      visible: true,
    },
    {
      id: "bulk-enquiries",
      index: "03",
      title: "Bulk Enquiries",
      lead: "Structured responses to volume requirements.",
      body: "For large or repeat requirements we run a structured intake: quantities, delivery cadence, category mix and documentation. Proposals are prepared accordingly so you can compare like for like.",
      deliverables: ["Requirement review call", "Volume-mapped proposal", "Supply schedule coordination"],
      image: IMG.scientistPipette,
      visible: true,
    },
    {
      id: "documentation-support",
      index: "04",
      title: "Documentation Support",
      lead: "Documents prepared with the same care as the goods.",
      body: "Certificates of analysis, safety data sheets and supporting quality documents are collected and verified as part of the supply workflow, linked to the batch, and shared at the stage your process needs them.",
      deliverables: ["COA & MSDS compilation", "Batch-linked records", "Document sharing at enquiry stage"],
      image: IMG.tubesBlue,
      visible: true,
    },
  ],
  cta: {
    eyebrow: "Ready when you are",
    title: "One enquiry is all it takes *to begin.*",
    body: "Tell us the product, the quantity and the destination. We will map the path and the paperwork.",
  },
};

export const industriesContent = {
  hero: {
    index: "03",
    label: "Industries We Serve",
    title: "Six contexts.",
    italic: "One standard of care.",
    lead: "Different customers, different constraints — the same insistence that what was promised is what arrives.",
    image: { src: "/images/lab-team.jpg", alt: "Technicians working across a modern analytical laboratory" },
  },
  note: "Listed alphabetically by context, not by size — a first-time importer gets the same seriousness as a national distributor.",
  items: [
    { slug: "generic-formulators", index: "01", name: "Generic Formulators", line: "Steady inputs for products that cannot stop.", body: "Formulation companies depend on consistent APIs, intermediates and excipients batch after batch. We support specification-led sourcing so your dossier and your line stay aligned.", image: { src: "/images/production-line.jpg", alt: "Gloved operator guiding a blister pack along an illuminated production line" }, visible: true },
    { slug: "contract-manufacturers", index: "02", name: "Contract Manufacturers", line: "Inputs as reliable as your own process.", body: "CROs and CDMOs need materials that arrive on time and to spec, with documents ready for audits. Enquiries are handled with a view to your quality system requirements.", image: { src: "/images/steel-reactor.jpg", alt: "Stainless-steel reactor vessels and pipework inside an API plant" }, visible: true },
    { slug: "branded-marketers", index: "03", name: "Branded & Export Marketers", line: "Your label, backed by a traceable chain.", body: "Marketers and exporters need finished formulations and documentation aligned to target markets. We connect you with partner-manufactured products and the paperwork that travels with them.", image: { src: "/images/packaging-line.jpg", alt: "Cleanroom operators handling blister-packed tablets on a packaging line" }, visible: true },
    { slug: "distributors", index: "04", name: "Distributors & Traders", line: "A source that behaves like a partner.", body: "Wholesalers and regional distributors rely on responsive sourcing across categories. We act as the upstream link — clear on availability, honest on timelines.", image: IMG.warehouseAisle, visible: true },
    { slug: "research-biotech", index: "05", name: "Research & Biotechnology", line: "Small lots, serious specifications.", body: "R&D houses need development-scale quantities with full documentation. We route these enquiries carefully so the right grade reaches the bench.", image: { src: "/images/scientist-micro.jpg", alt: "Quality analyst in cleanroom attire at a laboratory microscope" }, visible: true },
    { slug: "nutraceuticals", index: "06", name: "Nutraceuticals & OTC", line: "Vitamins, minerals and functional inputs.", body: "Supplement and OTC brands draw on vitamins, minerals and functional excipients from our portfolio — sourced pharma-grade and documented accordingly.", image: { src: "/images/capsule-powder.jpg", alt: "Opened capsule spilling fine powder across a dark surface" }, visible: true },
  ],
  crossMeta: { label: "Where to next", title: "The portfolio serves every one of them." },
};

export const qualityPageContent = {
  hero: {
    index: "04",
    label: "Quality & Compliance",
    title: "Trust is built on",
    italic: "documents, not claims.",
    lead: "In pharmaceutical trade, quality is a paper trail before it is a product. This page describes how LIVE PHARMA holds that line — and what we will not say about ourselves.",
    image: IMG.microscopeWide,
  },
  pillarsHead: ["Four pillars hold", "*the line.*"],
  pillars: [
    { index: "01", title: "Qualified sources", body: "We work with manufacturers and authorised suppliers whose documentation supports your regulatory requirements. Source suitability is reviewed against your specification before supply." },
    { index: "02", title: "Grade & pharmacopoeia mapping", body: "Materials are offered against recognised pharmacopoeial standards — IP, BP, USP and equivalents — with corresponding certification and safety documents where available." },
    { index: "03", title: "Documented handling", body: "Every consignment travels with documentation: certificates of analysis linked to batch, safety data sheets, and packing details. Records are shared proactively as part of the supply process." },
    { index: "04", title: "Chain transparency", body: "You know the source, the route and the documents behind every order. When something needs attention, you hear it from us first." },
  ],
  image: { src: "/images/vial-tray.jpg", alt: "Gloved hands checking a tray of filled glass vials" },
  imageCaption: "Vial inspection",
  disclosureTitle: "A note on claims",
  disclosure:
    "Certificates, registrations and approvals are published only after documentary verification. LIVE PHARMA does not claim certifications on behalf of its supply partners. Specific regulatory or quality documents relevant to your requirement are shared on request as part of the enquiry process.",
  process: {
    metaLabel: "From enquiry to delivery",
    titleBefore: "A consignment is the",
    emphasis: "last",
    titleAfter: "visible step.",
    steps: [
      { step: "I", title: "Requirement", body: "Specification, grade, quantity and target market are captured." },
      { step: "II", title: "Source review", body: "Candidate sources are matched against the requirement and documents verified." },
      { step: "III", title: "Proposal", body: "A written offer is issued with documentation scope and commercial terms." },
      { step: "IV", title: "Dispatch & records", body: "The consignment moves with a document pack and stays traceable." },
    ],
    ctaLabel: "Put it to the test",
    note: "Share your documentation requirements at enquiry stage — we will confirm exactly what the source can provide.",
  },
  cta: {
    eyebrow: "Documentation-led",
    title: "Ask us for the *paperwork* first.",
    body: "A serious partner is comfortable being judged by its documents. Start the conversation with what your market requires.",
  },
  /** Approved certificates / regulatory documents — empty until the client supplies real ones. */
  documents: [] as { title: string; body?: string; fileUrl?: string; visible: boolean }[],
};

export const globalPageContent = {
  hero: {
    index: "05",
    label: "Global Connectivity",
    title: "Based in India.",
    italic: "Reaching where you operate.",
    lead: "We publish only what is verified. LIVE PHARMA's home base is India; international buyer markets are confirmed per enquiry according to product, documentation and logistics.",
    image: IMG.portDusk,
  },
  introMeta: { label: "Verified presence", title: "A short list, honestly kept." },
  introBody:
    "Many traders publish a world of pin-drops and numbers. We prefer a shorter, truer statement: where we operate from, and the basis on which we can serve you.",
  image: { src: "/images/port-night.jpg", alt: "Illuminated port skyline reflected on water at night" },
  imageCaption: "Maritime logistics · Documentation travels with the goods",
  rows: [
    { eyebrow: "Home base", title: "India", body: "Home base of operations. Correspondence and coordination originate from India; exact office address to be confirmed." },
    { eyebrow: "Serving", title: "International buyers", body: "LIVE PHARMA is structured to serve pharmaceutical buyers in India and international markets. Specific destination markets are confirmed per enquiry according to product category, documentation and logistics feasibility." },
    { eyebrow: "Markets", title: "Published when verified", body: "As operationally verified locations are established, they will be listed here with their scope. Until then, destination feasibility is answered honestly, enquiry by enquiry." },
  ],
  cta: {
    eyebrow: "Cross-border, clearly",
    title: "Tell us the destination. *We will tell you the path.*",
    body: "Documentation and logistics feasibility differ by market — a short enquiry gets you a straight answer.",
  },
  /** Approved markets — empty until verified locations exist. */
  markets: [] as { country: string; note?: string; lat?: number; lng?: number; visible: boolean }[],
};

export const resourcesPageContent = {
  hero: {
    index: "07",
    label: "Resources",
    title: "Notes for the",
    italic: "discerning buyer.",
    lead: "Short, practical guides written from the desk — the details that make an enquiry faster, a quotation clearer and a decision safer.",
    image: IMG.glasswareDark,
  },
  cta: {
    eyebrow: "Beyond the reading",
    title: "Have a question the guides *don't answer?*",
    body: "The enquiry desk exists for exactly that. Ask in your own words.",
  },
};

export const contactPageContent = {
  hero: {
    index: "06",
    label: "Contact",
    title: "Talk to the",
    italic: "enquiry desk.",
    lead: "A question, a partnership idea or a requirement that doesn't fit a form — all arrive at the same desk, and every genuine message gets a reply.",
    image: { src: "/images/lab-corridor.jpg", alt: "Long, bright laboratory corridor lined with analytical benches" },
  },
  formEyebrow: "Write to us",
  formTitle: "Send a message — *we read every one.*",
};

export const quotePageContent = {
  hero: {
    index: "07",
    label: "Request a Quote",
    titleBefore: "Start with a",
    emphasis: "specification.",
    lead: "The form below captures everything a sourcing desk needs to respond properly. It takes about two minutes — and it is time well spent.",
    backgroundImage: { src: "/images/vials-row.jpg", alt: "Row of clear glass vials casting long shadows on a lilac surface" },
  },
  steps: [
    { t: "You send the specification", d: "Product, grade or pharmacopoeia, quantity and destination — through the form." },
    { t: "We review and verify sources", d: "Candidate sources are checked against your requirement and documents." },
    { t: "You receive a considered proposal", d: "Commercial terms with the documentation scope stated plainly." },
  ],
};

export const productsPageContent = {
  hero: {
    index: "03",
    label: "The Product Universe",
    title: "Four categories.",
    italic: "250+ molecules to begin with.",
    lead: "A working library of the molecules and materials we trade — searchable, filterable, and always confirmed per enquiry against qualified sources.",
    image: { src: "/images/steel-reactor.jpg", alt: "Stainless-steel reactor vessels and pipework inside an API plant" },
  },
  libraryTitle: "Find a molecule. Or rule it in.",
  libraryNote: "across four categories. The list is a selection — if it is not here, ask anyway.",
  cta: {
    eyebrow: "Not listed?",
    title: "The library is a beginning, *not a boundary.*",
    body: "Send the requirement even if the molecule does not appear above — sourcing is exactly what we do.",
  },
};

export const resourcesSeed = [
  {
    slug: "sourcing-apis-india",
    category: "Buyer's Guide",
    title: "Sourcing APIs from India: what to settle before you request a quote",
    excerpt: "Pharmacopoeia, impurity profile, pack size, documentation — the five decisions that make an API enquiry fast and accurate.",
    readTime: "6 min read",
    date: "2026-11-18",
    cover: { src: "/images/steel-reactor.jpg", alt: "Stainless-steel reactor vessels and pipework inside an API plant" },
    intro:
      "An API enquiry that arrives with a clear specification travels faster through any supply chain. Before you write to a supplier, settle the details that determine whether the right material can be offered at the right price.",
    sections: [
      { heading: "Start with the pharmacopoeia", body: "IP, BP, USP or a custom in-house specification — each carries its own tests and limits. Naming the standard up front lets the supplier confirm grade availability without guesswork, and it anchors the comparison of quotations on the same basis." },
      { heading: "Describe the impurity profile you can accept", body: "Regulated dossiers often demand tighter limits than the general monograph. State known related substances, residual solvents and particle-size expectations where they matter. A specification that anticipates your dossier saves a second round of sampling." },
      { heading: "Be precise on quantity and pack", body: "Development lots, pilot scale and commercial quantities are priced and sourced differently. Mention pack size, labelling expectations and whether sample retention is needed — small details decide whether a source can respond in days or weeks." },
      { heading: "Ask for the document set early", body: "Certificate of analysis, safety data sheet, manufacturing route summary and stability data (where available) should be on the table before terms are discussed. If documents cannot be produced, the price advantage is illusory." },
      { heading: "State the target market", body: "The destination country often determines the documentation and regulatory pathway required. A supplier who knows the market can flag issues — pack, labelling, registration references — before they become delays." },
    ],
    takeaway: "A complete enquiry — standard, impurity expectations, quantity, pack and destination — is the single biggest time-saver in API sourcing.",
  },
  {
    slug: "excipient-grade-selection",
    category: "Technical Note",
    title: "Excipient grades are not interchangeable — a practical selection primer",
    excerpt: "Why the same excipient name can behave differently across grades, and how to write a grade-specific requirement.",
    readTime: "5 min read",
    date: "2026-10-02",
    cover: { src: "/images/capsule-powder.jpg", alt: "Opened capsule spilling fine powder across a dark surface" },
    intro:
      "Two suppliers may quote 'microcrystalline cellulose' at very different prices because they are not quoting the same product. Grade designation is the difference between a smooth tableting run and a batch investigation.",
    sections: [
      { heading: "Grade defines behaviour", body: "Particle size, moisture, flow and compactibility change with grade. MCC PH 102 flows better for direct compression; PH 101 suits wet granulation. Specify the grade code, not just the chemical name." },
      { heading: "Match grade to process", body: "Direct compression, wet granulation, roller compaction and coating each favour different excipient characteristics. Tell the supplier the process and the dosage form — the grade recommendation follows from there." },
      { heading: "Check pharmacopoeial compliance", body: "Pharma grades conform to IP, BP, USP-NF or Ph. Eur. monographs. Food or technical grades of the same chemical are not substitutes for regulated products; confirm the monograph and certification." },
      { heading: "Ask about batch consistency", body: "For excipients, batch-to-batch consistency is a quality attribute in itself. Ask how the supplier controls particle size distribution and moisture across lots." },
    ],
    takeaway: "Write the requirement as: chemical name + grade code + pharmacopoeia + process context. That one line removes most ambiguity.",
  },
  {
    slug: "reading-a-certificate-of-analysis",
    category: "Compliance Basics",
    title: "How to read a Certificate of Analysis without a chemistry degree",
    excerpt: "Batch number, monograph, test results, specification limits, signatory — the anatomy of a COA and what to question.",
    readTime: "4 min read",
    date: "2026-08-21",
    cover: { src: "/images/tubes-blue.jpg", alt: "Rack of analytical sample tubes on a blue-lit instrument" },
    intro:
      "A COA is a legal-quality document: it states what was tested, against which limit, with what result and who approved it. Reading one properly is a core skill for buyers, storekeepers and QA alike.",
    sections: [
      { heading: "Identify the batch", body: "The batch or lot number on the certificate must match the labels on every container. If it does not, stop — the document does not cover those goods." },
      { heading: "Confirm the monograph", body: "Look for the pharmacopoeia named (IP, BP, USP/NF, Ph. Eur.) and the edition. An unqualified 'as per COA' or missing monograph is a red flag." },
      { heading: "Compare result to limit", body: "Each parameter carries a specification limit and a measured result. Read the units, the test method where stated, and whether results sit well inside limits or at the edge." },
      { heading: "Look for the signatory", body: "A COA should be traceable to a named approver or quality unit. Undated certificates or ones without signatory details deserve follow-up questions." },
    ],
    takeaway: "A COA you can read confidently is a supplier's best introduction. Ask for a sample certificate at enquiry stage — every serious source will share one.",
  },
  {
    slug: "importing-paracetamol-api-checklist",
    category: "Checklist",
    title: "Importing paracetamol API: a pre-order checklist",
    excerpt: "Standard, limits, documents, pack and destination — the practical points to confirm before placing a first order.",
    readTime: "4 min read",
    date: "2026-06-30",
    cover: { src: "/images/microscope.jpg", alt: "Detail of an inspection microscope with a gloved operator at the lens" },
    intro:
      "Paracetamol is one of the most traded APIs in the world, and one of the easiest to get casually wrong. A short checklist keeps the first order clean.",
    sections: [
      { heading: "Standard and limits", body: "Confirm IP, BP or USP and check the related-substances and 4-aminophenol limits your market enforces. For regulated destinations, ask whether tighter internal limits are held." },
      { heading: "Documents", body: "COA, MSDS, and — for many markets — an open part of the drug master file or equivalent quality summary. Confirm what your registration requires and request it early." },
      { heading: "Quantity and pack", body: "Paracetamol is offered in fibre drums with double LDPE liners typically; confirm net weight per drum, pallet configuration and container loading." },
      { heading: "Destination specifics", body: "Label language, storage statement and any port-of-entry testing requirements vary. State the destination and incoterms so the commercial offer is truly landed, not just priced." },
    ],
    takeaway: "One page of confirmed answers — standard, limits, documents, pack, destination — turns a first paracetamol enquiry into a straight line.",
  },
];
