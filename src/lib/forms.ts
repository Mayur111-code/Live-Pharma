
export type QuoteFormValues = {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  category: string;
  product: string;
  quantity: string;
  destination: string;
  incoterms: string;
  documentation: string;
  message: string;
};

export type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export const emptyQuote: QuoteFormValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  country: "",
  category: "",
  product: "",
  quantity: "",
  destination: "",
  incoterms: "",
  documentation: "",
  message: "",
};

export type Errors<T> = Partial<Record<keyof T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateQuote(v: QuoteFormValues): Errors<QuoteFormValues> {
  const e: Errors<QuoteFormValues> = {};
  if (!v.name.trim() || v.name.trim().length < 2) e.name = "Please tell us your name.";
  if (!v.company.trim()) e.company = "Company name is required.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid work email.";
  if (!v.category) e.category = "Choose a product category.";
  if (!v.product.trim()) e.product = "Name the product or molecule.";
  if (!v.quantity.trim()) e.quantity = "Approximate quantity helps us respond.";
  if (!v.destination.trim()) e.destination = "Destination country or port.";
  return e;
}

export function validateContact(v: ContactFormValues): Errors<ContactFormValues> {
  const e: Errors<ContactFormValues> = {};
  if (!v.name.trim() || v.name.trim().length < 2) e.name = "Please tell us your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (!v.subject.trim()) e.subject = "A short subject helps us route your message.";
  if (!v.message.trim() || v.message.trim().length < 10) e.message = "Tell us a little more (10+ characters).";
  return e;
}

export function buildCategoryOptions(categories: { slug: string; name: string }[]) {
  return [
    ...categories.map((c) => ({ value: c.slug, label: c.name })),
    { value: "not-sure", label: "Not sure yet — advise me" },
  ];
}

export const incotermOptions = ["Not sure yet", "EXW", "FOB", "CIF", "CIP", "DAP", "DDP"];

export const documentationOptions = [
  "COA + MSDS",
  "Additional quality documents",
  "Not sure — advise what is typical",
];
