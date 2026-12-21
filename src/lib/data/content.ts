/* ------------------------------------------------------------------ */
/*  EDITORIAL CONTENT                                                  */
/*  Written for LIVE PHARMA from the supplied brief. Company facts     */
/*  deliberately avoid unverified statistics, certifications and       */
/*  achievement claims.                                                */
/* ------------------------------------------------------------------ */

export const images = {
  heroCleanroom: { src: "/images/hero-cleanroom.jpg", alt: "Operators in full cleanroom gear working inside a sterile isolator suite" },
  steelReactor: { src: "/images/steel-reactor.jpg", alt: "Stainless-steel reactor vessels and pipework inside an API plant" },
  productionLine: { src: "/images/production-line.jpg", alt: "Gloved operator guiding a blister pack along an illuminated production line" },
  micrograph: { src: "/images/micrograph.jpg", alt: "Fluorescence micrograph of cells in violet and blue hues" },
  tubesBlue: { src: "/images/tubes-blue.jpg", alt: "Rack of analytical sample tubes on a blue-lit instrument" },
  vialsRow: { src: "/images/vials-row.jpg", alt: "Row of clear glass vials casting long shadows on a lilac surface" },
  capsulePowder: { src: "/images/capsule-powder.jpg", alt: "Opened capsule spilling fine powder across a dark surface" },
  flaskBlue: { src: "/images/flask-blue.jpg", alt: "Volumetric flask and graduated cylinder with blue solution" },
  packagingLine: { src: "/images/packaging-line.jpg", alt: "Cleanroom operators handling blister-packed tablets on a packaging line" },
  warehouseDark: { src: "/images/warehouse-dark.jpg", alt: "Moody, dimly lit warehouse aisle lined with tall racking" },
  warehouseAisle: { src: "/images/warehouse-aisle.jpg", alt: "Wide warehouse aisle between racks of wrapped pallets" },
  warehouseRack: { src: "/images/warehouse-rack.jpg", alt: "High-bay warehouse racking stacked with pharmaceutical cartons" },
  microscope: { src: "/images/microscope.jpg", alt: "Detail of an inspection microscope with a gloved operator at the lens" },
  microscopeWide: { src: "/images/microscope-wide.jpg", alt: "Gloved hand adjusting a microscope in a quality laboratory" },
  scientistMicro: { src: "/images/scientist-micro.jpg", alt: "Quality analyst in cleanroom attire at a laboratory microscope" },
  scientistPipette: { src: "/images/scientist-pipette.jpg", alt: "Analyst pipetting samples at a cleanroom bench" },
  vialTray: { src: "/images/vial-tray.jpg", alt: "Gloved hands checking a tray of filled glass vials" },
  labTeam: { src: "/images/lab-team.jpg", alt: "Technicians working across a modern analytical laboratory" },
  labCorridor: { src: "/images/lab-corridor.jpg", alt: "Long, bright laboratory corridor lined with analytical benches" },
  portDusk: { src: "/images/port-dusk.jpg", alt: "Container terminal at dusk with gantry cranes and a laden ship" },
  portNight: { src: "/images/port-night.jpg", alt: "Illuminated port skyline reflected on water at night" },
  plantAerial: { src: "/images/plant-aerial.jpg", alt: "Aerial view of a chemical synthesis plant with process towers" },
  balances: { src: "/images/balances.jpg", alt: "Precision balances and analytical instruments on a lab bench" },
  glasswareDark: { src: "/images/glassware-dark.jpg", alt: "Glassware silhouetted against a dramatic dark background" },
} as const;

export type ImageKey = keyof typeof images;

/* ---------------------------------------------------------------- */
/*  Capabilities (Section 05)                                        */
/* ---------------------------------------------------------------- */

export const capabilities = [
  {
    index: "01",
    title: "Global Sourcing",
    summary: "Qualified sources, matched to your specification.",
    body: "We scan a network of manufacturers and authorised suppliers to shortlist sources that meet your pharmacopoeia, impurity profile and documentation needs. Selection is driven by your dossier — not by what happens to be available.",
    points: ["Specification-led shortlisting", "Multi-source qualification", "Route & dossier alignment"],
    image: "glasswareDark" as ImageKey,
    href: "/services#global-sourcing",
  },
  {
    index: "02",
    title: "Supply & Distribution",
    summary: "From source to site, without surprises.",
    body: "Movement is planned around your production calendar, with careful attention to packaging, stability and transit conditions. You see status at every step — dispatch, documents, arrival.",
    points: ["Packaging & handling plans", "Transit documentation", "Milestone visibility"],
    image: "warehouseAisle" as ImageKey,
    href: "/services#supply-distribution",
  },
  {
    index: "03",
    title: "Bulk Enquiries",
    summary: "Volume conversations, answered seriously.",
    body: "Large or repeat requirements get structured handling: requirement intake, source verification and a commercial proposal mapped to your schedule and category mix.",
    points: ["Requirement intake & review", "Volume-based proposals", "Repeat-order coordination"],
    image: "scientistPipette" as ImageKey,
    href: "/services#bulk-enquiries",
  },
  {
    index: "04",
    title: "Documentation Support",
    summary: "The paperwork is part of the product.",
    body: "COA, MSDS and other supporting documents are compiled and shared as part of the supply process, so your quality and regulatory teams are never chasing paperwork after the fact.",
    points: ["COA & MSDS packs", "Batch-linked documents", "Enquiry-stage document sharing"],
    image: "tubesBlue" as ImageKey,
    href: "/services#documentation-support",
  },
];

