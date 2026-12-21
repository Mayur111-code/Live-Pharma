export type CategorySlug =
  | "apis"
  | "intermediates"
  | "excipients"
  | "finished-formulations";

export interface Product {
  id: string;
  name: string;
  category: CategorySlug;
  /** Therapeutic family (APIs / formulations) or function (excipients) or chain (intermediates) */
  family: string;
  /** Optional grade / form descriptors */
  meta?: string;
  /** Secondary descriptors, e.g. dosage forms or chemistry notes */
  descriptors?: string[];
  featured?: boolean;
}

export interface ProductCategory {
  slug: CategorySlug;
  index: string;
  code: string;
  name: string;
  display: string;
  tagline: string;
  summary: string;
  description: string[];
  image: string;
  imageAlt: string;
  examples: string[];
  families: string[];
  notes: string[];
}

export interface NavGroup {
  title: string;
  items: { label: string; href: string; note?: string }[];
}

export interface MegaMenuColumn {
  heading: string;
  items: { label: string; href: string; note?: string }[];
}
