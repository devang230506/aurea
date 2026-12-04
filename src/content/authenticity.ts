/**
 * ============================================================================
 * DIAMOND CERTIFICATE & AUTHENTICITY CONTENT (SINGLE SOURCE OF TRUTH)
 * ============================================================================
 * Replace the demo values in `DEFAULT_CERTIFICATE` below with your real
 * certificate data, and set `isDemo: false` when real data is supplied.
 *
 * Fields to replace with real data:
 * - lab, reportNumber, issueDate, origin
 * - shape, caratWeight, colorGrade, clarityGrade, cutGrade, polish, symmetry, fluorescence
 * - fileUrl (path to real certificate image or PDF under /public/certificates/)
 * - fileType ("image" | "pdf")
 * - verifyUrl (official laboratory report-check URL)
 * - headline, statement, verifySteps, badges
 * - isDemo: false
 *
 * Per-product certificates:
 * Each product should eventually carry its own `product.certificate` object
 * rather than relying on the shared `DEFAULT_CERTIFICATE` fallback.
 * `getCertificateForProduct(product)` automatically reads `product.certificate`
 * when present.
 * ============================================================================
 */

export const SHOW_AUTHENTICITY = true;

export type CertificateContent = {
  lab: string;
  reportNumber: string;
  issueDate?: string;
  shape: string;
  caratWeight: string;
  colorGrade: string;
  clarityGrade: string;
  cutGrade?: string;
  polish?: string;
  symmetry?: string;
  fluorescence?: string;
  origin: "Natural" | "Lab-grown";
  fileUrl: string;
  fileType: "image" | "pdf";
  verifyUrl: string;
  headline: string;
  statement: string;
  verifySteps: string[];
  badges: string[];
  isDemo?: boolean;
};

export const DEFAULT_CERTIFICATE: CertificateContent = {
  isDemo: true,
  lab: "Sample Laboratory",
  reportNumber: "DEMO-0000000",
  shape: "Round Brilliant",
  caratWeight: "1.50 ct",
  colorGrade: "E",
  clarityGrade: "VS1",
  cutGrade: "Ideal",
  polish: "Excellent",
  symmetry: "Excellent",
  fluorescence: "None",
  origin: "Natural",
  fileUrl: "/certificates/sample-certificate.svg",
  fileType: "image",
  verifyUrl: "",
  headline: "Every diamond is certified and verifiable",
  statement:
    "Each diamond is accompanied by an independent grading dossier documenting its carat weight, colour, clarity, cut proportions, and origin so you can verify its authenticity with confidence.",
  verifySteps: [
    "Locate the report number printed on your grading dossier.",
    "Visit the issuing laboratory's official verification portal.",
    "Enter the report number to confirm the diamond's specifications.",
  ],
  badges: [
    "Independent Lab Graded",
    "Verifiable Report Number",
    "Lifetime Authenticity Guarantee",
  ],
};

const NON_DIAMOND_PRODUCT_TYPES = new Set([
  "band",
  "plain-band",
  "chain",
  "metal-only",
  "non-diamond",
  "accessory",
]);

const DIAMOND_KEYWORDS = [
  "diamond",
  "solitaire",
  "halo",
  "pavé",
  "pave",
  "pendant",
  "earring",
  "stud",
  "engagement",
  "ring",
];

function isValidCertificate(value: unknown): value is CertificateContent {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CertificateContent>;
  return (
    typeof candidate.lab === "string" &&
    candidate.lab.trim().length > 0 &&
    typeof candidate.reportNumber === "string" &&
    candidate.reportNumber.trim().length > 0 &&
    typeof candidate.headline === "string" &&
    Array.isArray(candidate.badges) &&
    Array.isArray(candidate.verifySteps)
  );
}

/**
 * Determines whether a product object represents a diamond-bearing item
 * using the fields present on AUREA product, manifest, diamond, and builder objects.
 */
export function hasDiamondProduct(product: unknown): boolean {
  if (!product || typeof product !== "object") return false;
  const record = product as Record<string, unknown>;

  if (record.hasDiamond === false) return false;

  if (
    typeof record.productType === "string" &&
    NON_DIAMOND_PRODUCT_TYPES.has(record.productType.toLowerCase())
  ) {
    return false;
  }

  if (
    typeof record.category === "string" &&
    NON_DIAMOND_PRODUCT_TYPES.has(record.category.toLowerCase())
  ) {
    return false;
  }

  // Explicit diamond inventory or Design Lab diamond fields
  if (
    typeof record.carat === "number" ||
    typeof record.centerCarat === "number" ||
    typeof record.centerShape === "string" ||
    typeof record.cert === "string" ||
    typeof record.certNo === "string" ||
    typeof record.shape === "string" ||
    (record.diamond && typeof record.diamond === "object") ||
    record.hasDiamond === true ||
    record.certificate !== undefined
  ) {
    return true;
  }

  // Manifest / catalog text fields (name, slug, altText, title, category, tags)
  const textParts: string[] = [];
  for (const key of ["name", "slug", "altText", "title", "category", "material"]) {
    if (typeof record[key] === "string") textParts.push(record[key] as string);
  }
  if (Array.isArray(record.tags)) {
    for (const tag of record.tags) {
      if (typeof tag === "string") textParts.push(tag);
    }
  }
  const combined = textParts.join(" ").toLowerCase();
  if (combined.length > 0) {
    if (combined.includes("plain band") || combined.includes("metal-only")) return false;
    return DIAMOND_KEYWORDS.some((kw) => combined.includes(kw));
  }

  return false;
}

/**
 * Returns the certificate content for a product, reading an optional `product.certificate`
 * override if present, or falling back to `DEFAULT_CERTIFICATE`.
 * Returns `null` when `SHOW_AUTHENTICITY` is false, the product has no diamond,
 * or certificate content is missing/invalid.
 */
export function getCertificateForProduct(product?: unknown): CertificateContent | null {
  if (!SHOW_AUTHENTICITY) return null;

  if (product !== undefined) {
    if (!hasDiamondProduct(product)) return null;
    const record = product as Record<string, unknown>;
    if ("certificate" in record) {
      if (record.certificate === null) return null;
      if (record.certificate !== undefined && isValidCertificate(record.certificate)) {
        return record.certificate;
      }
    }
  }

  return isValidCertificate(DEFAULT_CERTIFICATE) ? DEFAULT_CERTIFICATE : null;
}