/* ---------------------------------------------------------------- */
/*  Industries                                                       */
/* ---------------------------------------------------------------- */

export const industries = [
  { slug: "generic-formulators", index: "01", name: "Generic Formulators", line: "Steady inputs for products that cannot stop.", body: "Formulation companies depend on consistent APIs, intermediates and excipients batch after batch. We support specification-led sourcing so your dossier and your line stay aligned.", image: "productionLine" as ImageKey },
  { slug: "contract-manufacturers", index: "02", name: "Contract Manufacturers", line: "Inputs as reliable as your own process.", body: "CROs and CDMOs need materials that arrive on time and to spec, with documents ready for audits. Enquiries are handled with a view to your quality system requirements.", image: "steelReactor" as ImageKey },
  { slug: "branded-marketers", index: "03", name: "Branded & Export Marketers", line: "Your label, backed by a traceable chain.", body: "Marketers and exporters need finished formulations and documentation aligned to target markets. We connect you with partner-manufactured products and the paperwork that travels with them.", image: "packagingLine" as ImageKey },
  { slug: "distributors", index: "04", name: "Distributors & Traders", line: "A source that behaves like a partner.", body: "Wholesalers and regional distributors rely on responsive sourcing across categories. We act as the upstream link — clear on availability, honest on timelines.", image: "warehouseAisle" as ImageKey },
  { slug: "research-biotech", index: "05", name: "Research & Biotechnology", line: "Small lots, serious specifications.", body: "R&D houses need development-scale quantities with full documentation. We route these enquiries carefully so the right grade reaches the bench.", image: "scientistMicro" as ImageKey },
  { slug: "nutraceuticals", index: "06", name: "Nutraceuticals & OTC", line: "Vitamins, minerals and functional inputs.", body: "Supplement and OTC brands draw on vitamins, minerals and functional excipients from our portfolio — sourced pharma-grade and documented accordingly.", image: "capsulePowder" as ImageKey },
];

/* ---------------------------------------------------------------- */
/*  Quality & compliance (trust content — no fabricated certs)       */
/* ---------------------------------------------------------------- */

export const qualityPillars = [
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
];

export const qualityDisclosure =
  "Certificates, registrations and approvals are published only after documentary verification. LIVE PHARMA does not claim certifications on behalf of its supply partners. Specific regulatory or quality documents relevant to your requirement are shared on request as part of the enquiry process.";

export const qualitySteps = [
  { step: "I", title: "Requirement", body: "Specification, grade, quantity and target market are captured." },
  { step: "II", title: "Source review", body: "Candidate sources are matched against the requirement and documents verified." },
  { step: "III", title: "Proposal", body: "A written offer is issued with documentation scope and commercial terms." },
  { step: "IV", title: "Dispatch & records", body: "The consignment moves with a document pack and stays traceable." },
];

/* ---------------------------------------------------------------- */
/*  Services                                                         */
/* ---------------------------------------------------------------- */

export const services = [
  {
    id: "global-sourcing",
    index: "01",
    title: "Global Sourcing",
    lead: "We find the source that fits the specification.",
    body: "Sourcing starts with your requirement — pharmacopoeia, impurity profile, dosage context, pack and timeline. From there we review candidate manufacturers and authorised suppliers, shortlist against your criteria and share our assessment with you.",
    deliverables: ["Source shortlist with rationale", "Specification comparison", "Availability & lead-time indication"],
    image: "glasswareDark" as ImageKey,
  },
  {
    id: "supply-distribution",
    index: "02",
    title: "Supply & Distribution",
    lead: "Coordinated movement from source to your site.",
    body: "We plan dispatch around your production calendar and the handling profile of the material. Packaging, labelling and transit documentation are agreed upfront; progress is visible throughout.",
    deliverables: ["Dispatch planning", "Handler-friendly packaging", "Milestone updates & proof of delivery"],
    image: "warehouseAisle" as ImageKey,
  },
  {
    id: "bulk-enquiries",
    index: "03",
    title: "Bulk Enquiries",
    lead: "Structured responses to volume requirements.",
    body: "For large or repeat requirements we run a structured intake: quantities, delivery cadence, category mix and documentation. Proposals are prepared accordingly so you can compare like for like.",
    deliverables: ["Requirement review call", "Volume-mapped proposal", "Supply schedule coordination"],
    image: "scientistPipette" as ImageKey,
  },
  {
    id: "documentation-support",
    index: "04",
    title: "Documentation Support",
    lead: "Documents prepared with the same care as the goods.",
    body: "Certificates of analysis, safety data sheets and supporting quality documents are collected and verified as part of the supply workflow, linked to the batch, and shared at the stage your process needs them.",
    deliverables: ["COA & MSDS compilation", "Batch-linked records", "Document sharing at enquiry stage"],
    image: "tubesBlue" as ImageKey,
  },
];

/* ---------------------------------------------------------------- */
/*  Global presence (verified scope only)                            */
/* ------------------------------------------------------------------ */

export const globalPresence = {
  homeLabel: "India",
  homeCity: "India",
  homeNote: "Home base of operations. Correspondence and coordination originate from India; exact office address to be confirmed.",
  coverageNote:
    "LIVE PHARMA is structured to serve pharmaceutical buyers in India and international markets. Specific destination markets are confirmed per enquiry according to product category, documentation and logistics feasibility.",
  lanes: [
    { code: "IN", label: "India", note: "Home base — enquiry handling and coordination" },
    { code: "EX", label: "International", note: "Buyer markets confirmed per enquiry" },
  ],
} as const;

/* ---------------------------------------------------------------- */
/*  About page                                                       */
/* ---------------------------------------------------------------- */

export const aboutValues = [
  { index: "01", title: "Precision over volume", body: "We would rather get one requirement exactly right than push a catalogue. Every enquiry is read against its specification before a source is proposed." },
  { index: "02", title: "Truth in documentation", body: "Claims travel on paper. We publish only what can be verified and share documents openly, because your audit trail is your reputation." },
  { index: "03", title: "Connection as craft", body: "Linking a need to the right source is skilled work. It is the product we offer, and we treat it accordingly." },
];

export const aboutMilestones = [
  { step: "I", title: "Listen", body: "Understand the requirement, the market and the constraint that matters most." },
  { step: "II", title: "Verify", body: "Review sources, documents and feasibility before any commitment is made." },
  { step: "III", title: "Connect", body: "Match buyer and source with terms that both sides can stand behind." },
  { step: "IV", title: "Deliver", body: "Follow the consignment to its destination with records in order." },
];

/* ---------------------------------------------------------------- */
/*  Resources                                                        */
/* ---------------------------------------------------------------- */

export const resources = [
  {
    slug: "sourcing-apis-india",
    category: "Buyer's Guide",
    title: "Sourcing APIs from India: what to settle before you request a quote",
    excerpt: "Pharmacopoeia, impurity profile, pack size, documentation — the five decisions that make an API enquiry fast and accurate.",
    readTime: "6 min read",
    date: "2026-11-18",
    image: "steelReactor" as ImageKey,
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
    image: "capsulePowder" as ImageKey,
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
    image: "tubesBlue" as ImageKey,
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
    image: "microscope" as ImageKey,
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

export const resourceBySlug = (slug: string) => resources.find((r) => r.slug === slug);

/* ---------------------------------------------------------------- */
/*  FAQ                                                            */
/* ---------------------------------------------------------------- */

export const faqs = [
  {
    q: "How do I request a quotation?",
    a: "Use the Request a Quote form and include the product name, pharmacopoeia or grade, quantity and destination. You will receive an acknowledgement and a response from our team with next steps and any clarifying questions.",
  },
  {
    q: "Are all products in the library immediately available?",
    a: "The library represents the range we trade and can source. Availability is confirmed per enquiry against qualified sources, including lead time and documentation.",
  },
  {
    q: "Which documents can you share?",
    a: "Depending on the material and source, we share certificates of analysis, safety data sheets and supporting quality documents. Tell us what your market requires and we will confirm what can be provided.",
  },
  {
    q: "Do you supply outside India?",
    a: "Yes — LIVE PHARMA is structured to serve international buyers. Destination-specific feasibility (documentation, logistics, regulatory references) is confirmed per enquiry.",
  },
  {
    q: "Can you support repeat or long-term supply?",
    a: "Yes. Repeat and volume requirements are handled through a structured process: requirement review, source verification and a supply schedule coordinated around your production calendar.",
  },
  {
    q: "Do you publish company certifications?",
    a: "We publish only documents that have been verified. Certifications belonging to manufacturing partners are shared on request as part of the enquiry process rather than claimed on this website.",
  },
];
